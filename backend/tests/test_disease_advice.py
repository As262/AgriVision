import json
from datetime import timedelta
from unittest.mock import Mock

import mongomock
import pytest
import requests
from bson import ObjectId
from fastapi.testclient import TestClient

from backend import disease_advice as disease, main, recommendations as shared

PLAN = {'summary': 'If field symptoms support the suggested Leaf Blast label, verify the affected area with a crop adviser.',
        'actions': [{'title': 'Scout nearby plants', 'reason': 'Field observations can help a crop adviser assess the tentative class.',
                     'steps': ['Observe leaves on nearby plants and record visible changes.', 'Clean equipment before moving between fields.'], 'priority': 'high'}],
        'cautions': ['Do not make field decisions from a model score alone.']}
YIELD_INPUTS = {'crop': 'Rice', 'state': 'Punjab', 'season': 'Kharif', 'year': 2020, 'N': 60, 'P': 25, 'K': 30,
                'pH': 6.5, 'avg_temp_c': 25, 'total_rainfall_mm': 800, 'avg_humidity_percent': 60}

@pytest.fixture
def setup(monkeypatch):
    db = mongomock.MongoClient(tz_aware=True).disease_advice_test
    user = {'_id': ObjectId(), 'role': 'farmer', 'email': 'private@example.com'}
    prediction = {'_id': ObjectId(), 'user_id': str(user['_id']), 'predicted_disease': 'Leaf Blast', 'confidence': 85.2,
                  'model_version': 'trained-disease-model', 'filename': 'private-image.png', 'created_at': shared.utcnow()}
    db.disease_predictions.insert_one(prediction)
    main.app.dependency_overrides[main.get_db] = lambda: db
    main.app.dependency_overrides[main.current_user] = lambda: user
    monkeypatch.setenv('GROQ_API_KEY', 'test-only-not-real')
    monkeypatch.setenv('GROQ_MODEL', shared.DEFAULT_MODEL)
    monkeypatch.setenv('GROQ_DAILY_LIMIT', '10')
    response = Mock(status_code=200, headers={})
    response.iter_content.return_value = [json.dumps({'choices': [{'finish_reason': 'stop', 'message': {'content': json.dumps(PLAN)}}]}).encode()]
    provider = Mock(return_value=response)
    monkeypatch.setattr(shared.requests, 'post', provider)
    with TestClient(main.app) as client:
        yield client, db, user, prediction, provider, response
    main.app.dependency_overrides.clear()

def endpoint(prediction):
    return '/api/disease/predictions/' + str(prediction['_id']) + '/recommendations'

def test_generation_saved_context_private_history_cache_and_no_yield_caveat(setup, monkeypatch):
    api, db, user, prediction, provider, _ = setup
    response = api.post(endpoint(prediction), json={'predicted_disease': 'Healthy Rice Leaf', 'confidence': 100, 'filename': 'malicious'})
    assert response.status_code == 200, response.text
    record = response.json()
    assert record['cached'] is False and record['prediction_id'] == str(prediction['_id'])
    assert disease.FIXED_CAUTION in record['advice']['cautions']
    assert 'N/P/K' not in json.dumps(record['advice']) and 'Yield units' not in json.dumps(record['advice'])
    sent = provider.call_args.kwargs['json']
    context = json.loads(sent['messages'][1]['content'])
    assert context['tentative_class'] == 'Leaf Blast' and context['model_score_percent'] == 85.2
    assert context['classification_model_version'] == prediction['model_version']
    for private in (str(user['_id']), str(prediction['_id']), 'private-image.png', 'private@example.com', 'malicious'):
        assert private not in sent['messages'][1]['content']
    assert 'image' not in context and 'filename' not in context and len(json.dumps(context)) < 2500
    assert sent['messages'][0]['content'] == disease.SYSTEM_PROMPT
    assert db.disease_recommendations.count_documents({'user_id': str(user['_id'])}) == 1
    assert api.get(endpoint(prediction)).json()['items'][0]['id'] == record['id']
    assert api.get(endpoint(prediction) + '?skip=1').json()['items'] == []
    assert api.get(endpoint(prediction) + '?limit=101').status_code == 422
    monkeypatch.delenv('GROQ_API_KEY')
    cached = api.post(endpoint(prediction)).json()
    assert cached['cached'] is True and cached['id'] == record['id'] and provider.call_count == 1
    assert db.recommendation_requests.count_documents({}) == 1

@pytest.mark.parametrize('role', ['citizen', 'admin'])
def test_all_authenticated_roles_only_own_records(setup, role):
    api, db, user, prediction, provider, _ = setup
    user['role'] = role
    assert api.post(endpoint(prediction)).status_code == 200
    other = prediction | {'_id': ObjectId(), 'user_id': str(ObjectId())}
    db.disease_predictions.insert_one(other)
    for method in (api.get, api.post):
        assert method(endpoint(other)).status_code == 404
        assert method('/api/disease/predictions/not-id/recommendations').status_code == 404
        assert method(endpoint(prediction | {'_id': ObjectId()})).status_code == 404
    assert provider.call_count == 1

def test_authentication_required(setup):
    api, _, _, prediction, provider, _ = setup
    main.app.dependency_overrides.pop(main.current_user)
    assert api.post(endpoint(prediction)).status_code == 401
    assert api.get(endpoint(prediction)).status_code == 401
    provider.assert_not_called()

def test_missing_key_does_not_change_classification(setup, monkeypatch):
    api, db, _, prediction, provider, _ = setup
    monkeypatch.delenv('GROQ_API_KEY')
    result = api.post(endpoint(prediction))
    assert result.status_code == 503 and 'GROQ_API_KEY' not in result.text
    assert db.disease_predictions.find_one({'_id': prediction['_id']})['confidence'] == prediction['confidence']
    assert api.get(endpoint(prediction)).json() == {'items': [], 'total': 0}
    assert db.recommendation_requests.count_documents({}) == 0
    provider.assert_not_called()

def test_minute_quota_is_shared_both_directions(setup):
    api, db, user, prediction, provider, _ = setup
    yield_id = db.predictions.insert_one({'user_id': str(user['_id']), 'inputs': YIELD_INPUTS, 'yield_tpha': 3.2}).inserted_id
    assert api.post(endpoint(prediction)).status_code == 200
    for goal in ('first', 'second'):
        assert api.post('/api/recommendations', json={'prediction_id': str(yield_id), 'goal': goal}).status_code == 200
    assert api.post('/api/recommendations', json={'prediction_id': str(yield_id), 'goal': 'third'}).status_code == 429
    second_disease = prediction | {'_id': ObjectId(), 'confidence': 70}
    db.disease_predictions.insert_one(second_disease)
    result = api.post(endpoint(second_disease))
    assert result.status_code == 429 and result.headers['Retry-After'] == '60'
    assert api.post(endpoint(prediction)).json()['cached'] is True
    assert provider.call_count == 3 and db.recommendation_requests.count_documents({}) == 3
    assert shared.user_generation_lock(str(user['_id'])) is shared.user_generation_lock(str(user['_id']))

def test_daily_budget_failures_count_cache_does_not(setup, monkeypatch):
    api, db, user, prediction, provider, response = setup
    monkeypatch.setenv('GROQ_DAILY_LIMIT', '1')
    response.status_code = 429
    response.headers = {'Retry-After': '42'}
    first = api.post(endpoint(prediction))
    assert first.status_code == 429 and first.headers['Retry-After'] == '42'
    response.status_code = 200
    second = api.post(endpoint(prediction))
    assert second.status_code == 429 and int(second.headers['Retry-After']) > 0
    assert provider.call_count == 1 and db.disease_recommendations.count_documents({}) == 0

@pytest.mark.parametrize('error,status', [(requests.Timeout(), 504), (requests.ConnectionError(), 502)])
def test_transport_failure_no_retry_or_fake_advice(setup, error, status):
    api, db, _, prediction, provider, _ = setup
    provider.side_effect = error
    assert api.post(endpoint(prediction)).status_code == status
    assert provider.call_count == 1 and db.disease_recommendations.count_documents({}) == 0
    assert db.disease_predictions.count_documents({}) == 1

@pytest.mark.parametrize('body', [b'invalid', b'{}', json.dumps({'choices': [{'finish_reason': 'stop', 'message': {'content': json.dumps(PLAN | {'actions': []})}}]}).encode()], ids=['json', 'envelope', 'schema'])
def test_malformed_response_not_saved(setup, body):
    api, db, _, prediction, _, response = setup
    response.iter_content.return_value = [body]
    assert api.post(endpoint(prediction)).status_code == 502
    assert db.disease_recommendations.count_documents({}) == 0

def test_healthy_context_and_monitoring_cautions(setup):
    api, db, _, prediction, provider, _ = setup
    db.disease_predictions.update_one({'_id': prediction['_id']}, {'$set': {'predicted_disease': 'Healthy Rice Leaf'}})
    result = api.post(endpoint(prediction))
    assert result.status_code == 200
    assert disease.HEALTHY_CAUTION in result.json()['advice']['cautions']
    payload = provider.call_args.kwargs['json']
    assert json.loads(payload['messages'][1]['content'])['healthy_class'] is True
    assert 'do NOT assure health' in payload['messages'][0]['content']

@pytest.mark.parametrize('step', ['Apply fungicide to control the infection.', 'Use tricyclazole.', 'Mix 2% urea spray.',
    'Irrigate 3–4 mm per day.', 'Burn the crop.', 'Remove infected plants.', 'The photo shows a severe infection.',
    'I examined your image and confirmed Leaf Blast.', 'Your plant is healthy.', 'You have bacterial blight.',
    'There is no disease.', 'Your crop is completely healthy.'], ids=['fungicide','ingredient','dose','water','burn','remove','severity','image','health','diagnosis','absence','assurance'])
def test_unsafe_disease_steps_replaced_without_retry(setup, step):
    api, db, _, prediction, provider, response = setup
    db.disease_predictions.update_one({'_id': prediction['_id']}, {'$set': {'predicted_disease': 'Healthy Rice Leaf'}})
    plan = PLAN | {'actions': [PLAN['actions'][0] | {'steps': [step]}]}
    response.iter_content.return_value = [json.dumps({'choices': [{'finish_reason': 'stop', 'message': {'content': json.dumps(plan)}}]}).encode()]
    result = api.post(endpoint(prediction))
    assert result.status_code == 200, result.text
    assert result.json()['advice']['actions'][0]['steps'] == [disease.SAFE_STEP]
    assert disease.OMISSION_CAUTION in result.json()['advice']['cautions']
    assert provider.call_count == 1

def test_disease_sanitizer_is_idempotent_and_has_no_yield_caveats():
    clean = disease.sanitize_advice(PLAN, True)
    assert disease.sanitize_advice(clean, True) == clean
    assert 'N/P/K' not in json.dumps(clean)
    assert 'Yield units' not in json.dumps(clean)

def test_cache_expiry_and_model_result_invalidation(setup):
    api, db, _, prediction, provider, _ = setup
    assert api.post(endpoint(prediction)).status_code == 200
    db.disease_recommendations.update_many({}, {'$set': {'created_at': shared.utcnow() - timedelta(days=2)}})
    assert api.post(endpoint(prediction)).json()['cached'] is False
    db.disease_predictions.update_one({'_id': prediction['_id']}, {'$set': {'confidence': 75}})
    assert api.post(endpoint(prediction)).json()['cached'] is False
    assert provider.call_count == 3

@pytest.mark.parametrize('invalid', [{'confidence': float('nan')}, {'confidence': True}, {'predicted_disease': 'Injected unsupported class'}, {'model_version': 'x' * 151}])
def test_invalid_saved_result_is_not_sent(setup, invalid):
    api, db, _, prediction, provider, _ = setup
    db.disease_predictions.update_one({'_id': prediction['_id']}, {'$set': invalid})
    assert api.post(endpoint(prediction)).status_code == 422
    provider.assert_not_called()

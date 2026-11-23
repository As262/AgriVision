import json
from datetime import timedelta
from unittest.mock import Mock

import mongomock
import pytest
import requests
from bson import ObjectId
from fastapi.testclient import TestClient

from backend import main, recommendations as rec

FEATURES = {'crop': 'Rice', 'state': 'Punjab', 'season': 'Kharif', 'year': 2020,
            'N': 60, 'P': 25, 'K': 30, 'pH': 6.5, 'avg_temp_c': 25,
            'total_rainfall_mm': 800, 'avg_humidity_percent': 60}
ADVICE = {'summary': 'Check field conditions before changing your plan.',
          'actions': [{'title': 'Verify soil measurements', 'reason': 'Nutrient units need confirmation.',
                       'steps': ['Take a representative sample to a local soil lab.'], 'priority': 'high'}],
          'cautions': ['The prediction is an estimate, not a diagnosis.']}

@pytest.fixture
def setup(monkeypatch):
    db = mongomock.MongoClient(tz_aware=True).agrivision
    user = {'_id': ObjectId(), 'role': 'farmer', 'email': 'farmer@example.com'}
    prediction = {'_id': ObjectId(), 'user_id': str(user['_id']), 'inputs': FEATURES.copy(),
                  'yield_tpha': 3.2, 'created_at': rec.utcnow(), 'model_version': 'existing'}
    db.predictions.insert_one(prediction)
    main.app.dependency_overrides[main.get_db] = lambda: db
    main.app.dependency_overrides[main.current_user] = lambda: user
    monkeypatch.setenv('GROQ_API_KEY', 'test-only-not-real')
    monkeypatch.setenv('GROQ_MODEL', rec.DEFAULT_MODEL)
    monkeypatch.setenv('GROQ_DAILY_LIMIT', '10')
    response = Mock(status_code=200, headers={})
    response.iter_content.return_value = [json.dumps({'choices': [{'finish_reason': 'stop', 'message': {'content': json.dumps(ADVICE)}}]}).encode()]
    provider = Mock(return_value=response)
    monkeypatch.setattr(rec.requests, 'post', provider)
    with TestClient(main.app) as client:
        yield client, db, user, prediction, provider, response
    main.app.dependency_overrides.clear()

def post(client, prediction, **extra):
    return client.post('/api/recommendations', json={'prediction_id': str(prediction['_id'])} | extra)

def test_generation_persistence_cache_payload_and_history(setup):
    client, db, user, prediction, provider, response = setup
    first = post(client, prediction)
    assert first.status_code == 200, first.text
    data = first.json()
    assert data['advice']['summary'] == ADVICE['summary'] and data['cached'] is False
    assert rec.FIXED_CAUTION in data['advice']['cautions']
    assert data['model'] == rec.DEFAULT_MODEL and 'user_id' not in data
    second = post(client, prediction)
    assert second.json()['cached'] is True and second.json()['id'] == data['id']
    assert provider.call_count == 1 and db.recommendation_requests.count_documents({}) == 1
    args, kwargs = provider.call_args
    assert args == (rec.GROQ_URL,) and kwargs['timeout'] == (5, 25) and kwargs['stream'] is True
    payload = kwargs['json']
    context = json.loads(payload['messages'][1]['content'])
    assert context['inputs'] == FEATURES and context['predicted_yield'] == 3.2
    assert 'email' not in context and '_id' not in context and len(json.dumps(context)) < 6000
    assert payload['max_completion_tokens'] == 1800 and payload['response_format']['json_schema']['strict']
    action_schema = payload['response_format']['json_schema']['schema']['$defs']['Action']
    assert 'title' in action_schema['properties']
    response.close.assert_called_once()
    history = client.get('/api/recommendations?prediction_id=' + str(prediction['_id'])).json()
    assert history['total'] == 1 and history['items'][0]['id'] == data['id']
    assert client.get('/api/recommendations?skip=1').json()['items'] == []
    assert client.get('/api/predictions/' + str(prediction['_id'])).json()['id'] == str(prediction['_id'])

def test_ownership_and_missing_prediction(setup):
    client, db, user, prediction, provider, _ = setup
    other_id = ObjectId()
    db.predictions.insert_one(prediction | {'_id': other_id, 'user_id': str(ObjectId())})
    for target in (str(other_id), str(ObjectId())):
        assert client.post('/api/recommendations', json={'prediction_id': target}).status_code == 404
        assert client.get('/api/recommendations?prediction_id=' + target).status_code == 404
        assert client.get('/api/predictions/' + target).status_code == 404
    assert client.get('/api/predictions/invalid').status_code == 404
    db.recommendations.insert_one({'user_id': str(ObjectId())})
    assert client.get('/api/recommendations').json()['total'] == 0
    provider.assert_not_called()

def test_authentication_required(setup):
    client, _, _, prediction, provider, _ = setup
    main.app.dependency_overrides.pop(main.current_user)
    assert post(client, prediction).status_code == 401
    assert client.get('/api/recommendations').status_code == 401
    provider.assert_not_called()

@pytest.mark.parametrize('extra', [{'goal': 'x' * 501}, {'prediction_id': 'bad'}, {'goal': 123}, {'unknown': True}])
def test_request_validation(setup, extra):
    client, _, _, prediction, provider, _ = setup
    assert post(client, prediction, **extra).status_code == 422
    provider.assert_not_called()

def test_missing_key_and_cached_read_without_key(setup, monkeypatch):
    client, db, _, prediction, provider, _ = setup
    monkeypatch.delenv('GROQ_API_KEY')
    missing = post(client, prediction)
    assert missing.status_code == 503 and 'GROQ_API_KEY' not in missing.text
    assert db.recommendation_requests.count_documents({}) == 0
    monkeypatch.setenv('GROQ_API_KEY', 'test-only')
    assert post(client, prediction).status_code == 200
    monkeypatch.delenv('GROQ_API_KEY')
    assert post(client, prediction).json()['cached'] is True

def test_minute_limit_daily_budget_and_cache_exemption(setup):
    client, db, user, prediction, provider, _ = setup
    for number in range(3):
        assert post(client, prediction, goal=str(number)).status_code == 200
    assert post(client, prediction, goal='fourth').status_code == 429
    assert post(client, prediction, goal='0').json()['cached'] is True
    db.recommendation_requests.delete_many({})
    db.recommendation_requests.insert_many([{'user_id': str(user['_id']), 'created_at': rec.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)} for _ in range(10)])
    response = post(client, prediction, goal='daily')
    assert response.status_code == 429 and int(response.headers['Retry-After']) > 0
    assert provider.call_count == 3

@pytest.mark.parametrize('status,expected', [(429, 429), (401, 503), (403, 503), (500, 502), (400, 502)])
def test_upstream_http_errors_no_retry(setup, status, expected):
    client, db, _, prediction, provider, response = setup
    response.status_code = status
    response.headers = {'Retry-After': '23'}
    result = post(client, prediction)
    assert result.status_code == expected
    if status == 429:
        assert result.headers['Retry-After'] == '23'
    assert provider.call_count == 1 and db.recommendations.count_documents({}) == 0
    assert db.recommendation_requests.count_documents({}) == 1

@pytest.mark.parametrize('error,expected', [(requests.Timeout(), 504), (requests.ConnectionError(), 502)])
def test_provider_transport_failures(setup, error, expected):
    client, _, _, prediction, provider, _ = setup
    provider.side_effect = error
    assert post(client, prediction).status_code == expected and provider.call_count == 1

@pytest.mark.parametrize('body', [b'not JSON', b'{}',
    json.dumps({'choices': [{'finish_reason': 'length', 'message': {'content': json.dumps(ADVICE)}}]}).encode(),
    json.dumps({'choices': [{'finish_reason': 'stop', 'message': {'content': json.dumps(ADVICE | {'actions': []})}}]}).encode(),
    json.dumps({'choices': [{'finish_reason': 'stop', 'message': {'content': json.dumps(ADVICE | {'summary': 'x' * 801})}}]}).encode(),
    b'x' * 65537], ids=['non-json', 'missing', 'truncated', 'empty-actions', 'long-summary', 'oversized'])
def test_malformed_and_unsafe_provider_responses(setup, body):
    client, db, _, prediction, _, response = setup
    response.iter_content.return_value = [body]
    assert post(client, prediction).status_code == 502
    assert db.recommendations.count_documents({}) == 0
    response.close.assert_called_once()

def test_invalid_saved_context_never_sent(setup):
    client, db, _, prediction, provider, _ = setup
    db.predictions.update_one({'_id': prediction['_id']}, {'$set': {'inputs.extra': 'untrusted' * 1000}})
    assert post(client, prediction).status_code == 422
    provider.assert_not_called()

def test_cache_expiry_and_daily_configuration(setup, monkeypatch):
    client, db, _, prediction, provider, _ = setup
    assert post(client, prediction).status_code == 200
    db.recommendations.update_many({}, {'$set': {'created_at': rec.utcnow() - timedelta(days=2)}})
    assert post(client, prediction).json()['cached'] is False
    assert provider.call_count == 2
    monkeypatch.setenv('GROQ_DAILY_LIMIT', 'invalid')
    assert post(client, prediction, goal='new').status_code == 503

@pytest.mark.parametrize('step', [
    'Apply 50 kg/ha fertilizer.', 'Apply 2% urea spray.', 'Mix fertilizer at 1–2 percent concentration.',
    'Irrigate 3–4 mm per day during panicle initiation.', 'Provide 3-4 mm/day.',
    'Irrigate 3—4 cm per week.', 'Apply 3−4 inches per cycle.', 'Irrigate 3‑4 mm daily.',
    'Irrigate 4 mm every 2 days.', 'Water every 3 days.', 'Apply 5 millimetres per irrigation.',
    'Yield improvement of 20% can be obtained with fertilizer.'
], ids=['mass', 'percent', 'percent-range', 'en-dash', 'hyphen', 'em-dash', 'minus', 'nonbreaking-hyphen', 'interval-depth', 'interval', 'millimetres', 'gain'])
def test_unsafe_steps_replaced_without_provider_retry(setup, step):
    client, db, _, prediction, provider, response = setup
    advice = ADVICE | {'actions': [ADVICE['actions'][0] | {'steps': [step, 'Inspect soil condition before discussing options.']} ]}
    response.iter_content.return_value = [json.dumps({'choices': [{'finish_reason': 'stop', 'message': {'content': json.dumps(advice)}}]}).encode()]
    result = post(client, prediction)
    assert result.status_code == 200, result.text
    plan = result.json()['advice']
    assert plan['actions'][0]['steps'] == [rec.SAFE_STEP, 'Inspect soil condition before discussing options.']
    assert rec.OMISSION_CAUTION in plan['cautions'] and provider.call_count == 1
    assert db.recommendations.count_documents({}) == 1

def test_context_measurements_preserved_and_unsupported_explanation_replaced():
    advice = ADVICE | {'summary': 'Supplied rainfall is 800 mm and humidity is 60%.',
                      'actions': [ADVICE['actions'][0] | {'reason': 'The predicted yield is sensitive to water availability.'}]}
    result = rec.sanitize_advice(advice)
    assert result['summary'] == advice['summary']
    assert result['actions'][0]['reason'] == rec.SAFE_REASON
    assert rec.sanitize_advice(result) == result

def test_history_sanitizes_older_stored_advice(setup):
    client, db, user, prediction, provider, _ = setup
    old = ADVICE | {'actions': [ADVICE['actions'][0] | {'steps': ['Irrigate 3–4 mm per day.']}]}
    db.recommendations.insert_one({'user_id': str(user['_id']), 'prediction_id': str(prediction['_id']), 'goal': '', 'advice': old,
                                  'model': rec.DEFAULT_MODEL, 'created_at': rec.utcnow()})
    plan = client.get('/api/recommendations').json()['items'][0]['advice']
    assert plan['actions'][0]['steps'] == [rec.SAFE_STEP]
    provider.assert_not_called()

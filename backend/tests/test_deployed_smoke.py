import json
from unittest.mock import Mock

import mongomock
import pytest
import requests
from bson import ObjectId
from fastapi.testclient import TestClient

from backend import main, disease_service, model_service, recommendations
from backend.scripts import deployed_smoke as smoke

@pytest.mark.parametrize('value,api', [('http://api.test/api', True), ('https://user:secret@api.test/api', True),
    ('https://api.test/api?token=secret', True), ('https://api.test/', True), ('https://web.test/path', False)])
def test_rejects_unsafe_or_incorrect_urls(value, api):
    with pytest.raises(smoke.SmokeFailure):
        smoke.public_url(value, api)

def test_cleanup_is_exact_and_keeps_existing_accounts():
    db = mongomock.MongoClient().cleanup_test
    marker = 'unique-test-marker'
    email = f'av-deploy-smoke-{marker}-farmer@example.com'
    mine = db.users.insert_one({'email': email}).inserted_id
    existing = db.users.insert_one({'email': 'real-user@example.com'}).inserted_id
    for name in smoke.OWNED_COLLECTIONS:
        db[name].insert_many([{'user_id': str(mine)}, {'user_id': str(existing)}])
    assert smoke.cleanup_accounts(db, [{'email': email, 'role': 'farmer', 'id': str(mine)}], marker) == 1
    assert db.users.find_one({'_id': existing}) is not None
    for name in smoke.OWNED_COLLECTIONS:
        assert db[name].count_documents({}) == 1
        assert db[name].find_one()['user_id'] == str(existing)
    with pytest.raises(smoke.SmokeFailure):
        smoke.cleanup_accounts(db, [{'email': 'real-user@example.com', 'role': 'farmer', 'id': str(existing)}], marker)

def test_uncertain_registration_cleanup_recovers_only_exact_random_email():
    db = mongomock.MongoClient().cleanup_test
    email = 'av-deploy-smoke-marker-citizen@example.com'
    db.users.insert_one({'email': email})
    assert smoke.cleanup_accounts(db, [{'email': email, 'role': 'citizen'}], 'marker') == 1
    assert db.users.count_documents({}) == 0

def test_mutation_timeout_is_not_retried_and_does_not_expose_secret():
    session = Mock()
    session.request.side_effect = requests.Timeout('Bearer PRIVATE-TOKEN mongo+srv://PASSWORD')
    with pytest.raises(smoke.SmokeFailure) as exc:
        smoke.Remote('https://api.test/api', session).json('POST', '/auth/register', json={'password': 'PRIVATE-PASSWORD'})
    assert 'PRIVATE' not in str(exc.value) and session.request.call_count == 1

def test_full_flow_in_process_only_and_safe_report(tmp_path, monkeypatch):
    database_client = mongomock.MongoClient(tz_aware=True)
    database = database_client.remote_smoke_test
    main.app.dependency_overrides[main.get_db] = lambda: database
    main._attempts.clear()
    monkeypatch.setenv('JWT_SECRET', 'temporary-remote-script-tests-secret-0123456789')
    monkeypatch.setenv('GROQ_API_KEY', 'PRIVATE-TEST-KEY')
    monkeypatch.setenv('GROQ_DAILY_LIMIT', '10')
    monkeypatch.setattr(smoke, 'MongoClient', lambda *args, **kwargs: database_client)
    monkeypatch.setattr(model_service, 'predict', lambda features: 3.2)
    monkeypatch.setattr(model_service, 'check_ready', lambda: True)
    monkeypatch.setattr(disease_service, 'predict_disease', lambda content: {
        'predicted_disease': 'Healthy Rice Leaf', 'confidence': 80.0, 'confidence_note': 'Uncalibrated test model score.',
        'model_version': 'original-fp32'})
    advice = {'summary': 'Verify the field observations with a local adviser.', 'actions': [
        {'title': 'Observe the field', 'reason': 'Measurements need field verification.', 'steps': ['Record visible changes.'], 'priority': 'medium'}],
        'cautions': ['This is not a diagnosis.']}
    monkeypatch.setattr(recommendations, 'provider_advice', lambda *args, **kwargs: advice)
    artifact = tmp_path / 'safe-report.json'
    with TestClient(main.app) as local:
        class LocalOnlyAdapter:
            def request(self, method, url, **kwargs):
                assert url.startswith('https://smoke-api.test/api/')
                kwargs.pop('allow_redirects', None)
                kwargs.pop('stream', None)
                kwargs.pop('timeout', None)
                if method == 'OPTIONS':
                    return Mock(status_code=200, headers={'access-control-allow-origin': 'https://smoke-web.test',
                                'access-control-allow-headers': 'Authorization, Content-Type'})
                return local.request(method, url, **kwargs)
            def close(self):
                pass
        try:
            report = smoke.run('https://smoke-api.test/api', 'https://smoke-web.test', artifact=artifact,
                config={'MONGODB_URI': 'mongodb://LOCAL-ONLY-SECRET', 'MONGODB_DB': 'remote_smoke_test'},
                session=LocalOnlyAdapter(), probe_session_factory=LocalOnlyAdapter)
        finally:
            main.app.dependency_overrides.clear()
    assert report['status'] == 'passed', report
    assert report['cleanup'] == {'status': 'passed', 'accounts_removed': 2}
    assert report['passed_check_count'] >= 13
    assert 'twelve_megapixel_jpeg_after_model_warmup' in report['checks_passed']
    assert 'two_concurrent_logins_after_both_models_loaded' in report['checks_passed']
    assert database.users.count_documents({}) == 0
    for collection in smoke.OWNED_COLLECTIONS:
        assert database[collection].count_documents({}) == 0
    serialized = artifact.read_text()
    for private in ('PRIVATE-TEST-KEY', 'LOCAL-ONLY-SECRET', 'access_token', 'Bearer ', 'av-deploy-smoke-'):
        assert private not in serialized
    assert json.loads(serialized)['api_url'] == 'https://smoke-api.test/api'

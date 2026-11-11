import os
import sys
import types
from datetime import timedelta
from unittest.mock import patch

import jwt
import mongomock
import pytest
from fastapi.testclient import TestClient

os.environ['JWT_SECRET'] = 'test-secret-only-0123456789-abcdef-more'
from backend import main

@pytest.fixture
def client(monkeypatch):
    database = mongomock.MongoClient(tz_aware=True).agrivision
    database.users.create_index('email', unique=True)
    database.users.create_index('google_sub', unique=True, sparse=True)
    main.app.dependency_overrides[main.get_db] = lambda: database
    main._attempts.clear()
    fake_model = types.ModuleType('backend.model_service')
    fake_model.get_metadata = lambda: {'version': 'test-existing-model', 'metrics': None}
    fake_model.check_ready = lambda: True
    def predict(data):
        if data != {'crop': 'Rice'}:
            raise ValueError('Invalid model inputs')
        return 2.75
    fake_model.predict = predict
    monkeypatch.setitem(sys.modules, 'backend.model_service', fake_model)
    import backend
    monkeypatch.setattr(backend, 'model_service', fake_model, raising=False)
    with TestClient(main.app) as test_client:
        yield test_client, database
    main.app.dependency_overrides.clear()

def account(client, email='farmer@example.com', role='farmer'):
    response = client.post('/api/auth/register', json={'name': 'Test Farmer', 'email': email, 'password': 'correct-horse-123', 'role': role})
    assert response.status_code == 201, response.text
    return response.json()

def headers(session):
    return {'Authorization': 'Bearer ' + session['access_token']}

def test_health_model_and_anonymous_access(client):
    api, db = client
    assert api.get('/api/health').json()['status'] == 'ok'
    assert api.get('/api/model').json()['version'] == 'test-existing-model'
    for url in ['/api/auth/me', '/api/predictions', '/api/admin/overview', '/api/admin/users']:
        assert api.get(url).status_code == 401

def test_registration_login_profile_and_duplicates(client):
    api, db = client
    session = account(api)
    assert 'password_hash' not in session['user']
    user = db.users.find_one()
    assert user['password_hash'] != 'correct-horse-123'
    assert api.get('/api/auth/me', headers=headers(session)).json()['role'] == 'farmer'
    assert api.patch('/api/auth/me', headers=headers(session), json={'name': 'New Name'}).json()['name'] == 'New Name'
    assert api.patch('/api/auth/me', headers=headers(session), json={'name': 'New Name', 'role': 'admin'}).status_code == 422
    assert api.post('/api/auth/register', json={'name': 'Other', 'email': 'farmer@example.com', 'password': 'correct-horse-123'}).status_code == 409
    assert api.post('/api/auth/login', json={'email': 'FARMER@example.com', 'password': 'correct-horse-123'}).status_code == 200
    assert api.post('/api/auth/login', json={'email': 'farmer@example.com', 'password': 'wrong'}).status_code == 401
    assert api.post('/api/auth/login', json={'email': 'unknown@example.com', 'password': 'wrong'}).status_code == 401

@pytest.mark.parametrize('change', [{'role': 'admin'}, {'password': 'short'}, {'email': 'invalid'}, {'name': ''}, {'unexpected': True}])
def test_registration_validation(client, change):
    api, _ = client
    data = {'name': 'Farmer', 'email': 'farmer@example.com', 'password': 'correct-horse-123'} | change
    assert api.post('/api/auth/register', json=data).status_code == 422

def test_prediction_ownership_pagination_and_validation(client):
    api, _ = client
    first = account(api)
    second = account(api, 'citizen@example.com', 'citizen')
    response = api.post('/api/predictions', headers=headers(first), json={'crop': 'Rice'})
    assert response.status_code == 201
    record = response.json()
    assert record['yield_tpha'] == 2.75 and record['inputs'] == {'crop': 'Rice'}
    assert 'user_id' not in record
    assert api.get('/api/predictions', headers=headers(first)).json()['total'] == 1
    assert api.get('/api/predictions', headers=headers(second)).json() == {'items': [], 'total': 0}
    assert api.get('/api/predictions?skip=1', headers=headers(first)).json()['items'] == []
    assert api.get('/api/predictions?limit=101', headers=headers(first)).status_code == 422
    assert api.post('/api/predictions', headers=headers(first), json={'crop': 'Bad'}).status_code == 422

def test_admin_authorization_and_account_deletion(client):
    api, db = client
    session = account(api)
    assert api.get('/api/admin/overview', headers=headers(session)).status_code == 403
    db.users.update_one({'email': 'farmer@example.com'}, {'$set': {'role': 'admin'}})
    overview = api.get('/api/admin/overview', headers=headers(session)).json()
    assert overview['users_count'] == 1 and overview['roles']['admin'] == 1
    assert api.get('/api/admin/users', headers=headers(session)).json()['total'] == 1
    created = api.post('/api/predictions', headers=headers(session), json={'crop': 'Rice'})
    assert created.status_code == 201
    history = api.get('/api/admin/predictions', headers=headers(session)).json()
    assert history['total'] == 1 and history['items'][0]['user']['email'] == 'farmer@example.com'
    db.users.delete_many({})
    assert api.get('/api/auth/me', headers=headers(session)).status_code == 401

def test_invalid_and_expired_tokens(client):
    api, _ = client
    session = account(api)
    assert api.get('/api/auth/me', headers={'Authorization': 'Bearer invalid'}).status_code == 401
    claims = jwt.decode(session['access_token'], main.secret(), algorithms=['HS256'], audience='agrivision-web')
    claims['exp'] = main.now() - timedelta(hours=1)
    expired = jwt.encode(claims, main.secret(), algorithm='HS256')
    assert api.get('/api/auth/me', headers={'Authorization': 'Bearer ' + expired}).status_code == 401

def test_google_configuration_validation_and_new_user(client, monkeypatch):
    api, db = client
    monkeypatch.delenv('GOOGLE_CLIENT_ID', raising=False)
    assert api.post('/api/auth/google', json={'credential': 'fake'}).status_code == 503
    monkeypatch.setenv('GOOGLE_CLIENT_ID', 'configured-client')
    with patch.object(main.id_token, 'verify_oauth2_token', side_effect=ValueError('bad')):
        assert api.post('/api/auth/google', json={'credential': 'fake'}).status_code == 401
    with patch.object(main.id_token, 'verify_oauth2_token', return_value={'email': 'g@example.com', 'sub': 'google-1', 'email_verified': False}):
        assert api.post('/api/auth/google', json={'credential': 'fake'}).status_code == 401
    info = {'email': 'g@example.com', 'sub': 'google-1', 'email_verified': True, 'name': 'Google Farmer'}
    with patch.object(main.id_token, 'verify_oauth2_token', return_value=info) as verify:
        response = api.post('/api/auth/google', json={'credential': 'fake', 'role': 'citizen'})
        assert response.status_code == 200 and response.json()['user']['role'] == 'citizen'
        verify.assert_called_once()
        assert verify.call_args.args[2] == 'configured-client'
        assert api.post('/api/auth/google', json={'credential': 'fake', 'role': 'farmer'}).json()['user']['role'] == 'citizen'
    account(api)
    with patch.object(main.id_token, 'verify_oauth2_token', return_value=info | {'email': 'farmer@example.com'}):
        assert api.post('/api/auth/google', json={'credential': 'fake'}).status_code == 409

def test_auth_rate_limit(client):
    api, _ = client
    for _ in range(20):
        assert api.post('/api/auth/login', json={'email': 'none@example.com', 'password': 'wrong'}).status_code == 401
    assert api.post('/api/auth/login', json={'email': 'none@example.com', 'password': 'wrong'}).status_code == 429

def test_password_helpers():
    hashed = main.password_hash('a strong password')
    assert main.password_matches('a strong password', hashed)
    assert not main.password_matches('wrong', hashed)
    assert not main.password_matches('wrong', None)

def test_placeholder_secret_rejected(monkeypatch):
    from fastapi import HTTPException
    monkeypatch.setenv('JWT_SECRET', 'replace-with-a-random-secret-of-at-least-32-characters')
    with pytest.raises(HTTPException) as error:
        main.secret()
    assert error.value.status_code == 503

def test_readiness_and_model_failure(client, monkeypatch):
    api, db = client
    assert api.get('/api/ready').status_code == 200
    from backend import model_service
    def broken():
        raise RuntimeError('internal path must not leak')
    monkeypatch.setattr(model_service, 'check_ready', broken)
    assert api.get('/api/ready').status_code == 503
    session = account(api)
    monkeypatch.setattr(model_service, 'predict', lambda data: broken())
    response = api.post('/api/predictions', headers=headers(session), json={'crop': 'Rice'})
    assert response.status_code == 503 and 'internal path' not in response.text
    assert db.predictions.count_documents({}) == 0

def test_unconfigured_mongo(monkeypatch):
    main.mongo_client.cache_clear()
    monkeypatch.delenv('MONGODB_URI', raising=False)
    with pytest.raises(main.HTTPException) as exc:
        main.get_db()
    assert exc.value.status_code == 503

def test_unconfigured_secret(client, monkeypatch):
    api, db = client
    monkeypatch.setenv('JWT_SECRET', 'short')
    response = api.post('/api/auth/register', json={'name': 'Farmer', 'email': 'farmer@example.com', 'password': 'correct-horse-123'})
    assert response.status_code == 503 and db.users.count_documents({}) == 0

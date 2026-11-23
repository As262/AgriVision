import asyncio
import sys
import types
from unittest.mock import Mock

import mongomock
import pytest
from bson import ObjectId
from fastapi import HTTPException
from fastapi.testclient import TestClient
from backend import main, disease_routes as routes

METADATA = {'version': 'original-checkpoint-fp32', 'classes': ['Healthy', 'Blast'], 'metrics': {'validation_accuracy': 0.91}}
RESULT = {'predicted_disease': 'Blast', 'confidence': 87.5, 'confidence_note': 'Model score, not a diagnosis.', 'model_version': METADATA['version']}

@pytest.fixture
def setup(monkeypatch):
    import backend
    db = mongomock.MongoClient(tz_aware=True).agrivision
    user = {'_id': ObjectId(), 'name': 'Farmer', 'email': 'farmer@example.com', 'role': 'farmer'}
    db.users.insert_one(user)
    service = types.ModuleType('backend.disease_service')
    service.get_metadata = Mock(return_value=METADATA.copy())
    service.predict_disease = Mock(return_value=RESULT.copy())
    monkeypatch.setitem(sys.modules, 'backend.disease_service', service)
    monkeypatch.setattr(backend, 'disease_service', service, raising=False)
    main.app.dependency_overrides[main.get_db] = lambda: db
    main.app.dependency_overrides[main.current_user] = lambda: user
    with TestClient(main.app) as api:
        yield api, db, user, service
    main.app.dependency_overrides.clear()

def upload(api, content=b'image contents', filename='leaf.png', mime='image/png', **kwargs):
    return api.post('/api/disease/predictions', files={'file': (filename, content, mime)}, **kwargs)

def test_metadata_public_and_lazy(setup):
    api, _, _, service = setup
    main.app.dependency_overrides.pop(main.current_user)
    assert api.get('/api/disease/model').json() == METADATA
    service.predict_disease.assert_not_called()
    assert api.get('/api/health').status_code == 200

def test_analysis_persists_whitelist_not_image_bytes(setup):
    api, db, user, service = setup
    service.predict_disease.return_value = RESULT | {'image_bytes': b'secret', 'probabilities': [1, 2]}
    result = upload(api, filename='C:\\photos\\leaf?.png')
    assert result.status_code == 201, result.text
    data = result.json()
    assert data['predicted_disease'] == 'Blast' and data['confidence'] == 87.5
    assert data['filename'] == 'leaf_.png' and data['model_version'] == METADATA['version']
    assert 'user_id' not in data
    stored = db.disease_predictions.find_one()
    assert set(stored) == set(routes.PUBLIC_KEYS) | {'_id', 'user_id'}
    assert stored['user_id'] == str(user['_id']) and not any(isinstance(value, bytes) for value in stored.values())
    service.predict_disease.assert_called_once_with(b'image contents')

def test_private_paginated_history_for_all_regular_roles(setup):
    api, db, user, _ = setup
    assert upload(api).status_code == 201
    db.disease_predictions.insert_one(db.disease_predictions.find_one() | {'_id': ObjectId(), 'user_id': str(ObjectId())})
    assert api.get('/api/disease/predictions').json()['total'] == 1
    assert api.get('/api/disease/predictions?skip=1').json()['items'] == []
    assert api.get('/api/disease/predictions?limit=101').status_code == 422
    user['role'] = 'citizen'
    assert upload(api).status_code == 201
    user['role'] = 'admin'
    # Admin still only sees own history on the normal route.
    assert api.get('/api/disease/predictions').json()['total'] == 2

def test_admin_history_authorization_and_actor(setup):
    api, db, user, _ = setup
    assert upload(api).status_code == 201
    assert api.get('/api/admin/disease/predictions').status_code == 403
    user['role'] = 'admin'
    result = api.get('/api/admin/disease/predictions').json()
    assert result['total'] == 1 and result['items'][0]['user']['email'] == user['email']
    # Avoid loading the actual yield model just to check the new platform count.
    import backend.model_service
    assert api.get('/api/admin/overview').json()['disease_predictions_count'] == 1

def test_authentication_and_missing_file(setup):
    api, _, _, service = setup
    assert api.post('/api/disease/predictions').status_code == 422
    main.app.dependency_overrides.pop(main.current_user)
    assert upload(api).status_code == 401
    assert api.get('/api/disease/predictions').status_code == 401
    assert api.get('/api/admin/disease/predictions').status_code == 401
    service.predict_disease.assert_not_called()

@pytest.mark.parametrize('message', ['Only JPG, PNG and WEBP images are supported.', 'Image exceeds the supported pixel limit.', 'Unable to read uploaded image.'])
def test_invalid_images_return_validation_error_without_history(setup, message):
    api, db, _, service = setup
    service.predict_disease.side_effect = ValueError(message)
    result = upload(api, content=b'invalid', filename='leaf.png')
    assert result.status_code == 422 and result.json()['detail'] == message
    assert db.disease_predictions.count_documents({}) == 0

@pytest.mark.parametrize('error', [RuntimeError('secret model path'), FileNotFoundError('private artifact'), ImportError('onnxruntime unavailable')])
def test_runtime_missing_or_failed_is_isolated(setup, error):
    api, db, _, service = setup
    service.predict_disease.side_effect = error
    result = upload(api)
    assert result.status_code == 503 and 'secret' not in result.text and 'onnxruntime' not in result.text
    assert api.get('/api/health').status_code == 200
    assert db.disease_predictions.count_documents({}) == 0

def test_metadata_unavailable_returns503(setup):
    api, _, _, service = setup
    service.get_metadata.side_effect = FileNotFoundError('private path')
    assert api.get('/api/disease/model').status_code == 503

def test_upload_empty_or_oversized(setup):
    api, _, _, service = setup
    assert upload(api, content=b'').status_code == 422
    assert upload(api, content=b'x' * (routes.MAX_IMAGE_BYTES + 1)).status_code == 413
    # Large total requests are rejected before form parsing, with CORS headers intact.
    result = upload(api, content=b'x' * routes.MAX_REQUEST_BYTES, headers={'Origin': 'http://localhost:5173'})
    assert result.status_code == 413 and result.headers['access-control-allow-origin'] == 'http://localhost:5173'
    service.predict_disease.assert_not_called()

def test_chunked_request_total_limit_without_content_length():
    async def run():
        async def downstream(scope, receive, send):
            await receive()
            await receive()
        middleware = routes.DiseaseUploadLimitMiddleware(downstream)
        messages = iter([{'type': 'http.request', 'body': b'x' * routes.MAX_REQUEST_BYTES, 'more_body': True},
                         {'type': 'http.request', 'body': b'x', 'more_body': False}])
        async def receive():
            return next(messages)
        with pytest.raises(HTTPException) as exc:
            await middleware({'type': 'http', 'method': 'POST', 'path': '/api/disease/predictions', 'headers': []}, receive, None)
        assert exc.value.status_code == 413
    asyncio.run(run())

def test_chunked_http_upload_is_rejected_cleanly(setup):
    api, _, _, service = setup
    def stream():
        yield b'--testboundary\r\nContent-Disposition: form-data; name="file"; filename="leaf.png"\r\nContent-Type: image/png\r\n\r\n'
        yield b'x' * (routes.MAX_REQUEST_BYTES + 1)
        yield b'\r\n--testboundary--\r\n'
    result = api.post('/api/disease/predictions', content=stream(), headers={'Content-Type': 'multipart/form-data; boundary=testboundary'})
    assert result.status_code == 413
    service.predict_disease.assert_not_called()

def test_busy_upload_limit(setup):
    api, _, _, service = setup
    assert routes._upload_slots.acquire(False) and routes._upload_slots.acquire(False)
    try:
        result = upload(api)
        assert result.status_code == 429 and result.headers['Retry-After'] == '5'
    finally:
        routes._upload_slots.release()
        routes._upload_slots.release()
    service.predict_disease.assert_not_called()

@pytest.mark.parametrize('invalid', [{'confidence': float('nan')}, {'confidence': 101}, {'confidence': True}, {'predicted_disease': ''}, {'confidence_note': ''}])
def test_invalid_service_output_never_saved(setup, invalid):
    api, db, _, service = setup
    service.predict_disease.return_value = RESULT | invalid
    assert upload(api).status_code == 503
    assert db.disease_predictions.count_documents({}) == 0

def test_filename_is_bounded_and_does_not_persist_client_path():
    assert routes.safe_filename('../../leaf.png') == 'leaf.png'
    assert len(routes.safe_filename('x' * 500)) == 120
    assert routes.safe_filename('...') == 'leaf-image'

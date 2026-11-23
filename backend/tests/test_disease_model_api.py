"""Real FP32 inference over HTTP with test-only Mongo persistence."""
from io import BytesIO

import mongomock
from bson import ObjectId
from fastapi.testclient import TestClient
from PIL import Image

from backend import main, disease_service

def image_bytes(fmt):
    output = BytesIO()
    Image.new('RGB', (320, 240), color=(65, 130, 45)).save(output, format=fmt)
    return output.getvalue()

def test_actual_disease_model_api_and_validation():
    database = mongomock.MongoClient(tz_aware=True).disease_integration_test
    user = {'_id': ObjectId(), 'name': 'Model Farmer', 'email': 'model@example.com', 'role': 'farmer'}
    main.app.dependency_overrides[main.get_db] = lambda: database
    main.app.dependency_overrides[main.current_user] = lambda: user
    try:
        with TestClient(main.app) as api:
            metadata = api.get('/api/disease/model').json()
            assert metadata['retrained'] is False and metadata['quantized'] is False
            for fmt in ('PNG', 'JPEG', 'WEBP'):
                content = image_bytes(fmt)
                expected = disease_service.predict_disease(content)
                # The bytes determine supported format; an inaccurate browser MIME is not trusted.
                result = api.post('/api/disease/predictions', files={'file': ('leaf.' + fmt.lower(), content, 'application/octet-stream')})
                assert result.status_code == 201, result.text
                actual = result.json()
                for key in ('predicted_disease', 'confidence', 'confidence_note', 'model_version'):
                    assert actual[key] == expected[key]
                assert actual['predicted_disease'] in metadata['classes']
            assert api.get('/api/disease/predictions').json()['total'] == 3
            for invalid in (b'not an image', image_bytes('GIF')):
                result = api.post('/api/disease/predictions', files={'file': ('leaf.png', invalid, 'image/png')})
                assert result.status_code == 422
            assert database.disease_predictions.count_documents({}) == 3
            assert api.get('/api/health').status_code == 200
    finally:
        main.app.dependency_overrides.clear()

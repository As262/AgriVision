"""Actual FP32 disease runtime plus existing yield runtime through the real API.

Synthetic images verify integration, never disease accuracy.
"""
from io import BytesIO
from bson import ObjectId
from fastapi.testclient import TestClient
import mongomock
from PIL import Image

from backend import main, model_service, disease_service


def test_real_disease_upload_history_and_yield_regression():
    db = mongomock.MongoClient(tz_aware=True).disease_integration
    user = {'_id': ObjectId(), 'role': 'farmer', 'name': 'Integration farmer', 'email': 'integration@example.com'}
    db.users.insert_one(user)
    main.app.dependency_overrides[main.get_db] = lambda: db
    main.app.dependency_overrides[main.current_user] = lambda: user
    image = BytesIO()
    Image.new('RGB', (321, 245), (48, 122, 65)).save(image, format='PNG')
    encoded = image.getvalue()
    features = {'crop': 'Rice', 'state': 'Punjab', 'season': 'Kharif', 'year': 2010,
                'N': 150, 'P': 50, 'K': 40, 'pH': 8, 'avg_temp_c': 26,
                'total_rainfall_mm': 1000, 'avg_humidity_percent': 65}
    expected_yield = model_service.predict(features)
    expected_image = disease_service.predict_disease(encoded)
    try:
        with TestClient(main.app) as api:
            uploaded = api.post('/api/disease/predictions', files={'file': ('synthetic-integration.png', encoded, 'image/png')})
            assert uploaded.status_code == 201, uploaded.text
            assert uploaded.json()['predicted_disease'] == expected_image['predicted_disease']
            assert uploaded.json()['confidence'] == expected_image['confidence']
            assert 0 <= uploaded.json()['confidence'] <= 100
            records = api.get('/api/disease/predictions').json()
            assert records['total'] == 1 and records['items'][0]['id'] == uploaded.json()['id']
            assert not any(isinstance(value, (bytes, bytearray)) for value in db.disease_predictions.find_one().values())
            yielded = api.post('/api/predictions', json=features)
            assert yielded.status_code == 201 and yielded.json()['yield_tpha'] == expected_yield
            assert api.get('/api/predictions').json()['total'] == 1
            assert api.get('/api/health').status_code == 200
    finally:
        main.app.dependency_overrides.clear()

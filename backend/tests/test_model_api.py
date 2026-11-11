"""Exercise the actual trained model through HTTP; only database is a test double."""
import os
os.environ.setdefault("JWT_SECRET", "model-integration-test-secret-more-than-32-characters")
import joblib
import mongomock
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from backend import main, model_service


@pytest.fixture
def client():
    database = mongomock.MongoClient(tz_aware=True).agrivision_model_test
    main.app.dependency_overrides[main.get_db] = lambda: database
    main._attempts.clear()
    with TestClient(main.app) as client:
        yield client
    main.app.dependency_overrides.clear()


def test_real_model_api_persists_original_prediction(client):
    metadata = client.get('/api/model').json()
    assert metadata['metrics']['status'] == 'diagnostic_only'
    assert set(f['name'] for f in metadata['features']) == {'crop','state','season','year','N','P','K','pH','avg_temp_c','total_rainfall_mm','avg_humidity_percent'}
    session = client.post('/api/auth/register', json={'name':'Model Farmer','email':'model@example.com','password':'test-password-123','role':'farmer'})
    assert session.status_code == 201, session.text
    headers = {'Authorization': 'Bearer ' + session.json()['access_token']}
    inputs = {'crop':'Rice','state':'Punjab','season':'Kharif','year':2010,'N':150,'P':50,'K':40,'pH':8,'avg_temp_c':26,'total_rainfall_mm':1000,'avg_humidity_percent':65}
    original = joblib.load(model_service.BASE / 'models' / 'agrivision_yield_model.pkl')
    original.named_steps['regressor'].n_jobs = 1
    raw_inputs = dict(inputs, season='Kharif     ')
    expected = float(original.predict(pd.DataFrame([raw_inputs], columns=original.feature_names_in_))[0])
    response = client.post('/api/predictions', json=inputs, headers=headers)
    assert response.status_code == 201, response.text
    assert response.json()['yield_tpha'] == expected
    history = client.get('/api/predictions', headers=headers).json()
    assert history['total'] == 1
    assert history['items'][0]['inputs'] == inputs
    assert history['items'][0]['yield_tpha'] == expected
    invalid = client.post('/api/predictions', json=dict(inputs, crop='Maize'), headers=headers)
    assert invalid.status_code == 422
    assert client.get('/api/predictions', headers=headers).json()['total'] == 1

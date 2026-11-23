"""Exercise configured MongoDB with isolated temporary accounts and exact cleanup.

Run from repo root: python -m backend.scripts.smoke_live
Never reads or modifies existing accounts. Google consent is a separate manual check.
"""
import secrets
import argparse
from uuid import uuid4

from fastapi.testclient import TestClient
from backend.main import app, get_db


def run(include_recommendations=False):
    db = get_db()
    marker = uuid4().hex
    email = f'agrivision-smoke-{marker}@example.com'
    password = secrets.token_urlsafe(24)
    created_ids = []
    try:
        with TestClient(app) as api:
            registered = api.post('/api/auth/register', json={
                'name': 'Temporary integration test', 'email': email,
                'password': password, 'role': 'farmer'})
            assert registered.status_code == 201, 'Registration failed'
            user = db.users.find_one({'email': email}, {'_id': 1})
            assert user is not None
            created_ids.append(user['_id'])
            login = api.post('/api/auth/login', json={'email': email, 'password': password})
            assert login.status_code == 200, 'Login failed'
            headers = {'Authorization': 'Bearer ' + login.json()['access_token']}
            assert api.get('/api/ready').status_code == 200, 'Readiness failed'
            assert api.get('/api/auth/me', headers=headers).json()['email'] == email
            assert api.get('/api/admin/overview', headers=headers).status_code == 403
            features = {'crop': 'Rice', 'state': 'Punjab', 'season': 'Kharif', 'year': 2010,
                        'N': 150, 'P': 50, 'K': 40, 'pH': 8, 'avg_temp_c': 26,
                        'total_rainfall_mm': 1000, 'avg_humidity_percent': 65}
            result = api.post('/api/predictions', json=features, headers=headers)
            assert result.status_code == 201, 'Prediction failed'
            history = api.get('/api/predictions', headers=headers).json()
            assert history['total'] == 1 and history['items'][0]['id'] == result.json()['id']
            if include_recommendations:
                advice = api.post('/api/recommendations', json={'prediction_id': result.json()['id'],
                                 'goal': 'Suggest low-cost field checks to improve water use.'}, headers=headers)
                assert advice.status_code == 200, 'Recommendation generation failed'
                assert 1 <= len(advice.json()['advice']['actions']) <= 4
                repeated = api.post('/api/recommendations', json={'prediction_id': result.json()['id'],
                                   'goal': 'Suggest low-cost field checks to improve water use.'}, headers=headers)
                assert repeated.status_code == 200 and repeated.json()['cached'] is True
                assert repeated.json()['id'] == advice.json()['id']
                saved = api.get('/api/recommendations?prediction_id=' + result.json()['id'], headers=headers)
                assert saved.status_code == 200 and saved.json()['total'] == 1
                print('Live Groq generation, Atlas recommendation history and quota-saving cache passed.')
            updated = api.patch('/api/auth/me', json={'name': 'Temporary integration updated'}, headers=headers)
            assert updated.status_code == 200 and updated.json()['name'] == 'Temporary integration updated'
            # Role is read from MongoDB on every request, never trusted from the browser.
            db.users.update_one({'_id': user['_id'], 'email': email}, {'$set': {'role': 'admin'}})
            assert api.get('/api/admin/overview', headers=headers).status_code == 200
            assert api.get('/api/admin/users?limit=1', headers=headers).status_code == 200
            assert api.get('/api/admin/predictions?limit=1', headers=headers).status_code == 200
            print('Live Atlas smoke passed: register, login, readiness, profile, prediction, history, role guards and admin endpoints.')
    finally:
        # Exact unique email plus captured IDs only; never clear a collection.
        for identifier in created_ids:
            db.recommendations.delete_many({'user_id': str(identifier)})
            db.recommendation_requests.delete_many({'user_id': str(identifier)})
            db.predictions.delete_many({'user_id': str(identifier)})
            db.users.delete_one({'_id': identifier, 'email': email})
        print('Temporary smoke records removed.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Temporary-account live Atlas smoke check')
    parser.add_argument('--recommendations', action='store_true', help='Also call Groq once and verify saved recommendations/cache')
    run(parser.parse_args().recommendations)

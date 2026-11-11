"""Explicit test-only browser server: real model, ephemeral fake MongoDB.

Run: python -m uvicorn backend.tests.browser_server:app --port 8000
Never use this module as a production entrypoint.
"""
import os
os.environ['JWT_SECRET'] = 'browser-test-secret-not-for-production-0123456789'
os.environ['FRONTEND_URL'] = 'http://localhost:5173,http://127.0.0.1:5174'
import mongomock
from backend.main import app, get_db, now, password_hash

database = mongomock.MongoClient(tz_aware=True).browser_tests
database.users.create_index('email', unique=True)
database.users.create_index('google_sub', unique=True, sparse=True)
app.dependency_overrides[get_db] = lambda: database
for role in ('farmer', 'citizen', 'admin'):
    database.users.insert_one({'name': f'Test {role.title()}', 'email': f'{role}@example.com',
                               'password_hash': password_hash('Browser-test-123'),
                               'role': role, 'created_at': now()})

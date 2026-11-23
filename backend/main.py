"""AgriVision API. Production persistence always uses MongoDB."""
import os
from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path(__file__).with_name('.env'))
for _key in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS', 'NUMEXPR_NUM_THREADS'):
    os.environ.setdefault(_key, '1')

import base64
import hashlib
import hmac
import secrets
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from threading import Lock, BoundedSemaphore
from .runtime_limits import memory_gate
from typing import Literal

import jwt
from bson import ObjectId
from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from google.auth.transport.requests import Request as GoogleRequest
from google.oauth2 import id_token
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from pymongo import MongoClient, DESCENDING
from pymongo.errors import DuplicateKeyError, PyMongoError

app = FastAPI(title='AgriVision API', version='1.0.0')
from .weather import router as weather_router
app.include_router(weather_router)
from .disease_routes import DiseaseUploadLimitMiddleware
app.add_middleware(DiseaseUploadLimitMiddleware)
origins = [v.strip() for v in os.getenv('FRONTEND_URL', 'http://localhost:5173').split(',') if v.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False,
                   allow_methods=['GET', 'POST', 'PATCH'], allow_headers=['Authorization', 'Content-Type'])
bearer = HTTPBearer(auto_error=False)
_rate_lock = Lock()
_attempts = defaultdict(deque)
_hash_slots = BoundedSemaphore(2)

def now():
    return datetime.now(timezone.utc)

def auth_limit(request: Request):
    key = request.client.host if request.client else 'unknown'
    tick = time.monotonic()
    with _rate_lock:
        # Bound memory even if many distinct source addresses arrive.
        if len(_attempts) > 5000:
            for stale in list(_attempts):
                if not _attempts[stale] or _attempts[stale][-1] < tick - 60:
                    del _attempts[stale]
            if key not in _attempts and len(_attempts) > 5000:
                raise HTTPException(429, 'Sign-in is busy. Please try again in a minute.')
        queue = _attempts[key]
        while queue and queue[0] < tick - 60:
            queue.popleft()
        if len(queue) >= 20:
            raise HTTPException(429, 'Too many sign-in attempts. Try again in a minute.')
        queue.append(tick)

@lru_cache
def mongo_client():
    uri = os.getenv('MONGODB_URI')
    if not uri:
        raise HTTPException(503, 'MongoDB is not configured.')
    return MongoClient(uri, serverSelectionTimeoutMS=5000, connectTimeoutMS=5000,
                       maxPoolSize=5, minPoolSize=0, tz_aware=True)

@lru_cache(maxsize=1)
def get_db():
    try:
        db = mongo_client()[os.getenv('MONGODB_DB', 'agrivision')]
        db.users.create_index('email', unique=True)
        db.users.create_index('google_sub', unique=True, sparse=True)
        db.predictions.create_index([('user_id', 1), ('created_at', -1)])
        db.disease_predictions.create_index([('user_id', 1), ('created_at', -1)])
        db.disease_recommendations.create_index([('user_id', 1), ('prediction_id', 1), ('created_at', -1)])
        db.recommendations.create_index([('user_id', 1), ('prediction_id', 1), ('created_at', -1)])
        db.recommendation_requests.create_index([('user_id', 1), ('created_at', -1)])
        db.recommendation_requests.create_index('created_at', expireAfterSeconds=172800)
        return db
    except PyMongoError:
        raise HTTPException(503, 'Database is unavailable. Please try again shortly.')

@app.exception_handler(PyMongoError)
async def database_error(request, exc):
    from fastapi.responses import JSONResponse
    return JSONResponse(status_code=503, content={'detail': 'Database is unavailable. Please try again shortly.'})

def secret():
    value = os.getenv('JWT_SECRET', '')
    if len(value) < 32 or 'replace-with' in value.lower():
        raise HTTPException(503, 'Authentication requires a JWT_SECRET of at least 32 characters.')
    return value

def password_hash(password):
    salt = secrets.token_bytes(16)
    with _hash_slots, memory_gate:
        digest = hashlib.scrypt(password.encode(), salt=salt, n=16384, r=8, p=1)
    return base64.b64encode(salt + digest).decode()

def password_matches(password, stored):
    try:
        raw = base64.b64decode(stored)
        with _hash_slots, memory_gate:
            digest = hashlib.scrypt(password.encode(), salt=raw[:16], n=16384, r=8, p=1)
        return hmac.compare_digest(digest, raw[16:])
    except (ValueError, TypeError):
        return False

def public_user(user):
    return {key: user.get(key) for key in ('name', 'email', 'role', 'created_at')} | {'id': str(user['_id'])}

def session(user):
    token = jwt.encode({'sub': str(user['_id']), 'iat': now(), 'exp': now() + timedelta(hours=12),
                        'iss': 'agrivision', 'aud': 'agrivision-web'}, secret(), algorithm='HS256')
    return {'access_token': token, 'token_type': 'bearer', 'user': public_user(user)}

def current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer), db=Depends(get_db)):
    if not credentials:
        raise HTTPException(401, 'Please sign in.', headers={'WWW-Authenticate': 'Bearer'})
    try:
        claims = jwt.decode(credentials.credentials, secret(), algorithms=['HS256'],
                            audience='agrivision-web', issuer='agrivision', options={'require': ['exp', 'sub', 'iat']})
        user = db.users.find_one({'_id': ObjectId(claims['sub'])})
    except (jwt.PyJWTError, ValueError, TypeError):
        raise HTTPException(401, 'Session expired or invalid. Please sign in again.')
    if not user:
        raise HTTPException(401, 'Account no longer exists.')
    return user

def admin_user(user=Depends(current_user)):
    if user['role'] != 'admin':
        raise HTTPException(403, 'Administrator access required.')
    return user

class Input(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)

class Register(Input):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: Literal['citizen', 'farmer'] = 'farmer'

class Login(Input):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)

class GoogleLogin(Input):
    credential: str = Field(min_length=1, max_length=10000)
    role: Literal['citizen', 'farmer'] = 'farmer'

class Profile(Input):
    name: str = Field(min_length=2, max_length=80)

def normalized_email(email):
    return str(email).lower()

@app.get('/api/health')
def health():
    return {'status': 'ok', 'service': 'agrivision'}

@app.get('/api/ready')
def ready(db=Depends(get_db)):
    db.command('ping')
    secret()
    from . import model_service
    try:
        model_service.check_ready()
    except Exception:
        raise HTTPException(503, 'Prediction model is unavailable.')
    return {'status': 'ready'}

@app.post('/api/auth/register', status_code=201, dependencies=[Depends(auth_limit)])
def register(data: Register, db=Depends(get_db)):
    secret()
    user = {'name': data.name, 'email': normalized_email(data.email), 'password_hash': password_hash(data.password),
            'role': data.role, 'created_at': now()}
    try:
        user['_id'] = db.users.insert_one(user).inserted_id
    except DuplicateKeyError:
        raise HTTPException(409, 'An account with this email already exists.')
    return session(user)

@app.post('/api/auth/login', dependencies=[Depends(auth_limit)])
def login(data: Login, db=Depends(get_db)):
    user = db.users.find_one({'email': normalized_email(data.email)})
    if not user or not password_matches(data.password, user.get('password_hash')):
        raise HTTPException(401, 'Email or password is incorrect.')
    return session(user)

@app.post('/api/auth/google', dependencies=[Depends(auth_limit)])
def google_login(data: GoogleLogin, db=Depends(get_db)):
    client_id = os.getenv('GOOGLE_CLIENT_ID')
    if not client_id:
        raise HTTPException(503, 'Google sign-in is not configured.')
    secret()
    try:
        info = id_token.verify_oauth2_token(data.credential, GoogleRequest(), client_id)
    except ValueError:
        raise HTTPException(401, 'Google credential is invalid or expired.')
    except Exception:
        raise HTTPException(503, 'Google sign-in verification is temporarily unavailable.')
    if not info.get('email_verified') or not info.get('email') or not info.get('sub'):
        raise HTTPException(401, 'A verified Google email is required.')
    email = normalized_email(info['email'])
    user = db.users.find_one({'email': email})
    if user:
        # Do not link an existing password account merely by email.
        if user.get('google_sub') != info['sub']:
            raise HTTPException(409, 'This email already uses password sign-in. Please use your password.')
    else:
        user = {'name': str(info.get('name') or email.split('@')[0])[:80], 'email': email,
                'google_sub': info['sub'], 'role': data.role, 'created_at': now()}
        try:
            user['_id'] = db.users.insert_one(user).inserted_id
        except DuplicateKeyError:
            raise HTTPException(409, 'Account already exists. Please sign in again.')
    return session(user)

@app.get('/api/auth/me')
def me(user=Depends(current_user)):
    return public_user(user)

@app.patch('/api/auth/me')
def update_me(data: Profile, user=Depends(current_user), db=Depends(get_db)):
    db.users.update_one({'_id': user['_id']}, {'$set': {'name': data.name}})
    user['name'] = data.name
    return public_user(user)

@app.get('/api/model')
def model_metadata():
    from . import model_service
    return model_service.get_metadata()

def public_prediction(record):
    return {key: value for key, value in record.items() if key not in ('_id', 'user_id')} | {'id': str(record['_id'])}

@app.get('/api/predictions')
def predictions(limit: int = Query(20, ge=1, le=100), skip: int = Query(0, ge=0),
                user=Depends(current_user), db=Depends(get_db)):
    query = {'user_id': str(user['_id'])}
    return {'items': [public_prediction(p) for p in db.predictions.find(query).sort('created_at', DESCENDING).skip(skip).limit(limit)],
            'total': db.predictions.count_documents(query)}

@app.post('/api/predictions', status_code=201)
def predict(data: dict, user=Depends(current_user), db=Depends(get_db)):
    from . import model_service
    try:
        result = model_service.predict(data)
    except (ValueError, TypeError) as exc:
        raise HTTPException(422, str(exc))
    except Exception:
        raise HTTPException(503, 'Prediction model is unavailable. Please try again shortly.')
    metadata = model_service.get_metadata()
    record = {'user_id': str(user['_id']), 'inputs': data, 'yield_tpha': result,
              'created_at': now(), 'model_version': metadata.get('version', metadata.get('model_version', 'existing-trained-model'))}
    record['_id'] = db.predictions.insert_one(record).inserted_id
    return public_prediction(record)

@app.get('/api/predictions/{prediction_id}')
def prediction_detail(prediction_id: str, user=Depends(current_user), db=Depends(get_db)):
    if not ObjectId.is_valid(prediction_id):
        raise HTTPException(404, 'Prediction not found.')
    record = db.predictions.find_one({'_id': ObjectId(prediction_id), 'user_id': str(user['_id'])})
    if not record:
        raise HTTPException(404, 'Prediction not found.')
    return public_prediction(record)

@app.get('/api/admin/overview')
def admin_overview(user=Depends(admin_user), db=Depends(get_db)):
    roles = {role: db.users.count_documents({'role': role}) for role in ('admin', 'farmer', 'citizen')}
    from . import model_service
    return {'users_count': db.users.count_documents({}), 'predictions_count': db.predictions.count_documents({}),
            'disease_predictions_count': db.disease_predictions.count_documents({}),
            'roles': roles, 'recent_predictions': [admin_prediction(p, db) for p in db.predictions.find().sort('created_at', -1).limit(20)],
            'model': model_service.get_metadata()}

def admin_prediction(record, db):
    owner = db.users.find_one({'_id': ObjectId(record['user_id'])}, {'email': 1, 'name': 1})
    return public_prediction(record) | {'user': {'email': owner['email'], 'name': owner['name']} if owner else None}

@app.get('/api/admin/predictions')
def admin_predictions(limit: int = Query(50, ge=1, le=100), skip: int = Query(0, ge=0),
                      user=Depends(admin_user), db=Depends(get_db)):
    return {'items': [admin_prediction(p, db) for p in db.predictions.find().sort('created_at', -1).skip(skip).limit(limit)],
            'total': db.predictions.count_documents({})}

@app.get('/api/admin/users')
def admin_users(limit: int = Query(50, ge=1, le=100), skip: int = Query(0, ge=0),
                user=Depends(admin_user), db=Depends(get_db)):
    return {'items': [public_user(u) for u in db.users.find().sort('created_at', -1).skip(skip).limit(limit)],
            'total': db.users.count_documents({})}

from .recommendations import build_router
app.include_router(build_router(current_user, get_db))

from .disease_routes import build_router as disease_router
app.include_router(disease_router(current_user, admin_user, get_db))

from .disease_advice import build_router as disease_advice_router
app.include_router(disease_advice_router(current_user, get_db))

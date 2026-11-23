"""Authenticated, bounded rice image inference and private result history."""
import math
import re
from datetime import datetime, timezone
from threading import BoundedSemaphore

from bson import ObjectId
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from fastapi.responses import JSONResponse
from starlette.concurrency import run_in_threadpool

MAX_IMAGE_BYTES = 5 * 1024 * 1024
MAX_REQUEST_BYTES = MAX_IMAGE_BYTES + 64 * 1024
_upload_slots = BoundedSemaphore(2)
PUBLIC_KEYS = ('predicted_disease', 'confidence', 'confidence_note', 'filename', 'created_at', 'model_version')

class DiseaseUploadLimitMiddleware:
    """Bound the whole multipart request, including chunked bodies, before parsing."""
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope['type'] != 'http' or scope.get('method') != 'POST' or scope.get('path') != '/api/disease/predictions':
            return await self.app(scope, receive, send)
        headers = dict(scope.get('headers', []))
        content_length = headers.get(b'content-length', b'')
        if content_length.isdigit() and int(content_length) > MAX_REQUEST_BYTES:
            response = JSONResponse(status_code=413, content={'detail': 'Please upload an image no larger than 5 MB.'})
            return await response(scope, receive, send)
        received = 0
        async def bounded_receive():
            nonlocal received
            event = await receive()
            if event['type'] == 'http.request':
                received += len(event.get('body', b''))
                if received > MAX_REQUEST_BYTES:
                    raise HTTPException(413, 'Please upload an image no larger than 5 MB.')
            return event
        await self.app(scope, bounded_receive, send)

def public_record(record):
    return {key: record[key] for key in PUBLIC_KEYS} | {'id': str(record['_id'])}

def safe_filename(filename):
    basename = (filename or 'leaf-image').replace('\\', '/').split('/')[-1]
    basename = re.sub(r'[^\w .()\-]', '_', basename, flags=re.UNICODE)
    return basename[:120].strip(' .') or 'leaf-image'

def infer_and_save(image_bytes, filename, user_id, db):
    # Import only inside the disease endpoint: optional runtime never affects login/yield/weather.
    try:
        from . import disease_service
        result = disease_service.predict_disease(image_bytes)
        label = result['predicted_disease']
        score = result['confidence']
        note = result['confidence_note']
        version = result.get('model_version') or disease_service.get_metadata()['version']
        if (not isinstance(label, str) or not 1 <= len(label) <= 120 or isinstance(score, bool)
                or not isinstance(score, (int, float)) or not math.isfinite(score) or not 0 <= score <= 100
                or not isinstance(note, str) or not 1 <= len(note) <= 1000
                or not isinstance(version, str) or not 1 <= len(version) <= 150):
            raise RuntimeError('Invalid disease model output')
    except ValueError as exc:
        raise HTTPException(422, str(exc))
    except Exception:
        raise HTTPException(503, 'Rice leaf analysis is temporarily unavailable. Please try again later.')
    # Whitelist output: uploaded bytes, paths, provider extras and probability arrays are never persisted.
    record = {'user_id': user_id, 'predicted_disease': label, 'confidence': float(score), 'confidence_note': note,
              'model_version': version, 'filename': filename, 'created_at': datetime.now(timezone.utc)}
    record['_id'] = db.disease_predictions.insert_one(record).inserted_id
    return public_record(record)

def admin_record(record, db):
    owner = db.users.find_one({'_id': ObjectId(record['user_id'])}, {'email': 1, 'name': 1})
    return public_record(record) | {'user': {'email': owner['email'], 'name': owner['name']} if owner else None}

def build_router(current_user, admin_user, get_db):
    router = APIRouter()

    @router.get('/api/disease/model')
    def metadata():
        try:
            from . import disease_service
            return disease_service.get_metadata()
        except Exception:
            raise HTTPException(503, 'Rice leaf model information is temporarily unavailable.')

    @router.post('/api/disease/predictions', status_code=201)
    async def create(file: UploadFile = File(...), user=Depends(current_user), db=Depends(get_db)):
        acquired = False
        try:
            if not _upload_slots.acquire(blocking=False):
                raise HTTPException(429, 'Rice leaf analysis is busy. Please try again shortly.', headers={'Retry-After': '5'})
            acquired = True
            content = bytearray()
            while chunk := await file.read(64 * 1024):
                content.extend(chunk)
                if len(content) > MAX_IMAGE_BYTES:
                    raise HTTPException(413, 'Please upload an image no larger than 5 MB.')
            if not content:
                raise HTTPException(422, 'Please upload a JPG, PNG or WEBP rice leaf image.')
            # Decode/format/pixel checks use actual file bytes in the service, never claimed MIME/extension.
            return await run_in_threadpool(infer_and_save, bytes(content), safe_filename(file.filename), str(user['_id']), db)
        finally:
            await file.close()
            if acquired:
                _upload_slots.release()

    @router.get('/api/disease/predictions')
    def history(limit: int = Query(20, ge=1, le=100), skip: int = Query(0, ge=0),
                user=Depends(current_user), db=Depends(get_db)):
        query = {'user_id': str(user['_id'])}
        return {'items': [public_record(item) for item in db.disease_predictions.find(query).sort('created_at', -1).skip(skip).limit(limit)],
                'total': db.disease_predictions.count_documents(query)}

    @router.get('/api/admin/disease/predictions')
    def admin_history(limit: int = Query(50, ge=1, le=100), skip: int = Query(0, ge=0),
                      user=Depends(admin_user), db=Depends(get_db)):
        return {'items': [admin_record(item, db) for item in db.disease_predictions.find().sort('created_at', -1).skip(skip).limit(limit)],
                'total': db.disease_predictions.count_documents({})}

    return router

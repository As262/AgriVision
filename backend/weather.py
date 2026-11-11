"""Small, bounded Open-Meteo forecast proxy. No historical inputs are inferred."""
import time
from collections import OrderedDict
from threading import Lock

import requests
from fastapi import APIRouter, HTTPException, Query

router = APIRouter()
_cache = OrderedDict()
_lock = Lock()
DAILY = ('temperature_2m_max', 'temperature_2m_min', 'precipitation_sum', 'wind_speed_10m_max')


@router.get('/api/weather')
def weather(latitude: float = Query(ge=-90, le=90, allow_inf_nan=False),
            longitude: float = Query(ge=-180, le=180, allow_inf_nan=False)):
    key = (round(latitude, 3), round(longitude, 3))
    with _lock:
        cached = _cache.get(key)
        if cached and cached[0] > time.monotonic():
            _cache.move_to_end(key)
            return cached[1]
    try:
        response = requests.get('https://api.open-meteo.com/v1/forecast', params={
            'latitude': key[0], 'longitude': key[1], 'timezone': 'auto', 'forecast_days': 7,
            'current': 'temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m',
            'daily': ','.join(DAILY),
        }, timeout=(3, 8))
        response.raise_for_status()
        data = response.json()
        daily = data['daily']
        if len(daily['time']) != 7 or any(len(daily[field]) != 7 for field in DAILY):
            raise ValueError('Incomplete forecast')
        days = [{'date': date, **{field: daily[field][i] for field in DAILY}}
                for i, date in enumerate(daily['time'])]
        alerts = []
        # Transparent planning thresholds, never an official warning or crop diagnosis.
        for day in days:
            for field, threshold, message in (
                ('temperature_2m_max', 35, 'High temperature forecast; check crop water needs.'),
                ('precipitation_sum', 25, 'Heavy rainfall forecast; inspect field drainage.'),
                ('wind_speed_10m_max', 40, 'Strong wind forecast; review field operations.'),
            ):
                if day[field] is not None and day[field] >= threshold:
                    alerts.append({'date': day['date'], 'message': message})
        result = {'source': 'Open-Meteo', 'source_url': 'https://open-meteo.com/',
                  'latitude': data['latitude'], 'longitude': data['longitude'],
                  'timezone': data['timezone'], 'current': data['current'],
                  'current_units': data['current_units'], 'daily_units': data['daily_units'],
                  'days': days, 'alerts': alerts,
                  'notice': 'Forecasts can change. Planning alerts use simple thresholds and are not official warnings. Do not use this 7-day forecast as historical seasonal model inputs.'}
    except (requests.RequestException, ValueError, KeyError, TypeError, IndexError):
        raise HTTPException(503, 'Weather provider is unavailable. Please try again shortly.')
    with _lock:
        _cache[key] = (time.monotonic() + 600, result)
        _cache.move_to_end(key)
        while len(_cache) > 128:
            _cache.popitem(last=False)
    return result

from unittest.mock import Mock, patch

import pytest
import requests
from fastapi.testclient import TestClient

from backend.main import app
from backend import weather


@pytest.fixture(autouse=True)
def clear_cache():
    weather._cache.clear()


def payload():
    return {'latitude': 18.5, 'longitude': 73.8, 'timezone': 'Asia/Kolkata',
            'current': {'temperature_2m': 28}, 'current_units': {'temperature_2m': 'C'},
            'daily_units': {}, 'daily': {'time': [f'2026-11-{day:02}' for day in range(12, 19)],
                'temperature_2m_max': [36] * 7, 'temperature_2m_min': [20] * 7,
                'precipitation_sum': [30] * 7, 'wind_speed_10m_max': [42] * 7}}


def test_forecast_and_cache():
    response = Mock()
    response.json.return_value = payload()
    with patch.object(weather.requests, 'get', return_value=response) as get:
        api = TestClient(app)
        result = api.get('/api/weather?latitude=18.5&longitude=73.8')
        assert result.status_code == 200
        assert len(result.json()['days']) == 7
        assert len(result.json()['alerts']) == 21
        assert result.json()['source'] == 'Open-Meteo'
        assert api.get('/api/weather?latitude=18.5&longitude=73.8').json() == result.json()
        assert get.call_count == 1
        assert get.call_args.kwargs['timeout'] == (3, 8)


@pytest.mark.parametrize('query', ['latitude=91&longitude=0', 'latitude=0&longitude=181',
                                     'latitude=NaN&longitude=1', 'latitude=0', 'latitude=inf&longitude=0'])
def test_invalid_coordinates(query):
    with patch.object(weather.requests, 'get') as get:
        assert TestClient(app).get('/api/weather?' + query).status_code == 422
        get.assert_not_called()


def test_provider_timeout():
    with patch.object(weather.requests, 'get', side_effect=requests.Timeout):
        result = TestClient(app).get('/api/weather?latitude=0&longitude=0')
        assert result.status_code == 503


def test_incomplete_provider_data():
    response = Mock()
    response.json.return_value = {'daily': {'time': []}}
    with patch.object(weather.requests, 'get', return_value=response):
        assert TestClient(app).get('/api/weather?latitude=0&longitude=0').status_code == 503


def test_cache_bounded():
    response = Mock()
    response.json.return_value = payload()
    with patch.object(weather.requests, 'get', return_value=response):
        for i in range(130):
            weather.weather(0, i)
    assert len(weather._cache) == 128

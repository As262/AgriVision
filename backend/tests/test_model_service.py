import math
import pytest
from backend import model_service


@pytest.fixture
def features():
    return {"crop": "Rice", "state": "Punjab", "season": "Kharif", "year": 2010,
            "N": 150, "P": 50, "K": 40, "pH": 8.0, "avg_temp_c": 26,
            "total_rainfall_mm": 1000, "avg_humidity_percent": 65}


def test_metadata_is_independent_and_matches_model():
    first = model_service.get_metadata()
    first["options"]["crop"].append("fake")
    assert model_service.get_metadata()["options"]["crop"] == ["Rice", "Wheat"]
    assert model_service.check_ready() is True
    assert [f["name"] for f in first["features"]] == list(model_service._model().feature_names_in_)
    assert first["metrics"]["status"] == "diagnostic_only"


def test_predict_is_repeatable_and_does_not_mutate(features):
    original = features.copy()
    result = model_service.predict(features)
    assert math.isfinite(result) and result >= 0
    assert model_service.predict(features) == result
    assert features == original
    assert model_service._model().named_steps["regressor"].n_jobs == 1


@pytest.mark.parametrize("season", ["Autumn", "Kharif", "Rabi", "Summer", "Whole Year", "Winter"])
def test_all_encoder_seasons_accept_trimmed_values(features, season):
    features["season"] = season
    assert model_service.predict(features) >= 0


@pytest.mark.parametrize("key,value", [("crop", "Maize"), ("state", "Unknown"), ("season", "Monsoon"),
    ("year", 2020.5), ("year", 1900), ("N", -1), ("P", 201), ("K", 301), ("pH", 15),
    ("avg_temp_c", 56), ("total_rainfall_mm", -1), ("avg_humidity_percent", 101),
    ("N", float('nan')), ("N", float('inf')), ("N", True), ("N", "150"), ("crop", None)])
def test_bad_values_rejected(features, key, value):
    features[key] = value
    with pytest.raises(ValueError):
        model_service.predict(features)


def test_missing_and_extra_features_rejected(features):
    features.pop("N")
    with pytest.raises(ValueError):
        model_service.validate_features(features)
    features["N"] = 150
    features["arbitrary"] = 1
    with pytest.raises(ValueError):
        model_service.validate_features(features)

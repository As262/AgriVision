"""Inference for the supplied fitted artifact. Never fits or modifies its trees."""
import os

for _variable in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS", "NUMEXPR_NUM_THREADS"):
    os.environ.setdefault(_variable, "1")

import json
import math
from functools import lru_cache
from pathlib import Path
from .runtime_limits import memory_gate

BASE = Path(__file__).resolve().parent
_lock = memory_gate


@lru_cache(maxsize=1)
def _model():
    import joblib
    model = joblib.load(BASE / "models" / "agrivision_yield_model.pkl")
    model.named_steps["regressor"].n_jobs = 1
    return model


def get_metadata():
    return json.loads((BASE / "models" / "metadata.json").read_text(encoding="utf-8"))


def check_ready():
    with _lock:
        _model()
    return True


def validate_features(features):
    metadata = get_metadata()
    expected = {field["name"] for field in metadata["features"]}
    if set(features) != expected:
        raise ValueError("Provide exactly these features: " + ", ".join(sorted(expected)))
    result = {}
    for field in metadata["features"]:
        key = field["name"]
        value = features[key]
        if field["type"] == "select":
            if not isinstance(value, str) or value.strip() not in field["options"]:
                raise ValueError(f"Unsupported {key}")
            result[key] = value.strip()
        else:
            if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
                raise ValueError(f"{key} must be a finite number")
            if not field["min"] <= value <= field["max"]:
                raise ValueError(f"{key} must be between {field['min']} and {field['max']}")
            if key == "year" and value != int(value):
                raise ValueError("year must be a whole number")
            result[key] = value
    return result


def predict(features):
    values = validate_features(features)
    with _lock:
        import pandas as pd
        model = _model()
        # The original encoder stores season labels padded with spaces.
        seasons = model.named_steps["preprocessor"].named_transformers_["cat"].categories_[2]
        values["season"] = next(label for label in seasons if label.strip() == values["season"])
        frame = pd.DataFrame([values], columns=model.feature_names_in_)
        prediction = float(model.predict(frame)[0])
    if not math.isfinite(prediction) or prediction < 0:
        raise RuntimeError("The model returned an invalid yield")
    return prediction

"""Diagnostic replay only: training provenance/split was not supplied. No training."""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[name] = "1"
import argparse
import hashlib
import json
import sys
from pathlib import Path
import joblib
import pandas as pd
import psutil
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

BASE = Path(__file__).resolve().parents[1]

def evaluate(dataset):
    model_path = BASE / "models" / "agrivision_yield_model.pkl"
    model = joblib.load(model_path)
    model.named_steps["regressor"].n_jobs = 1
    data = pd.read_csv(dataset / "crop_production.csv")
    data = data[data.Crop.isin(["Rice", "Wheat"]) & (data.Area > 0) & data.Production.notna()]
    data = data.groupby(["State_Name", "Crop_Year", "Season", "Crop"], as_index=False)[["Area", "Production"]].sum()
    data = data.rename(columns={"State_Name": "state", "Crop_Year": "year", "Season": "season", "Crop": "crop"})
    data = data.merge(pd.read_csv(dataset / "state_soil_data.csv"), on="state").merge(pd.read_csv(dataset / "state_weather_data_1997_2020.csv"), on=["state", "year"])
    data = data.dropna()
    target = data.Production / data.Area
    predicted = model.predict(data[list(model.feature_names_in_)])
    result = {
        "status": "diagnostic_only", "sample_count": len(data),
        "r2": float(r2_score(target, predicted)),
        "mae_t_ha": float(mean_absolute_error(target, predicted)),
        "rmse_t_ha": float(mean_squared_error(target, predicted) ** .5),
        "method": "State/year/season/crop aggregate Production divided by Area, joined to supplied soil and weather CSVs.",
        "caveat": "Training code, original split and target unit declaration were not supplied. These source rows may overlap training data. These are diagnostic replay metrics, not held-out accuracy or guaranteed future performance. Yield units inferred from Production/Area; verify source units before operational use.",
        "process_rss_mb": round(psutil.Process().memory_info().rss / 1024**2, 2),
        "artifact_sha256": hashlib.sha256(model_path.read_bytes()).hexdigest(),
    }
    return model, result

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dataset", type=Path, required=True)
    args = parser.parse_args()
    _, report = evaluate(args.dataset)
    (BASE / "models" / "evaluation.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))

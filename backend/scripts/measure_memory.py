"""Local API/model RSS check; Render Linux peak still needs deployment verification."""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[name] = "1"
import json
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
import psutil
from backend import main, model_service

process = psutil.Process()
result = {"api_import_rss_mb": round(process.memory_info().rss / 1024**2, 2)}
model_service.check_ready()
result["model_loaded_rss_mb"] = round(process.memory_info().rss / 1024**2, 2)
sample = {'crop':'Rice','state':'Punjab','season':'Kharif','year':2010,'N':150,'P':50,'K':40,'pH':8,'avg_temp_c':26,'total_rainfall_mm':1000,'avg_humidity_percent':65}
for _ in range(50):
    model_service.predict(sample)
    main.password_hash('memory-probe-password')
result['after_50_inference_and_password_operations_rss_mb'] = round(process.memory_info().rss / 1024**2, 2)
result['platform'] = sys.platform
result['budget_mb'] = 512
result['caveat'] = 'Local serial probe, not a Render Linux peak-memory guarantee. Configure one worker and bounded concurrency.'
(Path(__file__).resolve().parents[1] / 'models' / 'memory.json').write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result, indent=2))

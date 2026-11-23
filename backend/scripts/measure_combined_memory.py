"""Probe full API + both models without importing offline PyTorch dependencies."""
import os
for key in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','MKL_NUM_THREADS'):
    os.environ[key] = '1'
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import argparse
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
import psutil
from PIL import Image
from backend import main, model_service, disease_service

def rss():
    return round(psutil.Process().memory_info().rss / 1024**2, 2)


def peak_rss():
    """Return process high-water RSS in MiB, never substitute current Linux RSS."""
    if sys.platform == 'win32':
        return round(psutil.Process().memory_info().peak_wset / 1024**2, 2), 'psutil peak_wset (bytes)'
    import resource
    value = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    divisor = 1024**2 if sys.platform == 'darwin' else 1024
    return round(value / divisor, 2), 'resource ru_maxrss (' + ('bytes' if sys.platform == 'darwin' else 'KiB') + ')'


def cgroup_memory():
    """Container-wide figures include more than this Python process, when available."""
    result = {}
    if sys.platform != 'linux':
        return result
    for name, filename in [('current', 'memory.current'), ('peak', 'memory.peak'), ('limit', 'memory.max')]:
        try:
            value = (Path('/sys/fs/cgroup') / filename).read_text().strip()
            if value.isdigit():
                result['cgroup_memory_' + name + '_mb'] = round(int(value) / 1024**2, 2)
        except OSError:
            pass
    return result


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, default=Path(__file__).resolve().parents[1]/'models'/'combined_memory.json',
                    help='JSON report path. Use /tmp/combined_memory.json on Render to preserve the checked-in Windows evidence.')
parser.add_argument('--no-write', action='store_true', help='Print JSON only; do not change any report file.')
args = parser.parse_args()

report = {'platform':sys.platform,'budget_mb':512,'api_import_rss_mb':rss()}
model_service.check_ready()
report['yield_loaded_rss_mb'] = rss()
disease_service.check_disease_model()
report['both_models_loaded_rss_mb'] = rss()
sample = {'crop':'Rice','state':'Punjab','season':'Kharif','year':2010,'N':150,'P':50,'K':40,'pH':8,'avg_temp_c':26,'total_rainfall_mm':1000,'avg_humidity_percent':65}
for size in [(224,224),(2048,1536),(4000,3000),(101,313)]:
    image = Image.new('RGB',size,(62,140,43))
    buffer = BytesIO()
    image.save(buffer,format='JPEG')
    image.close()
    payload = buffer.getvalue()
    for _ in range(5):
        with ThreadPoolExecutor(max_workers=4) as pool:
            jobs = [pool.submit(disease_service.predict_disease,payload),
                pool.submit(model_service.predict,sample),
                pool.submit(main.password_hash,'memory-probe-password'),
                pool.submit(main.password_hash,'memory-probe-password-two')]
            [job.result() for job in jobs]
    report[f'after_{size[0]}x{size[1]}_rss_mb'] = rss()
report['peak_rss_mb'], report['peak_memory_source'] = peak_rss()
report['peak_working_set_mb'] = report['peak_rss_mb']
report.update(cgroup_memory())
report['torch_imported'] = 'torch' in sys.modules
report['caveat'] = 'Local stress probe, not a Render Linux memory guarantee. Includes generated 12 MP image, both models, and two concurrent password hashes. One server worker and bounded image decoding are required.'
if not args.no_write:
    args.output.write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report,indent=2))

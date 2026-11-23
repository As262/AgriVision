"""Bounded FP32 CPU inference. PyTorch is an offline export dependency only."""
from functools import lru_cache
from io import BytesIO
import json
from pathlib import Path
from .runtime_limits import memory_gate
import warnings

BASE = Path(__file__).resolve().parent
MODEL_PATH = BASE / 'models' / 'rice_disease_efficientnet_b0.onnx'
METADATA_PATH = BASE / 'models' / 'disease_metadata.json'
MAX_IMAGE_BYTES = 5 * 1024 * 1024
MAX_IMAGE_PIXELS = 12_000_000
RESIZE_SHORT_EDGE = 256
CROP_SIZE = 224
model_lock = memory_gate


def get_metadata():
    try:
        return json.loads(METADATA_PATH.read_text(encoding='utf-8'))
    except (OSError, ValueError) as exc:
        raise RuntimeError('Disease model metadata is unavailable.') from exc


@lru_cache(maxsize=1)
def load_disease_model():
    if not MODEL_PATH.is_file():
        raise RuntimeError('Disease model artifact is unavailable.')
    try:
        import onnxruntime as ort
        options = ort.SessionOptions()
        options.intra_op_num_threads = 1
        options.inter_op_num_threads = 1
        options.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
        options.enable_cpu_mem_arena = False
        options.enable_mem_pattern = False
        return ort.InferenceSession(str(MODEL_PATH), sess_options=options,
                                    providers=['CPUExecutionProvider'])
    except Exception as exc:
        raise RuntimeError('Disease model runtime is unavailable.') from exc


def check_disease_model():
    with model_lock:
        session = load_disease_model()
        if session.get_outputs()[0].shape[-1] != len(get_metadata()['classes']):
            raise RuntimeError('Disease model labels do not match its output.')
    return True


def preprocess_image(image_bytes):
    """Match the publisher's canonical 256px bicubic resize and 224px center crop."""
    import numpy as np
    from PIL import Image, UnidentifiedImageError
    if not isinstance(image_bytes, bytes) or not image_bytes:
        raise ValueError('Please upload a readable image.')
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise ValueError('Image must be no larger than 5 MiB.')
    try:
        with warnings.catch_warnings():
            warnings.simplefilter('error', Image.DecompressionBombWarning)
            with Image.open(BytesIO(image_bytes)) as source:
                if source.format not in ('JPEG', 'PNG', 'WEBP'):
                    raise ValueError('Only JPG, JPEG, PNG and WEBP images are supported.')
                width, height = source.size
                if width < 1 or height < 1 or width * height > MAX_IMAGE_PIXELS:
                    raise ValueError('Image must contain no more than 12 million pixels.')
                if getattr(source, 'is_animated', False):
                    raise ValueError('Please upload a single, still image.')
                if width <= height:
                    resized = (RESIZE_SHORT_EDGE, int(RESIZE_SHORT_EDGE * height / width))
                else:
                    resized = (int(RESIZE_SHORT_EDGE * width / height), RESIZE_SHORT_EDGE)
                if resized[0] * resized[1] > MAX_IMAGE_PIXELS:
                    raise ValueError('Image aspect ratio is too extreme. Crop around the rice leaf.')
                # RGB conversion copies an already-RGB JPEG's entire decoded
                # image. Avoid that copy and release full-size buffers before
                # allocating tensors or running ONNX. Pixel operations match
                # the original preprocessing exactly.
                image = source if source.mode == 'RGB' else source.convert('RGB')
                if image is not source:
                    source.close()
                try:
                    if image.size != resized:
                        small = image.resize(resized, Image.Resampling.BICUBIC)
                        image.close()
                        image = small
                    left = int(round((image.width - CROP_SIZE) / 2.0))
                    top = int(round((image.height - CROP_SIZE) / 2.0))
                    with image.crop((left, top, left + CROP_SIZE, top + CROP_SIZE)) as crop:
                        array = np.asarray(crop, dtype=np.float32).transpose(2, 0, 1) / np.float32(255.0)
                    array = (array - np.array([.485, .456, .406], dtype=np.float32)[:, None, None]) / np.array([.229, .224, .225], dtype=np.float32)[:, None, None]
                    return np.ascontiguousarray(array[None, ...])
                finally:
                    image.close()
    except ValueError:
        raise
    except (OSError, SyntaxError, UnidentifiedImageError, Image.DecompressionBombError,
            Image.DecompressionBombWarning) as exc:
        raise ValueError('Unable to read the uploaded image.') from exc


def predict_disease(image_bytes):
    import numpy as np
    with model_lock:
        session = load_disease_model()
        tensor = preprocess_image(image_bytes)
        metadata = get_metadata()
        try:
            logits = session.run(None, {session.get_inputs()[0].name: tensor})[0][0]
        except Exception as exc:
            raise RuntimeError('Disease model inference failed.') from exc
        if len(logits) != len(metadata['classes']) or not np.isfinite(logits).all():
            raise RuntimeError('Disease model returned invalid scores.')
        probabilities = np.exp(logits - np.max(logits))
        probabilities /= probabilities.sum()
        index = int(np.argmax(probabilities))
        return {
            'predicted_disease': metadata['classes'][index],
            'confidence': round(float(probabilities[index]) * 100, 2),
            'confidence_note': 'Uncalibrated model score, not a diagnostic probability. This model always selects a rice class, including for unrelated images; confirm with a local crop expert.',
            'model_version': metadata['version'],
        }

"""Memory serialization and unchanged image tensors after the low-memory runtime fix."""
import base64
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from io import BytesIO
from threading import Barrier, Lock, local
import time
from types import SimpleNamespace

import numpy as np
import pandas  # Warm the import before synchronizing worker starts.
from PIL import Image
import pytest

from backend import disease_service, main, model_service


def test_password_and_both_inference_paths_serialize_allocation_across_threads(monkeypatch):
    """Separate feature locks would allow the instrumented heavy stages to overlap."""
    start = Barrier(4)
    trace_lock = Lock()
    identity = local()
    active = 0
    peak = 0
    trace = []

    @contextmanager
    def allocation(stage):
        nonlocal active, peak
        with trace_lock:
            active += 1
            peak = max(peak, active)
            trace.append((identity.operation, stage))
        try:
            # Release the GIL while simulated model loading/decoding/hashing is live.
            time.sleep(0.015)
            yield
        finally:
            with trace_lock:
                active -= 1

    def slow_scrypt(*args, **kwargs):
        with allocation('scrypt'):
            return b'd' * 64

    class YieldModel:
        feature_names_in_ = ['season']
        named_steps = {'preprocessor': SimpleNamespace(named_transformers_={
            'cat': SimpleNamespace(categories_=[[], [], ['Kharif     ']])})}

        def predict(self, frame):
            with allocation('yield_inference'):
                return [3.2]

    def load_yield():
        with allocation('yield_load'):
            return YieldModel()

    class DiseaseSession:
        def get_inputs(self):
            return [SimpleNamespace(name='image')]

        def run(self, *args):
            with allocation('disease_inference'):
                return [np.arange(8, dtype=np.float32)[None, :]]

    def load_disease():
        with allocation('disease_load'):
            return DiseaseSession()

    def decode_image(payload):
        with allocation('disease_decode'):
            return np.zeros((1, 3, 224, 224), dtype=np.float32)

    monkeypatch.setattr(main.hashlib, 'scrypt', slow_scrypt)
    monkeypatch.setattr(model_service, 'validate_features', lambda _: {'season': 'Kharif'})
    monkeypatch.setattr(model_service, '_model', load_yield)
    monkeypatch.setattr(disease_service, 'load_disease_model', load_disease)
    monkeypatch.setattr(disease_service, 'preprocess_image', decode_image)
    monkeypatch.setattr(disease_service, 'get_metadata', lambda: {'classes': [str(i) for i in range(8)], 'version': 'test'})
    stored_hash = base64.b64encode(b's' * 16 + b'd' * 64).decode()
    operations = [lambda: main.password_hash('example password'),
                  lambda: main.password_matches('example password', stored_hash),
                  lambda: model_service.predict({}),
                  lambda: disease_service.predict_disease(b'image')]

    def worker(index):
        identity.operation = index
        start.wait(timeout=5)
        return operations[index % 4]()

    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = [pool.submit(worker, index) for index in range(12)]
        results = [future.result(timeout=10) for future in futures]

    assert peak == 1, 'Password hashing, model loading, image decoding or inference overlapped.'
    assert active == 0
    assert results[1] is True and results[2] == 3.2 and results[3]['predicted_disease'] == '7'
    # Every operation must hold the gate for its entire sequence, not just each stage.
    grouped = [operation for index, (operation, _) in enumerate(trace)
               if index == 0 or trace[index - 1][0] != operation]
    assert len(grouped) == len(set(grouped)) == 12
    for operation in (3, 7, 11):
        assert [stage for number, stage in trace if number == operation] == [
            'disease_load', 'disease_decode', 'disease_inference']


def payload(fmt, mode, size, seed=37):
    random = np.random.default_rng(seed)
    channels = {'RGB': 3, 'RGBA': 4, 'L': 1}[mode]
    shape = (size[1], size[0]) if channels == 1 else (size[1], size[0], channels)
    pixels = random.integers(0, 256, size=shape, dtype=np.uint8)
    output = BytesIO()
    with Image.fromarray(pixels) as image:
        image.save(output, format=fmt, **({'quality': 40} if fmt == 'JPEG' else {}))
    data = output.getvalue()
    assert len(data) <= disease_service.MAX_IMAGE_BYTES
    return data


def original_tensor(image_bytes):
    """Frozen publisher canonical PIL pipeline, retaining a separate full RGB copy.

    This is timm Resize(256, bicubic)/CenterCrop(224)/ToTensor/Normalize behavior;
    it deliberately does not call any production preprocessing helper.
    """
    with Image.open(BytesIO(image_bytes)) as source:
        image = source.convert('RGB')
    width, height = image.size
    dimensions = (256, int(256 * height / width)) if width <= height else (int(256 * width / height), 256)
    if image.size != dimensions:
        resized = image.resize(dimensions, Image.Resampling.BICUBIC)
        image.close()
        image = resized
    left = round((image.width - 224) / 2)
    top = round((image.height - 224) / 2)
    with image.crop((left, top, left + 224, top + 224)) as crop:
        pixels = np.array(crop, dtype=np.float32).transpose(2, 0, 1) / np.float32(255)
    image.close()
    pixels = (pixels - np.array([.485, .456, .406], dtype=np.float32)[:, None, None]) / np.array([.229, .224, .225], dtype=np.float32)[:, None, None]
    return np.ascontiguousarray(pixels[None])


@pytest.mark.parametrize('fmt,mode,size', [
    ('JPEG', 'RGB', (321, 245)), ('JPEG', 'RGB', (245, 321)),
    ('JPEG', 'RGB', (4000, 3000)),
    ('PNG', 'RGB', (256, 256)), ('PNG', 'RGB', (224, 224)), ('PNG', 'RGB', (321, 245)),
    ('PNG', 'RGBA', (245, 321)), ('PNG', 'RGBA', (400, 232)),
    ('PNG', 'L', (321, 245)), ('PNG', 'L', (231, 307)),
    ('WEBP', 'RGB', (321, 245)), ('WEBP', 'RGB', (245, 321)), ('WEBP', 'RGBA', (321, 245)),
], ids=['jpeg-landscape', 'jpeg-portrait', 'jpeg-12mp', 'png-no-resize', 'png-upscale', 'png-rgb',
        'png-rgba-portrait', 'png-rgba-wide', 'png-gray', 'png-gray-odd', 'webp-landscape', 'webp-portrait', 'webp-alpha'])
def test_low_memory_preprocessing_exactly_preserves_original_seeded_tensors(fmt, mode, size):
    encoded = payload(fmt, mode, size)
    expected = original_tensor(encoded)
    actual = disease_service.preprocess_image(encoded)
    assert actual.shape == (1, 3, 224, 224)
    assert actual.dtype == np.float32 and actual.flags.c_contiguous
    np.testing.assert_array_equal(actual, expected)


@pytest.mark.parametrize('mode', ['RGB', 'RGBA', 'L'])
def test_full_size_source_is_closed_before_float_tensor_allocation(monkeypatch, mode):
    encoded = payload('PNG', mode, (321, 245))
    opened = []
    real_open, real_asarray = Image.open, np.asarray

    def track_open(*args, **kwargs):
        source = real_open(*args, **kwargs)
        opened.append(source)
        return source

    def inspect_array(*args, **kwargs):
        assert opened
        for source in opened:
            with pytest.raises(ValueError, match='closed image'):
                source.getpixel((0, 0))
        return real_asarray(*args, **kwargs)

    monkeypatch.setattr(Image, 'open', track_open)
    monkeypatch.setattr(np, 'asarray', inspect_array)
    assert disease_service.preprocess_image(encoded).shape == (1, 3, 224, 224)


def test_rgb_preprocessing_does_not_allocate_redundant_full_size_conversion(monkeypatch):
    encoded = payload('JPEG', 'RGB', (321, 245))
    original_convert = Image.Image.convert

    def prevent_rgb_copy(image, *args, **kwargs):
        assert image.mode != 'RGB', 'An already-RGB full-size image was copied by convert().'
        return original_convert(image, *args, **kwargs)

    monkeypatch.setattr(Image.Image, 'convert', prevent_rgb_copy)
    assert disease_service.preprocess_image(encoded).shape == (1, 3, 224, 224)


@pytest.mark.parametrize('mode', ['RGB', 'RGBA'])
def test_source_and_converted_buffers_close_when_resize_fails(monkeypatch, mode):
    encoded = payload('PNG', mode, (321, 245))
    buffers = []
    real_open, real_convert = Image.open, Image.Image.convert

    def opened(*args, **kwargs):
        image = real_open(*args, **kwargs)
        buffers.append(image)
        return image

    def converted(image, *args, **kwargs):
        value = real_convert(image, *args, **kwargs)
        buffers.append(value)
        return value

    def failed_resize(*args, **kwargs):
        raise RuntimeError('simulated resize allocation failure')

    monkeypatch.setattr(Image, 'open', opened)
    monkeypatch.setattr(Image.Image, 'convert', converted)
    monkeypatch.setattr(Image.Image, 'resize', failed_resize)
    with pytest.raises(RuntimeError, match='simulated resize'):
        disease_service.preprocess_image(encoded)
    assert buffers
    for image in buffers:
        with pytest.raises(ValueError, match='closed image'):
            image.getpixel((0, 0))

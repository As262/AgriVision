from io import BytesIO
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import numpy as np
from PIL import Image
import pytest
from backend import disease_service as service


def image_bytes(fmt='PNG', size=(321,245), mode='RGB'):
    image = Image.new(mode,size,0)
    stream = BytesIO()
    image.save(stream,format=fmt)
    return stream.getvalue()


def test_export_provenance_and_artifact_hashes():
    metadata = service.get_metadata()
    assert not metadata['retrained'] and not metadata['quantized']
    assert metadata['parity']['status'] == 'passed'
    assert metadata['parity']['input_tensors_exact']
    assert all(probe['same_top_class'] for probe in metadata['parity']['probes'])
    assert hashlib.sha256(service.MODEL_PATH.read_bytes()).hexdigest() == metadata['runtime_artifact_sha256']
    assert metadata['source']['revision'] == 'a12e09fd765eda2b846836a965e951151a9125f7'
    assert metadata['source']['weights_sha256'] == '33e38196b5726796cdaccfdfa906f8db8524b087b4d5e13d87de7a1a5e118023'
    assert metadata['source']['license'] == 'Apache-2.0'
    assert metadata['architecture'] == 'EfficientNet-B0' and len(metadata['classes']) == 17
    assert metadata['preprocessing']['resize_short_edge'] == service.RESIZE_SHORT_EDGE == 256
    assert metadata['preprocessing']['interpolation'] == 'PIL bicubic'
    assert metadata['publisher_evaluation']['status'] == 'publisher_reported_and_locally_reproduced'
    assert metadata['publisher_evaluation']['sample_count'] == 3984
    assert metadata['metrics']['status'] == 'reproduced_publisher_test_split'
    assert metadata['metrics']['test_accuracy'] == pytest.approx(0.9706325301204819)
    assert metadata['metrics']['test_macro_f1'] == pytest.approx(0.945073382044176)
    evaluation = json.loads((service.BASE/'models'/'disease_evaluation.json').read_text())
    assert evaluation['candidate']['sample_count'] == metadata['metrics']['sample_count'] == 3984
    assert evaluation['shared_class_comparison']['replacement']['accuracy'] > evaluation['shared_class_comparison']['existing_model']['accuracy']
    # The original supplied artifact, checkpoint and its audit metadata remain intact for rollback.
    original = json.loads((service.BASE/'models'/metadata['rollback']['metadata_file']).read_text())
    checkpoint = service.BASE/'models'/metadata['rollback']['checkpoint_file']
    artifact = service.BASE/'models'/metadata['rollback']['artifact_file']
    assert hashlib.sha256(checkpoint.read_bytes()).hexdigest() == original['checkpoint_sha256']
    assert hashlib.sha256(artifact.read_bytes()).hexdigest() == original['runtime_artifact_sha256']
    assert set(original['classes']) <= set(metadata['classes'])
    assert metadata['classes'][metadata['source_classes'].index('Healthy')] == 'Healthy Rice Leaf'
    matrix = original['metrics']['supplied_confusion_matrix']
    assert sum(map(sum,matrix['matrix'])) == matrix['sample_count'] == 259
    assert sum(matrix['matrix'][i][i] for i in range(8)) == matrix['correct_count'] == 201


@pytest.mark.parametrize('fmt,mode',[('JPEG','RGB'),('PNG','RGBA'),('PNG','L'),('WEBP','RGB')])
def test_readable_supported_images_produce_consistent_predictions(fmt,mode):
    payload = image_bytes(fmt,mode=mode)
    tensor = service.preprocess_image(payload)
    assert tensor.shape == (1,3,224,224)
    assert tensor.dtype == np.float32 and tensor.flags.c_contiguous
    prediction = service.predict_disease(payload)
    assert prediction == service.predict_disease(payload)
    assert prediction['predicted_disease'] in service.get_metadata()['classes']
    assert 0 <= prediction['confidence'] <= 100
    assert 'Uncalibrated' in prediction['confidence_note']
    assert service.check_disease_model()


@pytest.mark.parametrize('payload',[b'',b'invalid',None,'string',image_bytes('GIF'),image_bytes('BMP')],
                         ids=['empty','garbage','none','text','gif','bmp'])
def test_invalid_images_are_rejected(payload):
    with pytest.raises(ValueError):
        service.predict_disease(payload)


def test_image_resource_limits():
    with pytest.raises(ValueError,match='5 MiB'):
        service.preprocess_image(b'x'*(service.MAX_IMAGE_BYTES+1))
    with pytest.raises(ValueError,match='12 million'):
        service.preprocess_image(image_bytes(size=(4001,3000)))
    with pytest.raises(ValueError,match='aspect ratio'):
        service.preprocess_image(image_bytes(size=(1,1000)))


def test_animated_image_rejected():
    stream = BytesIO()
    first,second = Image.new('RGB',(50,50),'red'),Image.new('RGB',(50,50),'green')
    first.save(stream,format='WEBP',save_all=True,append_images=[second],duration=100)
    with pytest.raises(ValueError,match='still image'):
        service.preprocess_image(stream.getvalue())


def test_parallel_calls_are_repeatable():
    payload = image_bytes()
    with ThreadPoolExecutor(max_workers=3) as pool:
        results = list(pool.map(service.predict_disease,[payload]*6))
    assert results == [results[0]]*6


def test_bad_runtime_scores_rejected(monkeypatch):
    class Session:
        def get_inputs(self):
            return [type('Input',(),{'name':'image'})()]
        def run(self,*args):
            return [np.full((1,len(service.get_metadata()['classes'])),np.nan,dtype=np.float32)]
    monkeypatch.setattr(service,'load_disease_model',lambda:Session())
    with pytest.raises(RuntimeError,match='invalid scores'):
        service.predict_disease(image_bytes())


def test_metadata_missing_is_runtime_error(monkeypatch,tmp_path):
    monkeypatch.setattr(service,'METADATA_PATH',tmp_path/'missing.json')
    with pytest.raises(RuntimeError,match='metadata'):
        service.get_metadata()

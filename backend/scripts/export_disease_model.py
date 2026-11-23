"""Offline FP32 export and deterministic parity check. No fitting or downloads."""
import os
for variable in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS'):
    os.environ[variable] = '1'
import hashlib
import json
from io import BytesIO
from pathlib import Path
import sys
import numpy as np
import torch
from torchvision import transforms
from torchvision.models import mobilenet_v3_large
from PIL import Image
import onnx

BASE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE.parent))
from backend import disease_service

def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def export():
    torch.set_num_threads(1)
    checkpoint_path = BASE / 'models' / 'rice_disease_mobilenetv3_finetuned.pth'
    original_hash = sha256(checkpoint_path)
    checkpoint = torch.load(checkpoint_path, map_location='cpu', weights_only=True)
    labels = checkpoint['class_names']
    assert checkpoint['class_to_idx'] == {name: i for i, name in enumerate(labels)}
    model = mobilenet_v3_large(weights=None)
    model.classifier[-1] = torch.nn.Linear(model.classifier[-1].in_features, len(labels))
    model.load_state_dict(checkpoint['model_state_dict'], strict=True)
    model.eval()
    output = disease_service.MODEL_PATH
    temporary = output.with_suffix('.tmp.onnx')
    with torch.inference_mode():
        torch.onnx.export(model, torch.zeros(1, 3, 224, 224), str(temporary),
                          input_names=['image'], output_names=['logits'],
                          opset_version=17, dynamo=False)
    onnx.checker.check_model(str(temporary))
    temporary.replace(output)
    reference_transform = transforms.Compose([transforms.Resize(232), transforms.CenterCrop(224),
        transforms.ToTensor(), transforms.Normalize([.485,.456,.406],[.229,.224,.225])])
    session = disease_service.load_disease_model()
    rng = np.random.default_rng(42)
    probes = []
    for width, height in [(224,224),(321,245),(245,321),(641,480),(480,641),(232,232),(17,19),(1024,257)]:
        image = Image.fromarray(rng.integers(0,256,(height,width,3),dtype=np.uint8))
        buffer = BytesIO()
        image.save(buffer, format='PNG')
        actual_input = disease_service.preprocess_image(buffer.getvalue())
        reference_input = reference_transform(image).unsqueeze(0)
        np.testing.assert_array_equal(actual_input, reference_input.numpy())
        with torch.inference_mode():
            expected = model(reference_input).numpy()
        actual = session.run(None, {'image': actual_input})[0]
        np.testing.assert_allclose(actual, expected, rtol=1e-4, atol=2e-5)
        probes.append({'size':[width,height], 'max_absolute_logit_error':float(np.max(np.abs(actual-expected))),
                       'same_top_class':bool(actual.argmax()==expected.argmax())})
    assert sha256(checkpoint_path) == original_hash
    metadata = {
        'name':'Rice leaf disease detection', 'architecture':'MobileNetV3-Large',
        'version':'rice-mobilenetv3-fp32-' + original_hash[:12], 'classes':labels,
        'checkpoint_sha256':original_hash, 'runtime_artifact_sha256':sha256(output),
        'checkpoint_size_bytes':checkpoint_path.stat().st_size, 'runtime_size_bytes':output.stat().st_size,
        'runtime':'ONNX Runtime CPU, FP32, one inference thread', 'retrained':False, 'quantized':False,
        'preprocessing':{'resize_short_edge':232,'center_crop':224,'interpolation':'PIL bilinear',
            'color':'RGB','mean':[.485,.456,.406],'std':[.229,.224,.225]},
        'metrics':{'status':'supplied_validation_only','best_val_macro_f1':float(checkpoint['best_val_f1']),
            'test_accuracy':None,'note':'Validation macro F1 comes from the supplied checkpoint. Test images and split CSV are absent, so held-out performance could not be independently recomputed.'},
        'parity':{'status':'passed','input_tensors_exact':True,'probes':probes,
            'note':'Deterministic synthetic-image preprocessing and FP32 output parity; this is not a disease accuracy evaluation.'},
        'limitations':['Rice classes only. Unrelated images still receive a rice class.',
            'Softmax scores are not calibrated diagnostic probabilities.',
            'No retraining, quantization, pretrained-weight download or dataset alteration was performed.'],
    }
    matrix = [[18,0,0,3,4,2,0,0],[1,31,3,1,1,3,0,1],[0,2,21,0,0,0,1,0],
        [3,7,0,33,3,0,0,0],[1,1,0,1,21,2,3,0],[1,1,0,2,0,13,0,1],
        [0,0,2,0,1,0,30,0],[0,1,0,3,2,1,0,34]]
    supplied_matrix = BASE.parent / 'agrivision-disease' / 'models' / 'rice_disease_confusion_matrix_finetuned.png'
    metadata['metrics']['caveat'] = metadata['metrics']['note']
    metadata['metrics']['supplied_confusion_matrix'] = {
        'matrix':matrix,'sample_count':259,'correct_count':201,'accuracy':201/259,
        'source':'agrivision-disease/models/rice_disease_confusion_matrix_finetuned.png',
        'source_sha256':sha256(supplied_matrix),
        'provenance':'Manually transcribed from the supplied finetuned confusion-matrix image, not rerun. The image contains no checkpoint hash or dataset provenance, so its link to this checkpoint cannot be independently verified.'}
    disease_service.METADATA_PATH.write_text(json.dumps(metadata,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(metadata,indent=2))

if __name__ == '__main__':
    export()

"""Evaluate existing ONNX model when labeled images become available. Never train.

Example: python backend/scripts/evaluate_disease_model.py --csv splits.csv --root dataset --split test --output evaluation.json
CSV requires image_path,label and, when --split is used, split columns.
"""
import argparse
import csv
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from backend import disease_service


def evaluate(csv_path, root, split):
    labels = disease_service.get_metadata()['classes']
    matrix = [[0 for _ in labels] for _ in labels]
    with csv_path.open(encoding='utf-8', newline='') as stream:
        reader = csv.DictReader(stream)
        required = {'image_path', 'label'} | ({'split'} if split else set())
        if not required <= set(reader.fieldnames or []):
            raise ValueError('CSV is missing required columns: ' + ', '.join(sorted(required)))
        for row in reader:
            if split and row['split'] != split:
                continue
            if row['label'] not in labels:
                raise ValueError('Unknown ground-truth class: ' + row['label'])
            image = (root / row['image_path']).resolve()
            if not image.is_relative_to(root.resolve()):
                raise ValueError('Image paths must remain inside --root.')
            prediction = disease_service.predict_disease(image.read_bytes())
            matrix[labels.index(row['label'])][labels.index(prediction['predicted_disease'])] += 1
    count = sum(map(sum, matrix))
    if not count:
        raise ValueError('No matching evaluation images were provided.')
    f1 = []
    for i in range(len(labels)):
        denominator = sum(matrix[i]) + sum(row[i] for row in matrix)
        f1.append(2 * matrix[i][i] / denominator if denominator else 0)
    return {'model_version': disease_service.get_metadata()['version'], 'classes':labels,
            'sample_count':count,'accuracy':sum(matrix[i][i] for i in range(len(labels))) / count,
            'macro_f1':sum(f1)/len(f1),'confusion_matrix':matrix,
            'csv':str(csv_path.resolve()),'split':split,
            'caveat':'Scores describe only supplied labeled rows. Independence from model training must be established separately.'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--csv', type=Path, required=True)
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--split', default='test')
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    report = evaluate(args.csv, args.root, args.split)
    args.output.write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(report,indent=2))

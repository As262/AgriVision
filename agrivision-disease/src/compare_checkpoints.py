from pathlib import Path
import torch

PROJECT_ROOT = Path(__file__).resolve().parent.parent

baseline_path = PROJECT_ROOT / "models" / "rice_disease_mobilenetv3.pth"
finetuned_path = PROJECT_ROOT / "models" / "rice_disease_mobilenetv3_finetuned.pth"

# Load the two saved checkpoints
baseline = torch.load(
    baseline_path,
    map_location="cpu",
    weights_only=False
)

finetuned = torch.load(
    finetuned_path,
    map_location="cpu",
    weights_only=False
)

print("BASELINE MODEL")
print("Best Validation Macro F1:", baseline["best_val_f1"])

print("\nFINE-TUNED MODEL")
print("Best Validation Macro F1:", finetuned["best_val_f1"])

print("\nCOMPARISON")

if finetuned["best_val_f1"] > baseline["best_val_f1"]:
    print("Fine-tuned model performed better on validation data.")
else:
    print("Original model performed better on validation data.")
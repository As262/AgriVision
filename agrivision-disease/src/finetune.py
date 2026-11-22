
from pathlib import Path
from collections import Counter

import torch
import torch.nn as nn

from torch.utils.data import DataLoader
from torch.optim import AdamW

from sklearn.metrics import accuracy_score, f1_score
from tqdm import tqdm

from rice_dataset import (
    PROJECT_ROOT,
    CSV_PATH,
    class_names,
    class_to_idx,
    train_transform,
    eval_transform,
    RiceDiseaseDataset
)

from model import model, device


# =========================================
# STEP 1: SETTINGS
# =========================================

BATCH_SIZE = 16
EPOCHS = 8

# Keep the original model safe.
BASELINE_PATH = (
    PROJECT_ROOT / "models" / "rice_disease_mobilenetv3.pth"
)

# Save fine-tuned model separately.
BEST_MODEL_PATH = (
    PROJECT_ROOT / "models" / "rice_disease_mobilenetv3_finetuned.pth"
)


# =========================================
# STEP 2: LOAD THE TRAINED BASELINE MODEL
# =========================================

checkpoint = torch.load(
    BASELINE_PATH,
    map_location=device,
    weights_only=False
)

model.load_state_dict(checkpoint["model_state_dict"])

print("Original trained model loaded successfully!")


# =========================================
# STEP 3: UNFREEZE THE LAST FIVE FEATURE BLOCKS
# =========================================

# First freeze every feature extraction layer.
for parameter in model.features.parameters():
    parameter.requires_grad = False

# Now unfreeze only the last five feature blocks.
for parameter in model.features[-5:].parameters():
    parameter.requires_grad = True

# Keep the complete classification head trainable.
for parameter in model.classifier.parameters():
    parameter.requires_grad = True

trainable_parameters = sum(
    parameter.numel()
    for parameter in model.parameters()
    if parameter.requires_grad
)

print("\nFine-tuning Configuration")
print("-------------------------")
print("Trainable feature blocks: Last 5")
print("Trainable parameters:", trainable_parameters)


# =========================================
# STEP 4: LOAD TRAINING AND VALIDATION DATA
# =========================================

train_dataset = RiceDiseaseDataset(
    CSV_PATH,
    "train",
    class_to_idx,
    train_transform
)

val_dataset = RiceDiseaseDataset(
    CSV_PATH,
    "validation",
    class_to_idx,
    eval_transform
)

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    num_workers=0,
    pin_memory=(device.type == "cuda")
)

val_loader = DataLoader(
    val_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=0,
    pin_memory=(device.type == "cuda")
)

print("\nTraining images:", len(train_dataset))
print("Validation images:", len(val_dataset))


# =========================================
# STEP 5: CALCULATE CLASS WEIGHTS
# =========================================

class_counts = Counter(
    record["label"]
    for record in train_dataset.records
)

weights = []

for disease in class_names:

    count = class_counts[disease]

    weight = len(train_dataset) / (
        len(class_names) * count
    )

    weights.append(weight)

class_weights = torch.tensor(
    weights,
    dtype=torch.float32
).to(device)

criterion = nn.CrossEntropyLoss(
    weight=class_weights
)


# =========================================
# STEP 6: DEFINE OPTIMIZER
# =========================================

# Feature layers get a very small learning rate.
# Classification head gets a slightly larger learning rate.

optimizer = AdamW(
    [
        {
            "params": model.features[-5:].parameters(),
            "lr": 0.00001
        },
        {
            "params": model.classifier.parameters(),
            "lr": 0.0001
        }
    ],
    weight_decay=0.0001
)


# =========================================
# STEP 7: START FINE-TUNING
# =========================================

best_val_f1 = -1.0

print("\nStarting Fine-Tuning...")

for epoch in range(EPOCHS):

    # -------------------------------
    # TRAINING
    # -------------------------------

    model.train()

    total_train_loss = 0.0

    train_predictions = []
    train_actuals = []

    for images, labels in tqdm(
        train_loader,
        desc=f"Epoch {epoch + 1}/{EPOCHS} Training"
    ):

        images = images.to(device)
        labels = labels.to(device)

        optimizer.zero_grad()

        outputs = model(images)

        loss = criterion(outputs, labels)

        loss.backward()

        optimizer.step()

        total_train_loss += loss.item() * images.size(0)

        predictions = torch.argmax(outputs, dim=1)

        train_predictions.extend(
            predictions.detach().cpu().tolist()
        )

        train_actuals.extend(
            labels.detach().cpu().tolist()
        )

    average_train_loss = (
        total_train_loss / len(train_dataset)
    )

    train_accuracy = accuracy_score(
        train_actuals,
        train_predictions
    )


    # -------------------------------
    # VALIDATION
    # -------------------------------

    model.eval()

    total_val_loss = 0.0

    val_predictions = []
    val_actuals = []

    with torch.no_grad():

        for images, labels in tqdm(
            val_loader,
            desc=f"Epoch {epoch + 1}/{EPOCHS} Validation"
        ):

            images = images.to(device)
            labels = labels.to(device)

            outputs = model(images)

            loss = criterion(outputs, labels)

            total_val_loss += (
                loss.item() * images.size(0)
            )

            predictions = torch.argmax(outputs, dim=1)

            val_predictions.extend(
                predictions.cpu().tolist()
            )

            val_actuals.extend(
                labels.cpu().tolist()
            )

    average_val_loss = (
        total_val_loss / len(val_dataset)
    )

    val_accuracy = accuracy_score(
        val_actuals,
        val_predictions
    )

    val_f1 = f1_score(
        val_actuals,
        val_predictions,
        average="macro",
        zero_division=0
    )


    # -------------------------------
    # DISPLAY RESULTS
    # -------------------------------

    print("\n" + "=" * 45)

    print(f"Fine-tuning Epoch {epoch + 1}/{EPOCHS}")

    print("Training Loss:", round(average_train_loss, 4))
    print("Training Accuracy:", round(train_accuracy, 4))

    print("Validation Loss:", round(average_val_loss, 4))
    print("Validation Accuracy:", round(val_accuracy, 4))
    print("Validation Macro F1:", round(val_f1, 4))


    # -------------------------------
    # SAVE BEST MODEL
    # -------------------------------

    if val_f1 > best_val_f1:

        best_val_f1 = val_f1

        torch.save(
            {
                "model_state_dict": model.state_dict(),
                "class_names": class_names,
                "class_to_idx": class_to_idx,
                "best_val_f1": best_val_f1
            },
            BEST_MODEL_PATH
        )

        print("\nBest fine-tuned model saved!")


print("\nFine-tuning completed!")

print("Best Validation Macro F1:", round(best_val_f1, 4))

print("Saved model:", BEST_MODEL_PATH)

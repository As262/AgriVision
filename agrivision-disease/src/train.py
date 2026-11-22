
from pathlib import Path
from collections import Counter

import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torch.optim import AdamW

from sklearn.metrics import accuracy_score, f1_score
from tqdm import tqdm

# Import our existing dataset preparation code
from rice_dataset import (
    PROJECT_ROOT,
    CSV_PATH,
    class_names,
    class_to_idx,
    train_transform,
    eval_transform,
    RiceDiseaseDataset
)

# Import the MobileNet model we created earlier
from model import model, device


# -----------------------------------------
# STEP 1: Create training and validation datasets
# -----------------------------------------

BATCH_SIZE = 16
EPOCHS = 10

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

# DataLoader sends images to the model in batches.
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

print("\nDataset Information")
print("-------------------------")
print("Training images:", len(train_dataset))
print("Validation images:", len(val_dataset))
print("Number of classes:", len(class_names))


# -----------------------------------------
# STEP 2: Calculate class weights
# -----------------------------------------

# Count how many training images belong to each disease.
class_counts = Counter(
    record["label"] for record in train_dataset.records
)

# Give more importance to classes with fewer images.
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

print("\nClass Weights")
for disease, weight in zip(class_names, weights):
    print(disease, ":", round(weight, 3))


# -----------------------------------------
# STEP 3: Define loss function and optimizer
# -----------------------------------------

# CrossEntropyLoss measures how wrong the predictions are.
# Class weights help reduce the effect of class imbalance.
criterion = nn.CrossEntropyLoss(weight=class_weights)

# Train only the parameters that are not frozen.
optimizer = AdamW(
    filter(lambda p: p.requires_grad, model.parameters()),
    lr=0.001,
    weight_decay=0.0001
)


# -----------------------------------------
# STEP 4: Prepare model saving location
# -----------------------------------------

MODEL_DIR = PROJECT_ROOT / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

BEST_MODEL_PATH = MODEL_DIR / "rice_disease_mobilenetv3.pth"

best_val_f1 = -1.0


# -----------------------------------------
# STEP 5: Start training
# -----------------------------------------

print("\nStarting Rice Disease Model Training...")

for epoch in range(EPOCHS):

    model.train()

    total_train_loss = 0.0
    train_predictions = []
    train_actuals = []

    # Train using batches of images.
    for images, labels in tqdm(
        train_loader,
        desc=f"Epoch {epoch + 1}/{EPOCHS} - Training"
    ):

        images = images.to(device)
        labels = labels.to(device)

        # Remove gradients from the previous batch.
        optimizer.zero_grad()

        # Pass images through MobileNet.
        outputs = model(images)

        # Calculate prediction error.
        loss = criterion(outputs, labels)

        # Calculate gradients.
        loss.backward()

        # Update trainable model parameters.
        optimizer.step()

        total_train_loss += loss.item() * images.size(0)

        predictions = torch.argmax(outputs, dim=1)

        train_predictions.extend(
            predictions.detach().cpu().tolist()
        )

        train_actuals.extend(
            labels.detach().cpu().tolist()
        )

    average_train_loss = total_train_loss / len(train_dataset)

    train_accuracy = accuracy_score(
        train_actuals,
        train_predictions
    )

    train_f1 = f1_score(
        train_actuals,
        train_predictions,
        average="macro",
        zero_division=0
    )


    # -----------------------------------------
    # STEP 6: Validate the model
    # -----------------------------------------

    model.eval()

    total_val_loss = 0.0
    val_predictions = []
    val_actuals = []

    # No gradients are required during validation.
    with torch.no_grad():

        for images, labels in tqdm(
            val_loader,
            desc=f"Epoch {epoch + 1}/{EPOCHS} - Validation"
        ):

            images = images.to(device)
            labels = labels.to(device)

            outputs = model(images)

            loss = criterion(outputs, labels)

            total_val_loss += loss.item() * images.size(0)

            predictions = torch.argmax(outputs, dim=1)

            val_predictions.extend(
                predictions.cpu().tolist()
            )

            val_actuals.extend(
                labels.cpu().tolist()
            )

    average_val_loss = total_val_loss / len(val_dataset)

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


    # -----------------------------------------
    # STEP 7: Display epoch results
    # -----------------------------------------

    print("\n" + "=" * 45)
    print(f"Epoch {epoch + 1}/{EPOCHS}")
    print("-" * 45)

    print("Training Loss:", round(average_train_loss, 4))
    print("Training Accuracy:", round(train_accuracy, 4))
    print("Training Macro F1:", round(train_f1, 4))

    print("Validation Loss:", round(average_val_loss, 4))
    print("Validation Accuracy:", round(val_accuracy, 4))
    print("Validation Macro F1:", round(val_f1, 4))


    # -----------------------------------------
    # STEP 8: Save the best model
    # -----------------------------------------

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

        print("\nBest model saved successfully!")

print("\nTraining completed!")
print("Best Validation Macro F1:", round(best_val_f1, 4))
print("Saved model location:", BEST_MODEL_PATH)

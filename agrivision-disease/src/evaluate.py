
from pathlib import Path

import torch
from torch.utils.data import DataLoader

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score
)

import matplotlib.pyplot as plt
import seaborn as sns

# Import our existing dataset and model
from rice_dataset import (
    PROJECT_ROOT,
    CSV_PATH,
    class_names,
    class_to_idx,
    eval_transform,
    RiceDiseaseDataset
)

from model import model, device


# -----------------------------------------
# STEP 1: Load the test dataset
# -----------------------------------------

test_dataset = RiceDiseaseDataset(
    CSV_PATH,
    "test",
    class_to_idx,
    eval_transform
)

test_loader = DataLoader(
    test_dataset,
    batch_size=16,
    shuffle=False,
    num_workers=0
)

print("Test images:", len(test_dataset))


# -----------------------------------------
# STEP 2: Load the saved trained model
# -----------------------------------------

MODEL_PATH = (
    PROJECT_ROOT
    / "models"
    / "rice_disease_mobilenetv3_finetuned.pth"
)

checkpoint = torch.load(
    MODEL_PATH,
    map_location=device,
    weights_only=False
)

model.load_state_dict(checkpoint["model_state_dict"])
model = model.to(device)

print("\nTrained model loaded successfully!")


# -----------------------------------------
# STEP 3: Make predictions
# -----------------------------------------

model.eval()

actual_labels = []
predicted_labels = []

with torch.no_grad():

    for images, labels in test_loader:

        images = images.to(device)

        # Get predictions from the model
        outputs = model(images)

        # Select the class with the highest score
        predictions = torch.argmax(outputs, dim=1)

        actual_labels.extend(labels.tolist())
        predicted_labels.extend(
            predictions.cpu().tolist()
        )


# -----------------------------------------
# STEP 4: Calculate performance
# -----------------------------------------

accuracy = accuracy_score(
    actual_labels,
    predicted_labels
)

macro_f1 = f1_score(
    actual_labels,
    predicted_labels,
    average="macro",
    zero_division=0
)

print("\n===================================")
print("FINAL TEST RESULTS")
print("===================================")

print("Test Accuracy:", round(accuracy * 100, 2), "%")
print("Macro F1 Score:", round(macro_f1, 4))


# -----------------------------------------
# STEP 5: Precision, Recall and F1 Score
# -----------------------------------------

print("\nCLASSIFICATION REPORT")
print("===================================")

report = classification_report(
    actual_labels,
    predicted_labels,
    labels=list(range(len(class_names))),
    target_names=class_names,
    zero_division=0
)

print(report)


# -----------------------------------------
# STEP 6: Create confusion matrix
# -----------------------------------------

cm = confusion_matrix(
    actual_labels,
    predicted_labels,
    labels=list(range(len(class_names)))
)

print("CONFUSION MATRIX")
print(cm)


# -----------------------------------------
# STEP 7: Visualize confusion matrix
# -----------------------------------------

plt.figure(figsize=(12, 9))

sns.heatmap(
    cm,
    annot=True,
    fmt="d",
    cmap="Blues",
    xticklabels=class_names,
    yticklabels=class_names
)

plt.title("Rice Disease Detection - Confusion Matrix")
plt.xlabel("Predicted Disease")
plt.ylabel("Actual Disease")

plt.xticks(rotation=45, ha="right")
plt.yticks(rotation=0)

plt.tight_layout()

# Save the confusion matrix image
OUTPUT_PATH = (
    PROJECT_ROOT
    / "models"
    / "rice_disease_confusion_matrix_finetuned.png"
)

plt.savefig(OUTPUT_PATH, dpi=300)

print("\nConfusion matrix saved at:")
print(OUTPUT_PATH)

plt.show()

print("\nModel evaluation completed!")

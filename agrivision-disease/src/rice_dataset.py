
from pathlib import Path
import csv

import torch
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from PIL import Image


# Find the main project folder
PROJECT_ROOT = Path(__file__).resolve().parent.parent

# CSV file containing image paths, labels and split names
CSV_PATH = PROJECT_ROOT / "data" / "rice" / "splits.csv"

# Number of images processed together
BATCH_SIZE = 16


# ---------------------------------------
# 1. IMAGE TRANSFORMATIONS
# ---------------------------------------

# Transformations used for training images
train_transform = transforms.Compose([
    transforms.Resize(232),
    transforms.RandomCrop(224),
    transforms.RandomHorizontalFlip(p=0.5),
    transforms.RandomRotation(10),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


# Transformations used for validation and testing
eval_transform = transforms.Compose([
    transforms.Resize(232),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


# ---------------------------------------
# 2. CREATE OUR CUSTOM DATASET
# ---------------------------------------

class RiceDiseaseDataset(Dataset):

    def __init__(self, csv_path, split, class_to_idx, transform=None):

        self.transform = transform
        self.class_to_idx = class_to_idx

        # Read the CSV file
        with open(csv_path, "r", encoding="utf-8") as file:
            all_records = list(csv.DictReader(file))

        # Keep only the requested split
        self.records = [
            record for record in all_records
            if record["split"] == split
        ]

        # Check that image paths exist
        for record in self.records:
            image_path = PROJECT_ROOT / record["image_path"]

            if not image_path.is_file():
                raise FileNotFoundError(
                    f"Image not found: {image_path}"
                )

    def __len__(self):

        # Return the total number of images in this split
        return len(self.records)

    def __getitem__(self, index):

        # Get information about one image
        record = self.records[index]

        # Find the image file
        image_path = PROJECT_ROOT / record["image_path"]

        # Open the image and convert it to RGB
        image = Image.open(image_path).convert("RGB")

        # Get its disease name
        disease_name = record["label"]

        # Convert disease name into a numerical label
        label = self.class_to_idx[disease_name]

        # Apply image transformations
        if self.transform:
            image = self.transform(image)

        return image, label


# ---------------------------------------
# 3. CREATE CLASS LABEL MAPPING
# ---------------------------------------

with open(CSV_PATH, "r", encoding="utf-8") as file:
    all_records = list(csv.DictReader(file))

# Get all unique disease names in alphabetical order
class_names = sorted(set(
    record["label"] for record in all_records
))

# Give each disease a unique number
class_to_idx = {
    class_name: index
    for index, class_name in enumerate(class_names)
}

print("\nDisease label mapping:")

for name, index in class_to_idx.items():
    print(name, "=", index)


# ---------------------------------------
# 4. CREATE TRAINING, VALIDATION AND TEST DATASETS
# ---------------------------------------

train_dataset = RiceDiseaseDataset(
    CSV_PATH,
    "train",
    class_to_idx,
    train_transform
)

validation_dataset = RiceDiseaseDataset(
    CSV_PATH,
    "validation",
    class_to_idx,
    eval_transform
)

test_dataset = RiceDiseaseDataset(
    CSV_PATH,
    "test",
    class_to_idx,
    eval_transform
)


# ---------------------------------------
# 5. CREATE DATALOADERS
# ---------------------------------------

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    num_workers=0,
    pin_memory=torch.cuda.is_available()
)

validation_loader = DataLoader(
    validation_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=0,
    pin_memory=torch.cuda.is_available()
)

test_loader = DataLoader(
    test_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=0,
    pin_memory=torch.cuda.is_available()
)


# ---------------------------------------
# 6. CHECK GPU AVAILABILITY
# ---------------------------------------

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

print("\nSelected device:", device)

if device.type == "cuda":
    print("GPU:", torch.cuda.get_device_name(0))


# ---------------------------------------
# 7. TEST ONE BATCH
# ---------------------------------------

images, labels = next(iter(train_loader))

print("\n========== DATASET SUMMARY ==========")

print("Training images:", len(train_dataset))
print("Validation images:", len(validation_dataset))
print("Testing images:", len(test_dataset))

print("\nNumber of disease classes:", len(class_names))

print("\nOne training batch:")
print("Images shape:", images.shape)
print("Labels shape:", labels.shape)

print("\nDataset loading completed successfully!")

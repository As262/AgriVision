
from pathlib import Path
from sklearn.model_selection import train_test_split
from collections import Counter
import csv

# Find the main project folder
PROJECT_ROOT = Path(__file__).resolve().parent.parent

# Location of our original rice images
DATASET_PATH = PROJECT_ROOT / "data" / "rice" / "original" / "Original Images"

# Where we will save the dataset information
CSV_PATH = PROJECT_ROOT / "data" / "rice" / "splits.csv"

# Fixed random state makes our split reproducible
RANDOM_STATE = 42

# Lists to store image information
dataset_records = []

# Process each disease class separately
for class_folder in sorted(DATASET_PATH.iterdir()):

    # Skip anything that is not a folder
    if not class_folder.is_dir():
        continue

    disease_class = class_folder.name

    # Find every JPG image belonging to this class
    images = sorted(class_folder.rglob("*.jpg"))

    print("\nProcessing:", disease_class)
    print("Total images:", len(images))

    # We need enough images to create all three groups
    if len(images) < 3:
        raise ValueError(
            f"Not enough images in class: {disease_class}"
        )

    # First split: 70% training and 30% remaining
    train_images, remaining_images = train_test_split(
        images,
        test_size=0.30,
        random_state=RANDOM_STATE
    )

    # Second split: divide the remaining 30% equally
    validation_images, test_images = train_test_split(
        remaining_images,
        test_size=0.50,
        random_state=RANDOM_STATE
    )

    # Store training image information
    for image in train_images:
        dataset_records.append({
            "image_path": image.relative_to(PROJECT_ROOT).as_posix(),
            "label": disease_class,
            "split": "train"
        })

    # Store validation image information
    for image in validation_images:
        dataset_records.append({
            "image_path": image.relative_to(PROJECT_ROOT).as_posix(),
            "label": disease_class,
            "split": "validation"
        })

    # Store testing image information
    for image in test_images:
        dataset_records.append({
            "image_path": image.relative_to(PROJECT_ROOT).as_posix(),
            "label": disease_class,
            "split": "test"
        })

    print("Training:", len(train_images))
    print("Validation:", len(validation_images))
    print("Testing:", len(test_images))


# Save all image information into a CSV file
with open(CSV_PATH, "w", newline="", encoding="utf-8") as file:

    writer = csv.DictWriter(
        file,
        fieldnames=["image_path", "label", "split"]
    )

    writer.writeheader()
    writer.writerows(dataset_records)


# Display final split counts
split_counts = Counter(
    record["split"] for record in dataset_records
)

print("\n========== FINAL DATASET SPLIT ==========")

print("Training images:", split_counts["train"])
print("Validation images:", split_counts["validation"])
print("Testing images:", split_counts["test"])
print("Total images:", len(dataset_records))

print("\nCSV saved at:", CSV_PATH)

print("\nDataset preparation completed!")

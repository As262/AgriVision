
from pathlib import Path
from PIL import Image
from collections import Counter

# Folder containing our original rice dataset
DATASET_PATH = Path("data/rice/original")

total_images = 0
corrupted_images = []
class_counts = Counter()
image_sizes = Counter()

# Find all JPG images inside the dataset folders
for image_path in DATASET_PATH.rglob("*.jpg"):

    # Get the disease name from the folder name
    disease_class = image_path.parent.name

    try:
        # Check whether the image file is valid
        with Image.open(image_path) as img:
            img.verify()

        # Read the image dimensions
        with Image.open(image_path) as img:
            image_sizes[img.size] += 1

        # Count valid images in each disease class
        class_counts[disease_class] += 1
        total_images += 1

    except Exception:
        corrupted_images.append(str(image_path))


# Display inspection results
print("\n========== DATASET INSPECTION ==========")

print("\nTotal valid images:", total_images)

print("\nImages in each disease class:")

for class_name, count in sorted(class_counts.items()):
    print(class_name, ":", count)

print("\nImage dimensions:")

for size, count in image_sizes.most_common(10):
    print(size, ":", count, "images")

print("\nTotal corrupted images:", len(corrupted_images))

if corrupted_images:
    print("\nCorrupted image paths:")
    for path in corrupted_images:
        print(path)

print("\n========== INSPECTION COMPLETED ==========")

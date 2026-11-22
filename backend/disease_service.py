
from pathlib import Path
from io import BytesIO
from functools import lru_cache
from threading import Lock

import torch
import torch.nn as nn
from torchvision.models import mobilenet_v3_large
from torchvision import transforms
from PIL import Image


# Find the backend folder
BASE = Path(__file__).resolve().parent

# Location of our trained rice disease model
MODEL_PATH = BASE / "models" / "rice_disease_mobilenetv3_finetuned.pth"

# Select GPU if available, otherwise use CPU
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Prevent simultaneous requests from loading or using the model unsafely
model_lock = Lock()


# Image preprocessing
# These values must match the preprocessing used during training
image_transform = transforms.Compose([
    transforms.Resize(232),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


@lru_cache(maxsize=1)
def load_disease_model():

    # Load our saved checkpoint
    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE,
        weights_only=False
    )

    # Get class names saved during training
    class_names = checkpoint["class_names"]

    # Create MobileNetV3-Large architecture
    model = mobilenet_v3_large(weights=None)

    # Replace the final layer with 8 disease classes
    input_features = model.classifier[-1].in_features
    model.classifier[-1] = nn.Linear(
        input_features,
        len(class_names)
    )

    # Load the trained parameters
    model.load_state_dict(checkpoint["model_state_dict"])

    # Move model to GPU or CPU
    model = model.to(DEVICE)

    # Set model to evaluation mode
    model.eval()

    return model, class_names


def check_disease_model():

    # Load the model once to check that it is ready
    with model_lock:
        load_disease_model()

    return True


def predict_disease(image_bytes):

    try:
        # Read image from uploaded bytes
        image = Image.open(BytesIO(image_bytes))

        # Accept only supported image formats
        if image.format not in ("JPEG", "PNG", "WEBP"):
            raise ValueError(
                "Only JPG, JPEG, PNG and WEBP images are supported."
            )

        # Convert image into RGB format
        image = image.convert("RGB")

        # Apply the same transformations used during training
        image_tensor = image_transform(image)

        # Add batch dimension
        # Shape changes from [3, 224, 224] to [1, 3, 224, 224]
        image_tensor = image_tensor.unsqueeze(0)

        # Move image to selected device
        image_tensor = image_tensor.to(DEVICE)

    except ValueError:
        raise

    except Exception:
        raise ValueError("Unable to read the uploaded image.")

    # Load model and perform prediction
    with model_lock:

        model, class_names = load_disease_model()

        with torch.inference_mode():

            outputs = model(image_tensor)

            # Convert model outputs into confidence scores
            probabilities = torch.softmax(outputs, dim=1)

            # Find the class with the highest score
            confidence, predicted_index = torch.max(
                probabilities,
                dim=1
            )

    # Convert prediction into readable values
    disease_name = class_names[predicted_index.item()]
    confidence_score = round(confidence.item() * 100, 2)

    return {
        "predicted_disease": disease_name,
        "confidence": confidence_score,
        "confidence_note": (
            "Model confidence score, not a calibrated probability "
            "or a guarantee of diagnosis."
        )
    }

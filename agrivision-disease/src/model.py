
import torch
import torch.nn as nn

from torchvision.models import (
    mobilenet_v3_large,
    MobileNet_V3_Large_Weights
)

# Step 1: Select GPU if available, otherwise use CPU
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

print("Selected device:", device)

# Step 2: Load MobileNetV3-Large with pretrained ImageNet weights
weights = MobileNet_V3_Large_Weights.DEFAULT

model = mobilenet_v3_large(weights=weights)

print("\nMobileNetV3-Large loaded successfully!")

# Step 3: Freeze the feature extraction layers
# We first train only the final classification layer.
for parameter in model.features.parameters():
    parameter.requires_grad = False

# Step 4: Find the number of input features in the final layer
input_features = model.classifier[-1].in_features

# Step 5: We have 8 rice disease classes
number_of_classes = 8

# Replace the original ImageNet classification layer
# with a new layer that predicts our 8 rice classes.
model.classifier[-1] = nn.Linear(
    input_features,
    number_of_classes
)

# Step 6: Move the model to GPU or CPU
model = model.to(device)

# Step 7: Display model information
total_parameters = sum(
    parameter.numel()
    for parameter in model.parameters()
)

trainable_parameters = sum(
    parameter.numel()
    for parameter in model.parameters()
    if parameter.requires_grad
)

print("\nModel Information")
print("-------------------------")
print("Architecture: MobileNetV3-Large")
print("Number of classes:", number_of_classes)
print("Total parameters:", total_parameters)
print("Trainable parameters:", trainable_parameters)

# Step 8: Test the model with two sample images
sample_images = torch.randn(2, 3, 224, 224).to(device)

model.eval()

with torch.no_grad():
    predictions = model(sample_images)

print("\nModel Testing")
print("-------------------------")
print("Input shape:", sample_images.shape)
print("Output shape:", predictions.shape)

print("\nModel is ready for rice disease training!")

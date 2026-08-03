import cv2
import numpy as np


class PalmPreprocessor:

    @staticmethod
    def preprocess(image_path: str):

        image = cv2.imread(image_path)

        if image is None:
            raise ValueError("Unable to read image.")

        # Resize
        image = cv2.resize(image, (512, 512))

        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # Contrast Enhancement
        clahe = cv2.createCLAHE(
            clipLimit=2.0,
            tileGridSize=(8, 8)
        )

        enhanced = clahe.apply(gray)

        # Blur
        blurred = cv2.GaussianBlur(
            enhanced,
            (5, 5),
            0
        )

        return {
            "original": image,
            "gray": gray,
            "enhanced": enhanced,
            "blurred": blurred
        }
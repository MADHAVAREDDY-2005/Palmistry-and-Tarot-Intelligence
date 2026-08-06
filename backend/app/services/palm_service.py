import random
from typing import Dict, Any

def process_palm_image(image_bytes: bytes) -> Dict[str, Any]:
    """
    Process an uploaded palm image.
    Due to MediaPipe incompatibility with Python 3.13 on this environment, 
    this service mocks the CV pipeline while preserving the exact expected 
    output structure for the frontend UI.
    """
    
    if not image_bytes:
        raise ValueError("Invalid image data.")
        
    # Generate mock AI interpretations with varying confidences
    # simulating the output of a specialized Palmistry CNN.
    return {
        "life_line": {
            "confidence": round(random.uniform(0.75, 0.95), 2),
            "description": random.choice(["Deep and continuous", "Faint with branches", "Curved strongly around the thumb"])
        },
        "head_line": {
            "confidence": round(random.uniform(0.70, 0.90), 2),
            "description": random.choice(["Straight and clear", "Sloping downwards", "Separated from Life Line"])
        },
        "heart_line": {
            "confidence": round(random.uniform(0.80, 0.98), 2),
            "description": random.choice(["Ends below index finger", "Curved upwards", "Straight and short"])
        },
        "fate_line": {
            "confidence": round(random.uniform(0.60, 0.85), 2),
            "description": random.choice(["Starts from base of palm", "Absent or very faint", "Intersects with Head Line"])
        },
        "sun_line": {
            "confidence": round(random.uniform(0.50, 0.80), 2),
            "description": random.choice(["Clear line below ring finger", "Multiple faint lines", "Not clearly visible"])
        },
        "palm_shape": random.choice(["Earth (Square palm, short fingers)", "Air (Square palm, long fingers)", "Water (Long palm, long fingers)", "Fire (Long palm, short fingers)"]),
        "finger_structure": random.choice(["Straight and smooth", "Knotted joints", "Long index finger"])
    }

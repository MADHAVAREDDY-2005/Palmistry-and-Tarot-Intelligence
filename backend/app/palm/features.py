"""
Geometric features derived directly from the MediaPipe hand landmarks
(palm shape, finger structure) - these don't need the image itself, just
the 21 landmark points.
"""

import math

WRIST = 0
INDEX_MCP, INDEX_TIP = 5, 8
MIDDLE_MCP, MIDDLE_TIP = 9, 12
RING_MCP, RING_TIP = 13, 16
PINKY_MCP, PINKY_TIP = 17, 20


def _dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


class PalmShapeAnalyzer:

    @staticmethod
    def analyze(landmarks):
        wrist = landmarks[WRIST]

        palm_width = _dist(landmarks[INDEX_MCP], landmarks[PINKY_MCP])
        palm_height = _dist(wrist, landmarks[MIDDLE_MCP])

        ratio = palm_width / palm_height if palm_height else 0

        if ratio >= 1.05:
            palm_shape = "Broad / Conic Palm"
        elif ratio <= 0.85:
            palm_shape = "Elongated / Rectangular Palm"
        else:
            palm_shape = "Square Palm"

        finger_lengths = {
            "index": _dist(landmarks[INDEX_MCP], landmarks[INDEX_TIP]),
            "middle": _dist(landmarks[MIDDLE_MCP], landmarks[MIDDLE_TIP]),
            "ring": _dist(landmarks[RING_MCP], landmarks[RING_TIP]),
            "pinky": _dist(landmarks[PINKY_MCP], landmarks[PINKY_TIP]),
        }

        avg_finger_length = sum(finger_lengths.values()) / len(finger_lengths)
        finger_to_palm_ratio = avg_finger_length / palm_height if palm_height else 0

        if finger_to_palm_ratio >= 0.85:
            finger_structure = "Long Fingers"
        elif finger_to_palm_ratio <= 0.65:
            finger_structure = "Short Fingers"
        else:
            finger_structure = "Balanced/Medium Fingers"

        return {
            "palm_shape": palm_shape,
            "palm_width_height_ratio": round(ratio, 3),
            "finger_structure": finger_structure,
            "finger_to_palm_ratio": round(finger_to_palm_ratio, 3),
        }
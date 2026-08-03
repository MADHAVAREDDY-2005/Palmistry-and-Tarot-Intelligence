"""
Feature schema for the personality-trait model.

The model consumes the SAME aggregate stats InsightsService already computes
from a user's saved readings (see insights/service.py _aggregate_palm /
_aggregate_tarot) - nothing new needs to be extracted from the palm/tarot
modules. This keeps the model decoupled from those files entirely.
"""

import numpy as np

PALM_SHAPES = ["Square Palm", "Broad / Conic Palm", "Elongated / Rectangular Palm", "Unknown"]
FINGER_STRUCTURES = ["Long Fingers", "Short Fingers", "Balanced/Medium Fingers", "Unknown"]
WEAKEST_LINES = ["life_line", "head_line", "heart_line", "fate_line", "sun_line", "Unknown"]
TAROT_SUITS = ["Wands", "Cups", "Swords", "Pentacles", "Unknown"]

TRAITS = [
    "openness",
    "discipline",
    "emotional_expressiveness",
    "ambition",
    "resilience",
    "sociability",
]

_PALM_SHAPE_INDEX = {v: i for i, v in enumerate(PALM_SHAPES)}
_FINGER_INDEX = {v: i for i, v in enumerate(FINGER_STRUCTURES)}
_WEAKEST_LINE_INDEX = {v: i for i, v in enumerate(WEAKEST_LINES)}
_SUIT_INDEX = {v: i for i, v in enumerate(TAROT_SUITS)}


def _one_hot(value, index_map, size):
    vec = np.zeros(size, dtype=np.float32)
    vec[index_map.get(value, index_map["Unknown"])] = 1.0
    return vec


def feature_names():
    names = []
    names += [f"palm_shape={v}" for v in PALM_SHAPES]
    names += [f"fingers={v}" for v in FINGER_STRUCTURES]
    names += [f"weakest_line={v}" for v in WEAKEST_LINES]
    names += [f"suit={v}" for v in TAROT_SUITS]
    names += [
        "palm_avg_confidence",
        "tarot_avg_confidence",
        "upright_ratio",
        "reversed_ratio",
        "has_palm_data",
        "has_tarot_data",
    ]
    return names


def encode(palm_stats: dict, tarot_stats: dict) -> np.ndarray:
    """
    Turn the aggregate dicts InsightsService builds (_aggregate_palm /
    _aggregate_tarot) into a fixed-length numeric feature vector.
    """
    palm_shape = palm_stats.get("dominant_shape") or "Unknown"
    fingers = palm_stats.get("dominant_fingers") or "Unknown"
    weakest_line = palm_stats.get("weakest_line") or "Unknown"
    suit = tarot_stats.get("dominant_suit") or "Unknown"

    palm_conf = palm_stats.get("avg_confidence")
    tarot_conf = tarot_stats.get("avg_confidence")
    upright = tarot_stats.get("upright_ratio")
    reversed_ratio = tarot_stats.get("reversed_ratio")

    has_palm = 1.0 if palm_stats.get("count") else 0.0
    has_tarot = 1.0 if tarot_stats.get("count") else 0.0

    numeric = np.array(
        [
            palm_conf if palm_conf is not None else 0.6,
            tarot_conf if tarot_conf is not None else 0.6,
            upright if upright is not None else 0.5,
            reversed_ratio if reversed_ratio is not None else 0.5,
            has_palm,
            has_tarot,
        ],
        dtype=np.float32,
    )

    return np.concatenate(
        [
            _one_hot(palm_shape, _PALM_SHAPE_INDEX, len(PALM_SHAPES)),
            _one_hot(fingers, _FINGER_INDEX, len(FINGER_STRUCTURES)),
            _one_hot(weakest_line, _WEAKEST_LINE_INDEX, len(WEAKEST_LINES)),
            _one_hot(suit, _SUIT_INDEX, len(TAROT_SUITS)),
            numeric,
        ]
    )
"""
Loads the trained personality-trait model and exposes a simple predict()
function for insights/service.py to call.
"""

import os

import joblib

from .features import encode

_MODEL_PATH = os.path.join(os.path.dirname(__file__), "model", "trait_model.joblib")

_bundle = None


def _load():
    global _bundle
    if _bundle is None:
        _bundle = joblib.load(_MODEL_PATH)
    return _bundle


def predict_traits(palm_stats: dict, tarot_stats: dict) -> dict:
    """
    Returns a dict like:
        {"openness": 0.71, "discipline": 0.55, "emotional_expressiveness": 0.62,
         "ambition": 0.48, "resilience": 0.60, "sociability": 0.53}
    Each value is 0-1, from the trained MLPRegressor - not a lookup table.
    """
    bundle = _load()
    x = encode(palm_stats, tarot_stats).reshape(1, -1)
    x_scaled = bundle["scaler"].transform(x)
    preds = bundle["model"].predict(x_scaled)[0]
    traits = bundle["traits"]
    return {trait: round(float(score), 3) for trait, score in zip(traits, preds)}
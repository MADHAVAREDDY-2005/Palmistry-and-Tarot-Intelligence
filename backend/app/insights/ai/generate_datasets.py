"""
Builds the training set for the personality-trait model.

There is no real ground-truth personality data for palm/tarot readings (no
such dataset exists anywhere, for anyone). So this generates synthetic
(features -> trait scores) examples by encoding the SAME domain knowledge
already used in insights/phrases.py as numeric scoring rules, then adding
Gaussian noise so the model has to generalize rather than memorize a lookup
table. The model trained on this is a real trained artifact - it interpolates
over feature combinations that were never explicitly enumerated as rules -
but the ground truth it learns from is still human-authored domain knowledge,
not observed behavior. Document that honestly if asked about it.
"""

import numpy as np

from .features import (
    FINGER_STRUCTURES,
    PALM_SHAPES,
    TAROT_SUITS,
    TRAITS,
    WEAKEST_LINES,
    encode,
)

RNG_SEED = 42

PALM_SHAPE_EFFECTS = {
    "Square Palm": {"discipline": 0.6, "resilience": 0.3, "openness": -0.2},
    "Broad / Conic Palm": {"sociability": 0.6, "openness": 0.3, "discipline": -0.1},
    "Elongated / Rectangular Palm": {"openness": 0.5, "discipline": 0.2, "sociability": -0.2},
    "Unknown": {},
}

FINGER_EFFECTS = {
    "Long Fingers": {"openness": 0.4, "discipline": 0.3},
    "Short Fingers": {"ambition": 0.4, "resilience": 0.2, "discipline": -0.1},
    "Balanced/Medium Fingers": {"sociability": 0.3, "resilience": 0.2},
    "Unknown": {},
}

WEAKEST_LINE_EFFECTS = {
    "life_line": {"resilience": -0.4},
    "head_line": {"discipline": -0.3},
    "heart_line": {"emotional_expressiveness": -0.5},
    "fate_line": {"ambition": -0.3},
    "sun_line": {"openness": -0.3},
    "Unknown": {},
}

SUIT_EFFECTS = {
    "Wands": {"ambition": 0.6, "resilience": 0.2, "discipline": -0.1},
    "Cups": {"emotional_expressiveness": 0.6, "sociability": 0.3},
    "Swords": {"discipline": 0.5, "openness": 0.2, "emotional_expressiveness": -0.2},
    "Pentacles": {"discipline": 0.4, "resilience": 0.3, "openness": -0.1},
    "Unknown": {},
}

BASE = 0.5
NOISE_STD = 0.08


def _apply(effects: dict, scores: dict):
    for trait, delta in effects.items():
        scores[trait] += delta


def _label_for(palm_shape, fingers, weakest_line, suit, upright_ratio, reversed_ratio,
                palm_conf, tarot_conf, has_palm, has_tarot, rng):
    scores = {t: BASE for t in TRAITS}

    if has_palm:
        _apply(PALM_SHAPE_EFFECTS[palm_shape], scores)
        _apply(FINGER_EFFECTS[fingers], scores)
        _apply(WEAKEST_LINE_EFFECTS[weakest_line], scores)
        pull = (palm_conf - 0.5) * 0.3
        for t in scores:
            scores[t] += pull if scores[t] >= BASE else -pull

    if has_tarot:
        _apply(SUIT_EFFECTS[suit], scores)
        scores["resilience"] += (upright_ratio - 0.5) * 0.5
        scores["emotional_expressiveness"] += (reversed_ratio - 0.5) * 0.3
        scores["ambition"] += (tarot_conf - 0.5) * 0.2

    for t in scores:
        scores[t] += rng.normal(0, NOISE_STD)
        scores[t] = float(np.clip(scores[t], 0.03, 0.97))

    return scores


def generate(n_samples: int = 6000, seed: int = RNG_SEED):
    rng = np.random.default_rng(seed)

    X = []
    Y = []

    for _ in range(n_samples):
        has_palm = rng.random() < 0.85
        has_tarot = rng.random() < 0.85
        if not has_palm and not has_tarot:
            has_palm = True

        palm_shape = rng.choice(PALM_SHAPES[:-1]) if has_palm else "Unknown"
        fingers = rng.choice(FINGER_STRUCTURES[:-1]) if has_palm else "Unknown"
        weakest_line = rng.choice(WEAKEST_LINES[:-1]) if has_palm else "Unknown"
        palm_conf = float(np.clip(rng.normal(0.75, 0.12), 0.35, 0.97)) if has_palm else 0.6

        suit = rng.choice(TAROT_SUITS[:-1]) if has_tarot else "Unknown"
        upright_ratio = float(np.clip(rng.normal(0.55, 0.2), 0.0, 1.0)) if has_tarot else 0.5
        reversed_ratio = 1.0 - upright_ratio if has_tarot else 0.5
        tarot_conf = float(np.clip(rng.normal(0.75, 0.12), 0.35, 0.97)) if has_tarot else 0.6

        palm_stats = {
            "dominant_shape": palm_shape if has_palm else None,
            "dominant_fingers": fingers if has_palm else None,
            "weakest_line": weakest_line if has_palm else None,
            "avg_confidence": palm_conf if has_palm else None,
            "count": 1 if has_palm else 0,
        }
        tarot_stats = {
            "dominant_suit": suit if has_tarot else None,
            "avg_confidence": tarot_conf if has_tarot else None,
            "upright_ratio": upright_ratio if has_tarot else None,
            "reversed_ratio": reversed_ratio if has_tarot else None,
            "count": 1 if has_tarot else 0,
        }

        x = encode(palm_stats, tarot_stats)
        scores = _label_for(
            palm_shape, fingers, weakest_line, suit, upright_ratio, reversed_ratio,
            palm_conf, tarot_conf, has_palm, has_tarot, rng,
        )
        y = [scores[t] for t in TRAITS]

        X.append(x)
        Y.append(y)

    return np.stack(X), np.array(Y, dtype=np.float32)


if __name__ == "__main__":
    X, Y = generate(200)
    print("X shape:", X.shape, "Y shape:", Y.shape)
    print("Sample row:", X[0])
    print("Sample label:", dict(zip(TRAITS, Y[0])))
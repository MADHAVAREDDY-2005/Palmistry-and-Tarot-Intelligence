"""
Basic tests for the Spiritual Guidance Scoring Engine.
Run with: pytest app/tests/test_scoring.py
"""

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))

from app.scoring.service import ScoringService


class FakeUser:
    """Minimal stand-in for the SQLAlchemy User model."""
    def __init__(self, **kwargs):
        defaults = dict(
            gender=None, date_of_birth=None, birth_time=None,
            birth_place=None, dominant_hand=None, life_focus=None,
            reading_style=None,
        )
        defaults.update(kwargs)
        for k, v in defaults.items():
            setattr(self, k, v)


def make_series(confidences, start_days_ago=10):
    """Builds a fake (timestamp, confidence) series like the real aggregators produce."""
    from datetime import datetime, timedelta
    now = datetime.now()
    return [(now - timedelta(days=start_days_ago - i), c) for i, c in enumerate(confidences)]


svc = ScoringService()


def test_full_profile_full_history_gives_high_score():
    """A complete profile with consistent, high-confidence readings should score high."""
    user = FakeUser(
        gender="F", date_of_birth="1998-01-01", birth_time="10:00",
        birth_place="Chennai", dominant_hand="Right",
        life_focus="Career", reading_style="Direct",
    )
    palm_stats = {
        "avg_confidence": 0.85,
        "confidence_series": make_series([0.83, 0.84, 0.85, 0.86, 0.85]),
        "shape_agreement": 0.9,
        "finger_agreement": 0.9,
        "dominant_shape": "Square Palm",
        "weakest_line": "heart_line",
    }
    tarot_stats = {
        "avg_confidence": 0.8,
        "confidence_series": make_series([0.78, 0.79, 0.80, 0.81]),
        "suit_agreement": 0.8,
        "dominant_suit": "Pentacles",
        "favorite_spread": "Celtic Cross Spread",
        "most_drawn_card": "The Star",
    }
    personality = {"growth_areas": ["being more expressive with people close to you"]}

    result = svc.compute(user, palm_stats, tarot_stats, personality, total_readings=9)

    assert result["overall_insight_score"] >= 75
    assert result["breakdown"]["palm_analysis_confidence"]["value"] == 85
    assert result["breakdown"]["tarot_interpretation_relevance"]["value"] == 80


def test_missing_tarot_data_still_produces_a_score():
    """A user who's only done palm readings shouldn't be penalized for missing tarot data -
    the weight should renormalize instead of treating the missing component as 0."""
    user = FakeUser(dominant_hand="Right")
    palm_stats = {
        "avg_confidence": 0.9,
        "confidence_series": make_series([0.88, 0.90, 0.91]),
        "shape_agreement": 1.0,
        "finger_agreement": None,
        "dominant_shape": "Round Palm",
        "weakest_line": None,
    }
    tarot_stats = {
        "avg_confidence": None,
        "confidence_series": [],
        "suit_agreement": None,
        "dominant_suit": None,
        "favorite_spread": None,
        "most_drawn_card": None,
    }
    personality = {"growth_areas": ["keep reading to refine this"]}

    result = svc.compute(user, palm_stats, tarot_stats, personality, total_readings=1)

    # tarot component must be reported as missing, not silently scored as 0
    assert result["breakdown"]["tarot_interpretation_relevance"]["value"] is None
    # overall score should still be computable and reasonably high, since palm confidence is high
    assert result["overall_insight_score"] is not None
    assert result["overall_insight_score"] >= 60


def test_no_reading_data_falls_back_to_context_and_consistency_only():
    """When palm/tarot confidence and personality-alignment data are entirely
    unavailable, the engine should NOT crash or return None - it should compute
    a score from whichever components are always available (user context and
    the reading-consistency default), renormalized across just those weights."""
    user = FakeUser()  # empty profile -> 0/7 context fields filled
    palm_stats = {
        "avg_confidence": None, "confidence_series": [],
        "shape_agreement": None, "finger_agreement": None,
        "dominant_shape": None, "weakest_line": None,
    }
    tarot_stats = {
        "avg_confidence": None, "confidence_series": [],
        "suit_agreement": None, "dominant_suit": None,
        "favorite_spread": None, "most_drawn_card": None,
    }
    personality = {"growth_areas": []}

    result = svc.compute(user, palm_stats, tarot_stats, personality, total_readings=0)

    # palm/tarot/personality-alignment truly have no data -> None
    assert result["breakdown"]["palm_analysis_confidence"]["value"] is None
    assert result["breakdown"]["tarot_interpretation_relevance"]["value"] is None
    assert result["breakdown"]["personality_alignment"]["value"] is None

    # context (empty profile) and consistency (default) are still computed
    assert result["breakdown"]["user_context_relevance"]["value"] == 0
    assert result["breakdown"]["reading_consistency"]["value"] == 70

    # overall score = weighted average of just those two, renormalized:
    # (0.15*0 + 0.10*70) / (0.15+0.10) = 28
    assert result["overall_insight_score"] == 28


def test_sparse_profile_lowers_context_score():
    """User context relevance should reflect how filled-in the profile is."""
    user = FakeUser(dominant_hand="Right")  # only 1 of 7 fields filled
    palm_stats = {"avg_confidence": 0.7, "confidence_series": [], "shape_agreement": None,
                  "finger_agreement": None, "dominant_shape": None, "weakest_line": None}
    tarot_stats = {"avg_confidence": None, "confidence_series": [], "suit_agreement": None,
                   "dominant_suit": None, "favorite_spread": None, "most_drawn_card": None}
    personality = {"growth_areas": []}

    result = svc.compute(user, palm_stats, tarot_stats, personality, total_readings=1)

    context_score = result["breakdown"]["user_context_relevance"]["value"]
    assert context_score == round((1 / 7) * 100)


def test_self_development_caps_engagement_bonus():
    """Self-development score shouldn't exceed 100 even with a very high reading count."""
    user = FakeUser()
    palm_stats = {"avg_confidence": 0.6, "confidence_series": [], "shape_agreement": None,
                  "finger_agreement": None, "dominant_shape": None, "weakest_line": None}
    tarot_stats = {"avg_confidence": None, "confidence_series": [], "suit_agreement": None,
                   "dominant_suit": None, "favorite_spread": None, "most_drawn_card": None}
    personality = {"growth_areas": ["a genuine, specific growth area"]}

    result = svc.compute(user, palm_stats, tarot_stats, personality, total_readings=100)

    assert result["self_development_score"] == 100
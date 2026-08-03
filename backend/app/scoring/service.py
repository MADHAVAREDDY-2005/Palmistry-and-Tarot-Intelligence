"""
Spiritual Guidance Scoring Engine (Milestone 3, spec section 8).

Computes the five scores called out in the spec:
  - Personality alignment scoring
  - Reading confidence scoring
  - Guidance relevance scoring
  - Self-development scoring
  - Overall insight score (weighted model)

Weighted Scoring Model (Overall Insight Score):
  Palm Analysis Confidence      30%
  Tarot Interpretation Relevance 25%
  Personality Alignment         20%
  User Context Relevance        15%
  Reading Consistency           10%

If a user hasn't done one of palm/tarot readings yet, that weight is dropped
and the remaining weights are renormalized so the score is still meaningful
with a partial reading history.

All scores are rule-based (0-100) computed from data already stored in
PalmReading, TarotReading, and User - no external AI call needed here.
"""

import statistics

CONTEXT_FIELDS = [
    "gender",
    "date_of_birth",
    "birth_time",
    "birth_place",
    "dominant_hand",
    "life_focus",
    "reading_style",
]

WEIGHTS = {
    "palm_confidence": 0.30,
    "tarot_relevance": 0.25,
    "personality_alignment": 0.20,
    "user_context_relevance": 0.15,
    "reading_consistency": 0.10,
}


class ScoringService:

    def compute(self, user, palm_stats, tarot_stats, personality, total_readings):
        palm_confidence = self._pct(palm_stats.get("avg_confidence"))
        tarot_relevance = self._pct(tarot_stats.get("avg_confidence"))
        personality_alignment = self._personality_alignment(palm_stats, tarot_stats)
        user_context_relevance = self._user_context_relevance(user)
        reading_consistency = self._reading_consistency(palm_stats, tarot_stats)

        components = {
            "palm_confidence": palm_confidence,
            "tarot_relevance": tarot_relevance,
            "personality_alignment": personality_alignment,
            "user_context_relevance": user_context_relevance,
            "reading_consistency": reading_consistency,
        }

        overall = self._weighted_overall(components)

        reading_confidence_score = self._reading_confidence_score(palm_stats, tarot_stats)
        guidance_relevance_score = self._guidance_relevance(palm_stats, tarot_stats)
        self_development_score = self._self_development(personality, total_readings)

        return {
            "overall_insight_score": overall,
            "personality_alignment_score": personality_alignment,
            "reading_confidence_score": reading_confidence_score,
            "guidance_relevance_score": guidance_relevance_score,
            "self_development_score": self_development_score,
            "breakdown": {
                "palm_analysis_confidence": {"value": palm_confidence, "weight": 30},
                "tarot_interpretation_relevance": {"value": tarot_relevance, "weight": 25},
                "personality_alignment": {"value": personality_alignment, "weight": 20},
                "user_context_relevance": {"value": user_context_relevance, "weight": 15},
                "reading_consistency": {"value": reading_consistency, "weight": 10},
            },
        }

    # --- helpers ---

    @staticmethod
    def _pct(value):
        if value is None:
            return None
        return round(max(0.0, min(1.0, value)) * 100)

    def _personality_alignment(self, palm_stats, tarot_stats):
        ratios = [
            r
            for r in (
                palm_stats.get("shape_agreement"),
                palm_stats.get("finger_agreement"),
                tarot_stats.get("suit_agreement"),
            )
            if r is not None
        ]
        if not ratios:
            return None
        return round((sum(ratios) / len(ratios)) * 100)

    def _user_context_relevance(self, user):
        filled = sum(1 for f in CONTEXT_FIELDS if getattr(user, f, None))
        return round((filled / len(CONTEXT_FIELDS)) * 100)

    def _reading_consistency(self, palm_stats, tarot_stats):
        values = [c for _, c in palm_stats.get("confidence_series", [])]
        values += [c for _, c in tarot_stats.get("confidence_series", [])]
        if len(values) < 2:
            return 70  # neutral default - not enough history to judge consistency yet
        stdev = statistics.pstdev(values)
        return round(max(0, min(100, 100 - stdev * 250)))

    def _weighted_overall(self, components):
        available = {k: v for k, v in components.items() if v is not None}
        if not available:
            return None
        weight_sum = sum(WEIGHTS[k] for k in available)
        score = sum(WEIGHTS[k] * available[k] for k in available) / weight_sum
        return round(score)

    def _reading_confidence_score(self, palm_stats, tarot_stats):
        confidences = [
            v
            for v in (palm_stats.get("avg_confidence"), tarot_stats.get("avg_confidence"))
            if v is not None
        ]
        if not confidences:
            return None
        return round((sum(confidences) / len(confidences)) * 100)

    def _guidance_relevance(self, palm_stats, tarot_stats):
        signals = [
            palm_stats.get("dominant_shape"),
            palm_stats.get("weakest_line"),
            tarot_stats.get("dominant_suit"),
            tarot_stats.get("favorite_spread"),
            tarot_stats.get("most_drawn_card"),
        ]
        hits = sum(1 for s in signals if s)
        return round((hits / len(signals)) * 100)

    def _self_development(self, personality, total_readings):
        has_real_growth_area = bool(
            personality.get("growth_areas")
            and "keep reading to refine this" not in personality["growth_areas"][0]
        )
        engagement_score = min(25, total_readings * 5)
        return round(50 + (25 if has_real_growth_area else 0) + engagement_score)
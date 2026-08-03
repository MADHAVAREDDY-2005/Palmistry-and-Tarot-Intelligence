import json
from collections import Counter
from datetime import datetime

from sqlalchemy.orm import Session

from ..models import PalmReading, TarotReading, User
from .phrases import (
    FINGER_STRUCTURE_STRENGTHS,
    LINE_GROWTH_HINTS,
    PALM_SHAPE_STRENGTHS,
    RECOMMENDATION_TEMPLATES,
    SUIT_GROWTH_AREAS,
    SUIT_THEMES,
)
from .ai.model_infer import predict_traits
from ..scoring.service import ScoringService

MIN_READINGS_FOR_INSIGHTS = 1


class InsightsService:

    def __init__(self):
        self.scoring = ScoringService()

    def get_dashboard(self, db: Session, email: str):
        user = db.query(User).filter(User.email == email).first()
        if not user:
            return {"success": False, "message": "User not found."}

        palm_readings = (
            db.query(PalmReading)
            .filter(PalmReading.user_id == user.id)
            .order_by(PalmReading.created_at.asc())
            .all()
        )
        tarot_readings = (
            db.query(TarotReading)
            .filter(TarotReading.user_id == user.id)
            .order_by(TarotReading.created_at.asc())
            .all()
        )

        total_readings = len(palm_readings) + len(tarot_readings)

        if total_readings == 0:
            return {
                "success": True,
                "has_data": False,
                "message": "Complete a palm or tarot reading to unlock your personalized insights.",
            }

        palm_stats = self._aggregate_palm(palm_readings)
        tarot_stats = self._aggregate_tarot(tarot_readings)

        personality = self._build_personality_profile(palm_stats, tarot_stats)
        personality["traits"] = predict_traits(palm_stats, tarot_stats)
        trends = self._build_life_trends(palm_readings, tarot_readings, palm_stats, tarot_stats)
        recommendations = self._build_recommendations(palm_stats, tarot_stats, personality)
        scoring = self.scoring.compute(user, palm_stats, tarot_stats, personality, total_readings)

        return {
            "success": True,
            "has_data": True,
            "total_readings": total_readings,
            "personality": personality,
            "trends": trends,
            "recommendations": recommendations,
            "scoring": scoring,
        }

    # --- Aggregation ---

    def _aggregate_palm(self, palm_readings):
        shapes = Counter()
        fingers = Counter()
        line_presence = Counter()
        line_total = Counter()
        confidences = []

        for r in palm_readings:
            if r.palm_shape:
                shapes[r.palm_shape] += 1
            if r.finger_structure:
                fingers[r.finger_structure] += 1
            if r.confidence is not None:
                confidences.append((r.created_at, r.confidence))

            if r.features:
                try:
                    parsed = json.loads(r.features)
                    lines = parsed.get("lines", {})
                    for name, feat in lines.items():
                        line_total[name] += 1
                        if feat.get("present"):
                            line_presence[name] += 1
                except (json.JSONDecodeError, AttributeError):
                    pass

        weakest_line = None
        if line_total:
            rates = {
                name: line_presence[name] / line_total[name]
                for name in line_total
                if line_total[name] > 0
            }
            if rates:
                weakest_line = min(rates, key=rates.get)

        return {
            "count": len(palm_readings),
            "dominant_shape": shapes.most_common(1)[0][0] if shapes else None,
            "dominant_fingers": fingers.most_common(1)[0][0] if fingers else None,
            "weakest_line": weakest_line,
            "confidence_series": confidences,
            "avg_confidence": sum(c for _, c in confidences) / len(confidences) if confidences else None,
            "shape_agreement": (shapes.most_common(1)[0][1] / len(palm_readings)) if shapes else None,
            "finger_agreement": (fingers.most_common(1)[0][1] / len(palm_readings)) if fingers else None,
        }

    def _aggregate_tarot(self, tarot_readings):
        suits = Counter()
        card_names = Counter()
        upright_count = 0
        reversed_count = 0
        confidences = []
        spreads = Counter()

        for r in tarot_readings:
            if r.confidence is not None:
                confidences.append((r.created_at, r.confidence))
            if r.spread_name:
                spreads[r.spread_name] += 1

            if r.cards:
                try:
                    cards = json.loads(r.cards)
                    for c in cards:
                        card_names[c.get("card_name")] += 1
                        if c.get("suit"):
                            suits[c["suit"]] += 1
                        if c.get("reversed"):
                            reversed_count += 1
                        else:
                            upright_count += 1
                except (json.JSONDecodeError, AttributeError):
                    pass

        total_cards = upright_count + reversed_count

        return {
            "count": len(tarot_readings),
            "dominant_suit": suits.most_common(1)[0][0] if suits else None,
            "most_drawn_card": card_names.most_common(1)[0][0] if card_names else None,
            "upright_ratio": upright_count / total_cards if total_cards else None,
            "reversed_ratio": reversed_count / total_cards if total_cards else None,
            "favorite_spread": spreads.most_common(1)[0][0] if spreads else None,
            "confidence_series": confidences,
            "avg_confidence": sum(c for _, c in confidences) / len(confidences) if confidences else None,
            "suit_agreement": (suits.most_common(1)[0][1] / total_cards) if suits and total_cards else None,
        }

    # --- Personality Intelligence ---

    def _build_personality_profile(self, palm_stats, tarot_stats):
        strengths = []
        growth_areas = []

        if palm_stats["dominant_shape"] in PALM_SHAPE_STRENGTHS:
            strengths.append(PALM_SHAPE_STRENGTHS[palm_stats["dominant_shape"]])
        if palm_stats["dominant_fingers"] in FINGER_STRUCTURE_STRENGTHS:
            strengths.append(FINGER_STRUCTURE_STRENGTHS[palm_stats["dominant_fingers"]])
        if tarot_stats["dominant_suit"] in SUIT_THEMES:
            strengths.append(SUIT_THEMES[tarot_stats["dominant_suit"]])

        if palm_stats["weakest_line"] in LINE_GROWTH_HINTS:
            growth_areas.append(LINE_GROWTH_HINTS[palm_stats["weakest_line"]])
        if tarot_stats["dominant_suit"] in SUIT_GROWTH_AREAS:
            growth_areas.append(SUIT_GROWTH_AREAS[tarot_stats["dominant_suit"]])
        if tarot_stats["reversed_ratio"] is not None and tarot_stats["reversed_ratio"] > 0.4:
            growth_areas.append("working through a few things internally before they're ready to act on")

        if not strengths:
            strengths.append("a balanced, still-emerging profile - a few more readings will sharpen this picture")
        if not growth_areas:
            growth_areas.append("nothing stands out strongly yet - keep reading to refine this")

        summary_parts = []
        if tarot_stats["dominant_suit"]:
            summary_parts.append(
                f"Your readings lean toward {SUIT_THEMES.get(tarot_stats['dominant_suit'], 'a distinctive personal style')}."
            )
        if palm_stats["dominant_shape"]:
            summary_parts.append(
                f"Your palm shape ({palm_stats['dominant_shape']}) reinforces this pattern."
            )
        if not summary_parts:
            summary_parts.append("Complete a few more readings to build out a fuller personality picture.")

        return {
            "summary": " ".join(summary_parts),
            "strengths": strengths,
            "growth_areas": growth_areas,
        }

    # --- Life Trend Analysis ---

    def _build_life_trends(self, palm_readings, tarot_readings, palm_stats, tarot_stats):
        activity_by_month = Counter()
        for r in palm_readings:
            if r.created_at:
                activity_by_month[(r.created_at.strftime("%Y-%m"), "palm")] += 1
        for r in tarot_readings:
            if r.created_at:
                activity_by_month[(r.created_at.strftime("%Y-%m"), "tarot")] += 1

        months = sorted({m for (m, _t) in activity_by_month.keys()})
        activity_chart = {
            "labels": months,
            "palm": [activity_by_month.get((m, "palm"), 0) for m in months],
            "tarot": [activity_by_month.get((m, "tarot"), 0) for m in months],
        }

        all_confidence = sorted(
            palm_stats["confidence_series"] + tarot_stats["confidence_series"],
            key=lambda pair: pair[0] or datetime.min,
        )
        confidence_chart = {
            "labels": [c[0].strftime("%b %d") if c[0] else "" for c in all_confidence],
            "values": [round(c[1], 2) for c in all_confidence],
        }

        trend_direction = "steady"
        if len(all_confidence) >= 4:
            first_half = all_confidence[: len(all_confidence) // 2]
            second_half = all_confidence[len(all_confidence) // 2:]
            avg_first = sum(c[1] for c in first_half) / len(first_half)
            avg_second = sum(c[1] for c in second_half) / len(second_half)
            if avg_second > avg_first + 0.05:
                trend_direction = "improving"
            elif avg_second < avg_first - 0.05:
                trend_direction = "dipping"

        trend_narratives = {
            "improving": "Your recent readings show clearer, more confidently-detected patterns than earlier ones - a sign you may be entering a phase with more clarity.",
            "dipping": "Your most recent readings show a bit more ambiguity than earlier ones - not a bad sign, just possibly a more reflective or transitional period.",
            "steady": "Your readings have stayed fairly consistent over time, suggesting a stable current phase.",
        }

        opportunity_note = "keep an eye out for opportunities in areas your readings keep circling back to"
        if tarot_stats["upright_ratio"] is not None and tarot_stats["upright_ratio"] > 0.7:
            opportunity_note = "with mostly upright cards appearing, this looks like a genuinely favorable window for taking action"

        challenge_note = "no strong recurring challenge stands out yet"
        if tarot_stats["reversed_ratio"] is not None and tarot_stats["reversed_ratio"] > 0.4:
            challenge_note = "a notable share of reversed cards suggests something is still being processed internally before it resolves"
        elif palm_stats["weakest_line"]:
            challenge_note = f"your {palm_stats['weakest_line'].replace('_', ' ')} being the faintest line suggests that's an area worth extra attention"

        return {
            "activity_chart": activity_chart,
            "confidence_chart": confidence_chart,
            "trend_direction": trend_direction,
            "trend_narrative": trend_narratives[trend_direction],
            "opportunity_note": opportunity_note,
            "challenge_note": challenge_note,
        }

    # --- Recommendation Engine ---

    def _build_recommendations(self, palm_stats, tarot_stats, personality):
        has_real_growth_area = personality["growth_areas"] and "keep reading to refine this" not in personality["growth_areas"][0]
        growth_area = personality["growth_areas"][0] if has_real_growth_area else "steady, consistent self-reflection"

        relationship_note = "taking things at a pace that feels emotionally honest"
        if tarot_stats["dominant_suit"] == "Cups":
            relationship_note = "trusting your intuition a bit more openly with people close to you"
        elif palm_stats["weakest_line"] == "heart_line":
            relationship_note = "being a little more expressive about how you feel, even when it's uncomfortable"

        career_note = "staying open to more than one path rather than committing too early"
        if tarot_stats["dominant_suit"] in ("Wands", "Pentacles"):
            career_note = "pursuing the practical, action-oriented direction your readings keep pointing toward"
        elif palm_stats["dominant_shape"] == "Square Palm":
            career_note = "roles that reward steady, methodical follow-through"

        goal_note = "revisiting your goals every few weeks rather than setting them once and forgetting them"
        if tarot_stats["favorite_spread"]:
            goal_note = f"the kind of reflection your {tarot_stats['favorite_spread']} readings tend to bring up"

        spiritual_note = "simple, regular reflection - even five minutes a day"
        if tarot_stats["most_drawn_card"]:
            spiritual_note = f"revisiting what {tarot_stats['most_drawn_card']} has meant across your recent readings"

        traits = personality.get("traits", {})

        def pick(category, trait_key=None, **kwargs):
            templates = RECOMMENDATION_TEMPLATES[category]
            use_second = trait_key and traits.get(trait_key, 0.5) >= 0.6 and len(templates) > 1
            template = templates[1] if use_second else templates[0]
            return template.format(**kwargs)

        return {
            "personal_growth": pick("personal_growth", trait_key="openness", growth_area=growth_area),
            "relationships": pick("relationships", trait_key="emotional_expressiveness", relationship_note=relationship_note),
            "career": pick("career", trait_key="ambition", career_note=career_note),
            "goal_alignment": pick("goal_alignment", trait_key="discipline", goal_note=goal_note),
            "spiritual_development": pick("spiritual_development", trait_key="resilience", spiritual_note=spiritual_note),
        }
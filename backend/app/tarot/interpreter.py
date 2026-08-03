"""
Template-based tarot reading synthesis.

No external LLM/API call - the reading is composed deterministically from
the drawn cards' own data (see cards.py) plus the spread's position
meanings (see spreads.py). This mirrors the palm module's rule-based
interpreter.
"""

INSIGHT_CATEGORIES = {
    "personality": ["confidence", "courage", "self-doubt", "mastery", "curiosity", "willpower", "authority"],
    "relationships": ["connection", "partnership", "emotions", "relationships", "harmony", "intuition", "cups"],
    "career": ["action", "ambition", "career momentum", "leadership", "achievement", "wands", "pentacles"],
    "finance": ["material security", "resources", "abundance", "work", "pentacles"],
    "health_and_wellness": ["vitality", "healing", "balance", "patience", "rest", "strength"],
    "personal_growth": ["transformation", "growth", "reflection", "renewal", "introspection"],
    "life_opportunities": ["new beginnings", "opportunity", "potential", "change", "turning point"],
}

CATEGORY_LABELS = {
    "personality": "Personality",
    "relationships": "Relationships",
    "career": "Career",
    "finance": "Finance",
    "health_and_wellness": "Health & Wellness",
    "personal_growth": "Personal Growth",
    "life_opportunities": "Life Opportunities",
}


class TarotInterpreter:

    def interpret(self, drawn_cards: list, positions: list, spread_name: str, user_context: dict | None = None):
        """
        drawn_cards: list of card dicts (from TarotDeck.shuffle_and_draw), in
                     the same order as `positions`.
        positions: list of {"key": ..., "label": ...} from spreads.py
        """
        per_position = []
        for card, position in zip(drawn_cards, positions):
            meaning = card["reversed"] and card["reversed_text"] or card["upright_text"]
            per_position.append({
                "position_key": position["key"],
                "position_label": position["label"],
                "card_name": card["name"],
                "arcana": card["arcana"],
                "suit": card.get("suit"),
                "reversed": card["reversed"],
                "meaning": meaning,
            })

        insights = self._build_insights(drawn_cards)
        summary = self._build_summary(drawn_cards, positions, spread_name, user_context)
        confidence = self._estimate_confidence(drawn_cards)

        return {
            "per_position": per_position,
            "insights": insights,
            "overall_summary": summary,
            "confidence": confidence,
        }

    def _build_summary(self, drawn_cards, positions, spread_name, user_context):
        first_card = drawn_cards[0]
        first_position = positions[0]
        orientation = "reversed" if first_card["reversed"] else "upright"

        intention = user_context.get("intention") if user_context else None
        intention_intro = (
            f"Holding your question — \"{intention}\" — in mind, " if intention else ""
        )

        opening = (
            f"{intention_intro}your {spread_name} opens with {first_card['name']} ({orientation}) "
            f"in the \"{first_position['label']}\" position, setting the tone for this reading."
        )

        if len(drawn_cards) > 1:
            last_card = drawn_cards[-1]
            last_position = positions[-1]
            closing = (
                f" It moves toward {last_card['name']} in \"{last_position['label']}\", "
                f"pointing to where this situation is headed."
            )
        else:
            closing = ""

        focus_note = ""
        if user_context and user_context.get("life_focus"):
            focus_note = f" Given your focus on {user_context['life_focus']}, pay particular attention to how these cards apply there."

        return opening + closing + focus_note

    def _build_insights(self, drawn_cards):
        insights = {}
        for category, keywords in INSIGHT_CATEGORIES.items():
            best_card = None
            best_score = 0
            for card in drawn_cards:
                pool = card["reversed_keywords"] if card["reversed"] else card["upright_keywords"]
                pool_text = " ".join(pool).lower()
                suit_text = (card.get("suit") or "").lower()
                score = sum(1 for kw in keywords if kw.lower() in pool_text or kw.lower() == suit_text)
                if score > best_score:
                    best_score = score
                    best_card = card

            if best_card and best_score > 0:
                orientation = "reversed" if best_card["reversed"] else "upright"
                text = best_card["reversed_text"] if best_card["reversed"] else best_card["upright_text"]
                insights[category] = f"{best_card['name']} ({orientation}) speaks most directly here: {text}"
            else:
                insights[category] = (
                    f"No card in this spread points strongly toward {CATEGORY_LABELS[category].lower()} "
                    f"right now — this may not be the area to focus on at the moment."
                )

        return insights

    def _estimate_confidence(self, drawn_cards):
        reversed_count = sum(1 for c in drawn_cards if c["reversed"])
        reversed_fraction = reversed_count / len(drawn_cards) if drawn_cards else 0
        # More reversed cards -> slightly more ambiguous reading, mirrors
        # the palm module's clarity-based confidence heuristic.
        confidence = 0.9 - (0.25 * reversed_fraction)
        return round(max(0.5, min(confidence, 0.95)), 2)
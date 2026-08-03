"""
Rule-based phrase banks for Milestone 3 (Personality Intelligence, Life
Trend Analysis, Recommendation Engine). No external AI API is used - every
statement is chosen from hand-written options based on aggregated stats
computed from the user's own saved palm and tarot readings.
"""

SUIT_THEMES = {
    "Wands": "driven, passionate, and quick to take action",
    "Cups": "emotionally attuned, empathetic, and guided by intuition",
    "Swords": "analytical, direct, and drawn to clear thinking",
    "Pentacles": "practical, grounded, and focused on tangible results",
}

SUIT_GROWTH_AREAS = {
    "Wands": "channeling that energy into follow-through, not just fresh starts",
    "Cups": "not letting emotions overwhelm practical decision-making",
    "Swords": "softening a tendency to overanalyze or overthink",
    "Pentacles": "leaving room for spontaneity alongside all that planning",
}

PALM_SHAPE_STRENGTHS = {
    "Square Palm": "a grounded, methodical approach that others can rely on",
    "Broad / Conic Palm": "natural adaptability and ease connecting with people",
    "Elongated / Rectangular Palm": "a thoughtful, detail-oriented way of working through problems",
}

FINGER_STRUCTURE_STRENGTHS = {
    "Long Fingers": "patience and an eye for detail that shows up in careful decisions",
    "Short Fingers": "quick, decisive instincts when action is needed",
    "Balanced/Medium Fingers": "a flexible temperament that adapts well to different situations",
}

LINE_GROWTH_HINTS = {
    "life_line": "pacing your energy more deliberately",
    "head_line": "giving big decisions a bit more room to settle before acting",
    "heart_line": "opening up emotionally a little more with people you trust",
    "fate_line": "getting clearer on long-term direction rather than reacting to circumstance",
    "sun_line": "making more space for creative or recognised pursuits",
}

RECOMMENDATION_TEMPLATES = {
    "personal_growth": [
        "Focus on {growth_area} over the next few weeks - it's the area your recent readings point to most.",
        "Your readings suggest real momentum already exists; the growth edge right now is {growth_area}.",
    ],
    "relationships": [
        "In relationships, lean into what your heart line and Cups-related draws suggest: {relationship_note}.",
        "Your pattern of readings points to relationships benefiting from {relationship_note}.",
    ],
    "career": [
        "For career direction, your recent readings lean toward {career_note}.",
        "Career-wise, the recurring signal across your readings is {career_note}.",
    ],
    "goal_alignment": [
        "Your goals seem best served by {goal_note} - a theme that keeps showing up across your readings.",
        "To stay aligned with what you're working toward, consider {goal_note}.",
    ],
    "spiritual_development": [
        "Spiritually, {spiritual_note} seems like the throughline in your recent sessions.",
        "For deeper reflection, {spiritual_note} is worth sitting with.",
    ],
}
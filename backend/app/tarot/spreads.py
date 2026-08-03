"""
Supported tarot spread definitions.

Each spread has a key, display name, and an ordered list of positions.
Each position has a key/label (what it means) used to interpret whichever
card lands there.
"""

SPREADS = {
    "single": {
        "name": "Single Card Reading",
        "description": "One card for quick, focused insight into your current question.",
        "positions": [
            {"key": "insight", "label": "Today's Insight"},
        ],
    },
    "three_card": {
        "name": "Three Card Reading",
        "description": "A simple past / present / future arc.",
        "positions": [
            {"key": "past", "label": "Past"},
            {"key": "present", "label": "Present"},
            {"key": "future", "label": "Future"},
        ],
    },
    "relationship": {
        "name": "Relationship Spread",
        "description": "Five cards exploring you, the other person, and the connection between you.",
        "positions": [
            {"key": "you", "label": "You"},
            {"key": "other_person", "label": "The Other Person"},
            {"key": "connection", "label": "The Connection"},
            {"key": "challenge", "label": "Challenge to Face"},
            {"key": "potential", "label": "Potential Outcome"},
        ],
    },
    "career": {
        "name": "Career Spread",
        "description": "Five cards focused on your current work situation and path forward.",
        "positions": [
            {"key": "current_situation", "label": "Current Situation"},
            {"key": "obstacle", "label": "Obstacle"},
            {"key": "strength", "label": "Your Strength"},
            {"key": "action", "label": "Recommended Action"},
            {"key": "outcome", "label": "Likely Outcome"},
        ],
    },
    "celtic_cross": {
        "name": "Celtic Cross Spread",
        "description": "The classic ten-card in-depth reading.",
        "positions": [
            {"key": "present", "label": "Present Situation"},
            {"key": "challenge", "label": "Immediate Challenge"},
            {"key": "foundation", "label": "Foundation / Root Cause"},
            {"key": "past", "label": "Recent Past"},
            {"key": "goal", "label": "Best Outcome / Goal"},
            {"key": "near_future", "label": "Near Future"},
            {"key": "your_approach", "label": "Your Approach"},
            {"key": "external_influences", "label": "External Influences"},
            {"key": "hopes_fears", "label": "Hopes & Fears"},
            {"key": "final_outcome", "label": "Final Outcome"},
        ],
    },
    "life_path": {
        "name": "Life Path Spread",
        "description": "Six cards for broader guidance on personal growth and direction.",
        "positions": [
            {"key": "where_you_are", "label": "Where You Are Now"},
            {"key": "life_lesson", "label": "Current Life Lesson"},
            {"key": "core_strength", "label": "Core Strength"},
            {"key": "obstacle", "label": "Obstacle to Overcome"},
            {"key": "guidance", "label": "Guidance"},
            {"key": "direction", "label": "Life Direction"},
        ],
    },
}


def get_spread(spread_key: str):
    return SPREADS.get(spread_key)


def list_spreads():
    return [
        {
            "key": key,
            "name": spread["name"],
            "description": spread["description"],
            "card_count": len(spread["positions"]),
            "positions": [p["label"] for p in spread["positions"]],
        }
        for key, spread in SPREADS.items()
    ]
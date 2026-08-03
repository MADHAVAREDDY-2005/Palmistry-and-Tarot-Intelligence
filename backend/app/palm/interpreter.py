import json

INSIGHT_CATEGORIES = [
    "personality",
    "relationships",
    "career",
    "finance",
    "health_and_wellness",
    "personal_growth",
    "life_opportunities",
]

LINE_MEANING_HINTS = {
    "life_line": "vitality, physical wellbeing and major life changes",
    "head_line": "thinking style, decision-making and intellectual approach",
    "heart_line": "emotional nature, relationships and how affection is expressed",
    "fate_line": "career direction, sense of purpose and external influences",
    "sun_line": "creativity, recognition and personal fulfilment",
}

PHRASE_BANK = {
    "life_line": {
        "long": {
            "clear and continuous": [
                "shows strong, steady vitality and a resilient approach to physical wellbeing",
                "suggests robust energy reserves and a body that tends to recover well from setbacks",
            ],
            "slightly broken": [
                "points to good underlying vitality, though energy levels may rise and fall in phases",
                "suggests solid stamina overall, with occasional periods where you need extra rest",
            ],
            "fragmented": [
                "reflects a life marked by several distinct chapters, each asking for a different kind of energy",
                "suggests vitality that ebbs and flows rather than staying constant - pacing yourself matters",
            ],
        },
        "medium": {
            "clear and continuous": [
                "indicates balanced, dependable energy that supports a steady day-to-day rhythm",
                "suggests a grounded, even-keeled relationship with your physical wellbeing",
            ],
            "slightly broken": [
                "suggests moderate vitality with a few notable turning points along the way",
                "points to reasonable stamina, with certain seasons demanding more care than others",
            ],
            "fragmented": [
                "suggests wellbeing that responds strongly to circumstances - routine helps you stay steady",
            ],
        },
        "short": {
            "clear and continuous": [
                "suggests you draw energy in short, focused bursts rather than long stretches",
                "points to a compact but efficient relationship with physical stamina",
            ],
            "slightly broken": [
                "suggests wellbeing that benefits from deliberate, consistent self-care",
            ],
            "fragmented": [
                "suggests it's worth paying closer attention to rest and recovery as a habit",
            ],
        },
    },
    "head_line": {
        "long": {
            "clear and continuous": [
                "reflects clear, methodical thinking and a strong capacity for sustained focus",
                "suggests a thoughtful, analytical mind that likes to see things through fully",
            ],
            "slightly broken": [
                "suggests strong analytical ability, with thinking that shifts direction when new information appears",
            ],
            "fragmented": [
                "points to a flexible, exploratory thinking style that draws from many angles at once",
            ],
        },
        "medium": {
            "clear and continuous": [
                "suggests balanced, practical thinking that weighs options before acting",
                "points to a mind that's both realistic and adaptable",
            ],
            "slightly broken": [
                "suggests a thinking style that adjusts well as circumstances change",
            ],
            "fragmented": [
                "suggests ideas that come in bursts of insight rather than a single straight line",
            ],
        },
        "short": {
            "clear and continuous": [
                "suggests decisive, quick thinking that favours action over prolonged deliberation",
            ],
            "slightly broken": [
                "suggests a mind that thinks in short, sharp bursts of clarity",
            ],
            "fragmented": [
                "suggests ideas arrive quickly but benefit from a bit more space to settle before acting on them",
            ],
        },
    },
    "heart_line": {
        "long": {
            "clear and continuous": [
                "reflects deep emotional openness and a strong capacity for lasting connection",
                "suggests warmth that runs deep, with affection expressed openly and consistently",
            ],
            "slightly broken": [
                "suggests genuine emotional depth, expressed differently depending on who you're with",
            ],
            "fragmented": [
                "suggests a rich, complex emotional inner world with many layers to it",
            ],
        },
        "medium": {
            "clear and continuous": [
                "suggests balanced emotional expression - warm, but measured",
                "points to steady, dependable affection in close relationships",
            ],
            "slightly broken": [
                "suggests emotional openness that grows with trust over time",
            ],
            "fragmented": [
                "suggests feelings that are strongly felt but not always easily put into words",
            ],
        },
        "short": {
            "clear and continuous": [
                "suggests a more private, selective approach to emotional expression",
            ],
            "slightly broken": [
                "suggests affection shown through actions more than words",
            ],
            "fragmented": [
                "suggests emotional expression that's still finding its most comfortable form",
            ],
        },
    },
    "fate_line": {
        "long": {
            "clear and continuous": [
                "suggests a strong, self-directed sense of purpose that stays consistent over time",
                "points to a career path shaped mostly by your own choices rather than circumstance",
            ],
            "slightly broken": [
                "suggests a career path with a few meaningful pivots rather than one straight line",
            ],
            "fragmented": [
                "suggests a career shaped by adaptability, moving between paths as opportunities shift",
            ],
        },
        "medium": {
            "clear and continuous": [
                "suggests steady, purposeful career progress",
            ],
            "slightly broken": [
                "suggests a career that develops in distinct stages",
            ],
            "fragmented": [
                "suggests career direction that's still taking shape, with more than one option in play",
            ],
        },
        "short": {
            "clear and continuous": [
                "suggests career direction that's still forming, or one that depends heavily on personal drive",
            ],
            "slightly broken": [
                "suggests a career path shaped more by circumstance than a single early plan",
            ],
            "fragmented": [
                "suggests it may take deliberate reflection to pin down a clear long-term direction",
            ],
        },
    },
    "sun_line": {
        "long": {
            "clear and continuous": [
                "suggests a strong drive for creative expression and a good chance of visible recognition",
            ],
            "slightly broken": [
                "suggests creative talent that shows up in bursts rather than constantly",
            ],
            "fragmented": [
                "suggests creative interests that span several different areas at once",
            ],
        },
        "medium": {
            "clear and continuous": [
                "suggests a healthy appetite for creative or recognised achievement",
            ],
            "slightly broken": [
                "suggests creative fulfilment that grows over time rather than all at once",
            ],
            "fragmented": [
                "suggests creative energy that's present but not yet focused on one outlet",
            ],
        },
        "short": {
            "clear and continuous": [
                "suggests fulfilment found more in personal satisfaction than public recognition",
            ],
            "slightly broken": [
                "suggests creative interests that are still emerging",
            ],
            "fragmented": [
                "suggests it may take some exploring to find where creative energy is best spent",
            ],
        },
    },
}

NOT_DETECTED_PHRASES = {
    "life_line": "is faint in this photo, which sometimes just comes down to lighting or hand position rather than anything meaningful",
    "head_line": "wasn't clearly visible here - a sharper, well-lit photo may capture it better next time",
    "heart_line": "didn't come through clearly in this image, so this reading leans more on your other lines",
    "fate_line": "isn't present or visible, which is common - not everyone has a strong fate line, and that's considered normal in palmistry",
    "sun_line": "isn't clearly visible, which is common - the sun line is a minor line that many palms don't show strongly",
}

SHAPE_PHRASES = {
    "Square Palm": "a square palm, often associated with practicality and a grounded, methodical approach to life",
    "Broad / Conic Palm": "a broad palm, often associated with adaptability, sociability, and comfort navigating change",
    "Elongated / Rectangular Palm": "an elongated palm, often associated with a reflective, detail-oriented nature",
}

FINGER_PHRASES = {
    "Long Fingers": "long fingers, often linked to patience and an eye for detail",
    "Short Fingers": "short fingers, often linked to quick, instinctive decision-making",
    "Balanced/Medium Fingers": "well-balanced finger proportions, often linked to a flexible, adaptable temperament",
}


class PalmInterpreter:
    """
    Rule-based interpretation engine - no external API calls, ever.
    Given the same detected features, it always produces the same reading,
    but different palms (different features) genuinely produce different text.
    """

    def interpret(self, line_features: dict, shape_features: dict, user_context: dict | None = None):
        line_sentences = self._build_line_sentences(line_features)

        insights = {}
        for category in INSIGHT_CATEGORIES:
            insights[category] = self._build_category_text(category, line_sentences, shape_features)

        overall_summary = self._build_overall_summary(line_features, shape_features)

        return {
            "overall_summary": overall_summary,
            "insights": insights,
            "confidence": self._confidence_score(line_features),
        }

    def _pick(self, options, seed_text):
        if len(options) == 1:
            return options[0]
        import hashlib
        digest = hashlib.sha256(seed_text.encode()).hexdigest()
        index = int(digest, 16) % len(options)
        return options[index]

    def _build_line_sentences(self, line_features):
        sentences = {}
        for name, feat in line_features.items():
            if not feat["present"]:
                sentences[name] = f"Your {name.replace('_', ' ')} {NOT_DETECTED_PHRASES[name]}."
                continue

            options = PHRASE_BANK[name][feat["length_label"]][feat["clarity"]]
            seed = f"{name}-{feat['length_label']}-{feat['clarity']}-{feat['segment_count']}"
            phrase = self._pick(options, seed)
            sentences[name] = f"Your {name.replace('_', ' ')} {phrase}."

        return sentences

    CATEGORY_LINE_SOURCES = {
        "personality": ["heart_line", "head_line"],
        "relationships": ["heart_line"],
        "career": ["head_line", "fate_line"],
        "finance": ["fate_line", "sun_line"],
        "health_and_wellness": ["life_line"],
        "personal_growth": ["head_line", "life_line"],
        "life_opportunities": ["sun_line", "fate_line"],
    }

    def _build_category_text(self, category, line_sentences, shape_features):
        source_lines = self.CATEGORY_LINE_SOURCES[category]
        parts = [line_sentences[name] for name in source_lines if name in line_sentences]

        if category == "personality":
            parts.append(f"You have {SHAPE_PHRASES.get(shape_features.get('palm_shape'), 'a distinctive palm shape')}.")
        if category in ("career", "personal_growth"):
            parts.append(f"You also have {FINGER_PHRASES.get(shape_features.get('finger_structure'), 'a distinctive finger structure')}.")

        return " ".join(parts)

    def _build_overall_summary(self, line_features, shape_features):
        detected = [name for name, f in line_features.items() if f["present"]]

        shape_phrase = SHAPE_PHRASES.get(shape_features.get("palm_shape"), "a unique palm shape")
        finger_phrase = FINGER_PHRASES.get(shape_features.get("finger_structure"), "distinctive fingers")

        return (
            f"You have {shape_phrase}, along with {finger_phrase}. "
            f"{len(detected)} of {len(line_features)} major lines were clearly visible in this photo, "
            "giving a solid basis for the reading below. Remember that palmistry is a reflective "
            "tool for self-exploration, not a prediction of fixed outcomes."
        )

    def _confidence_score(self, line_features):
        detected = [f for f in line_features.values() if f["present"]]
        if not detected:
            return 0.35

        clarity_weight = {
            "clear and continuous": 1.0,
            "slightly broken": 0.7,
            "fragmented": 0.45,
            "not clearly visible": 0.0,
        }

        avg = sum(clarity_weight.get(f["clarity"], 0.5) for f in detected) / len(detected)
        coverage = len(detected) / len(line_features)

        score = 0.4 + (0.35 * coverage) + (0.25 * avg)
        return round(min(score, 0.97), 2)
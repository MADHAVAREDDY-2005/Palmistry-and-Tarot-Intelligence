"""
Tarot deck data.

Major Arcana (22 cards) are hand-written, one entry each.
Minor Arcana (56 cards) are composed from a suit theme + a rank theme,
which keeps the data maintainable while still giving each of the 56
cards a distinct, sensible meaning.
"""

# ---------------------------------------------------------------------------
# Major Arcana - bespoke entries
# ---------------------------------------------------------------------------

MAJOR_ARCANA = [
    {
        "name": "The Fool", "number": 0,
        "keywords_upright": ["new beginnings", "spontaneity", "faith", "a leap of trust"],
        "keywords_reversed": ["recklessness", "hesitation", "poor judgment"],
        "upright": "A fresh start is opening up. You're being invited to step forward with an open heart, even without every detail worked out.",
        "reversed": "Caution is warranted — a leap right now may be more reckless than brave. Consider what's holding you back before you commit.",
    },
    {
        "name": "The Magician", "number": 1,
        "keywords_upright": ["willpower", "resourcefulness", "manifestation", "skill"],
        "keywords_reversed": ["untapped potential", "manipulation", "poor planning"],
        "upright": "You already have the tools you need. This is a moment to act with focus and turn intention into something real.",
        "reversed": "Talent or resources are going underused, or being applied toward the wrong goal. Realign before pushing forward.",
    },
    {
        "name": "The High Priestess", "number": 2,
        "keywords_upright": ["intuition", "inner knowing", "mystery", "stillness"],
        "keywords_reversed": ["disconnection from intuition", "secrets", "confusion"],
        "upright": "The answer you're looking for isn't out there — it's already forming quietly within you. Trust your intuition over noise.",
        "reversed": "You may be ignoring a quiet inner signal, or something important is being kept hidden from you.",
    },
    {
        "name": "The Empress", "number": 3,
        "keywords_upright": ["abundance", "nurturing", "creativity", "growth"],
        "keywords_reversed": ["stagnation", "neglect", "creative block"],
        "upright": "A season of growth and abundance surrounds you. Nurture what you've planted and let things develop at their own pace.",
        "reversed": "Something that needs care is being neglected — a project, a relationship, or yourself.",
    },
    {
        "name": "The Emperor", "number": 4,
        "keywords_upright": ["structure", "authority", "stability", "discipline"],
        "keywords_reversed": ["rigidity", "loss of control", "excessive control"],
        "upright": "Order and discipline will serve you well now. Build a solid structure and lead with steady confidence.",
        "reversed": "Control is either slipping or being gripped too tightly. Rigidity is doing more harm than good here.",
    },
    {
        "name": "The Hierophant", "number": 5,
        "keywords_upright": ["tradition", "guidance", "shared values", "learning"],
        "keywords_reversed": ["breaking convention", "unconventional path", "restriction"],
        "upright": "Wisdom from a mentor, tradition, or established system will help guide your next step.",
        "reversed": "The conventional path doesn't fit you right now — it may be time to question the rules you've inherited.",
    },
    {
        "name": "The Lovers", "number": 6,
        "keywords_upright": ["connection", "alignment", "choice", "harmony"],
        "keywords_reversed": ["imbalance", "misalignment", "difficult choice"],
        "upright": "A meaningful connection or an important choice aligned with your values is in focus. Follow what genuinely resonates.",
        "reversed": "There's a disconnect between two people, or between your values and your actions. A choice is being avoided.",
    },
    {
        "name": "The Chariot", "number": 7,
        "keywords_upright": ["willpower", "determination", "victory", "forward motion"],
        "keywords_reversed": ["lack of direction", "aggression", "loss of control"],
        "upright": "Through sheer determination and focus, you can push through obstacles and move decisively toward your goal.",
        "reversed": "Opposing forces — internal or external — are pulling you off course. Regain focus before charging ahead.",
    },
    {
        "name": "Strength", "number": 8,
        "keywords_upright": ["inner strength", "courage", "patience", "compassion"],
        "keywords_reversed": ["self-doubt", "insecurity", "low energy"],
        "upright": "Quiet, patient courage will get you further than force. Meet the challenge with compassion, including for yourself.",
        "reversed": "Self-doubt is undermining your confidence. Be gentler with yourself as you rebuild it.",
    },
    {
        "name": "The Hermit", "number": 9,
        "keywords_upright": ["introspection", "solitude", "inner guidance", "reflection"],
        "keywords_reversed": ["isolation", "withdrawal", "avoidance"],
        "upright": "Some time alone with your thoughts will bring clarity that no outside advice can give you right now.",
        "reversed": "Solitude has tipped into isolation. Reconnecting with others may serve you better than more withdrawal.",
    },
    {
        "name": "Wheel of Fortune", "number": 10,
        "keywords_upright": ["change", "cycles", "turning point", "fate"],
        "keywords_reversed": ["resistance to change", "bad timing", "unwelcome cycle"],
        "upright": "Things are shifting, and largely for the better. Flow with the change rather than fighting the cycle.",
        "reversed": "A cycle feels stuck or is turning against you. Resisting it will cost more energy than adapting will.",
    },
    {
        "name": "Justice", "number": 11,
        "keywords_upright": ["fairness", "truth", "accountability", "balance"],
        "keywords_reversed": ["unfairness", "avoidance of truth", "imbalance"],
        "upright": "A fair outcome depends on honesty, including with yourself. Weigh the situation clearly before acting.",
        "reversed": "Something about the current situation isn't balanced or honest, and it's worth addressing directly.",
    },
    {
        "name": "The Hanged Man", "number": 12,
        "keywords_upright": ["pause", "new perspective", "letting go", "surrender"],
        "keywords_reversed": ["stalling", "resistance", "needless delay"],
        "upright": "Pausing rather than pushing forward will reveal a perspective you can't see while in motion.",
        "reversed": "A delay that once served you has become an excuse to avoid a decision you already know you need to make.",
    },
    {
        "name": "Death", "number": 13,
        "keywords_upright": ["transformation", "endings", "release", "transition"],
        "keywords_reversed": ["resistance to change", "stagnation", "fear of endings"],
        "upright": "An ending is clearing space for something new. Let go of what's already finished rather than holding on.",
        "reversed": "Fear of change is keeping something alive that has already run its course.",
    },
    {
        "name": "Temperance", "number": 14,
        "keywords_upright": ["balance", "patience", "moderation", "integration"],
        "keywords_reversed": ["imbalance", "excess", "impatience"],
        "upright": "A patient, moderate approach will blend competing needs into something workable. Avoid extremes.",
        "reversed": "Things feel out of balance — too much of one thing, not enough of another. Recalibrate before continuing.",
    },
    {
        "name": "The Devil", "number": 15,
        "keywords_upright": ["restriction", "attachment", "temptation", "shadow patterns"],
        "keywords_reversed": ["breaking free", "release", "reclaiming power"],
        "upright": "Something — a habit, a relationship, a belief — has more of a hold on you than you'd like to admit.",
        "reversed": "You're recognizing a pattern that's held you back, and starting to loosen its grip.",
    },
    {
        "name": "The Tower", "number": 16,
        "keywords_upright": ["sudden change", "upheaval", "revelation", "disruption"],
        "keywords_reversed": ["avoiding disaster", "delayed upheaval", "fear of change"],
        "upright": "A sudden, disruptive change is clearing away something unstable. It's uncomfortable, but it makes room for something truer.",
        "reversed": "An unstable situation is being propped up rather than let go of, delaying an inevitable reckoning.",
    },
    {
        "name": "The Star", "number": 17,
        "keywords_upright": ["hope", "renewal", "inspiration", "healing"],
        "keywords_reversed": ["disconnection", "despair", "lost faith"],
        "upright": "After a difficult stretch, hope and healing are genuinely within reach. Trust the process of renewal.",
        "reversed": "It's hard to feel hopeful right now — but that feeling is temporary, not permanent.",
    },
    {
        "name": "The Moon", "number": 18,
        "keywords_upright": ["uncertainty", "illusion", "subconscious", "intuition"],
        "keywords_reversed": ["clarity emerging", "releasing fear", "confusion easing"],
        "upright": "Not everything is clear right now, and that's okay. Move carefully and trust your instincts more than appearances.",
        "reversed": "Confusion or fear that's clouded your judgment is starting to lift.",
    },
    {
        "name": "The Sun", "number": 19,
        "keywords_upright": ["joy", "success", "vitality", "clarity"],
        "keywords_reversed": ["temporary setback", "diminished joy", "delayed success"],
        "upright": "A genuinely bright, successful stretch is ahead. Enjoy it and let your confidence show.",
        "reversed": "Success or joy is present but muted right now — a temporary cloud, not a lasting one.",
    },
    {
        "name": "Judgement", "number": 20,
        "keywords_upright": ["reflection", "reckoning", "renewal", "a calling"],
        "keywords_reversed": ["self-doubt", "harsh self-judgment", "avoiding a decision"],
        "upright": "A moment of honest self-reflection is leading you toward a clear decision or a real turning point.",
        "reversed": "Self-criticism is getting in the way of the clarity you actually need right now.",
    },
    {
        "name": "The World", "number": 21,
        "keywords_upright": ["completion", "fulfillment", "wholeness", "achievement"],
        "keywords_reversed": ["incompletion", "delay", "unfinished business"],
        "upright": "A cycle is completing successfully. Take a moment to recognize how far you've actually come.",
        "reversed": "Something is close to finished but not quite there — don't rush the last step.",
    },
]

# ---------------------------------------------------------------------------
# Minor Arcana - composed from suit theme + rank theme
# ---------------------------------------------------------------------------

SUITS = {
    "wands": {
        "label": "Wands",
        "element": "Fire",
        "domain": "action, ambition, creative drive and career momentum",
    },
    "cups": {
        "label": "Cups",
        "element": "Water",
        "domain": "emotions, relationships and intuition",
    },
    "swords": {
        "label": "Swords",
        "element": "Air",
        "domain": "thoughts, communication and conflict",
    },
    "pentacles": {
        "label": "Pentacles",
        "element": "Earth",
        "domain": "material security, work and resources",
    },
}

# Order matters - defines rank number 1-14
RANKS = [
    {"key": "ace", "label": "Ace", "theme": "a fresh spark of potential, just beginning"},
    {"key": "two", "label": "Two", "theme": "a choice or a first partnership taking shape"},
    {"key": "three", "label": "Three", "theme": "early growth and the first signs of progress"},
    {"key": "four", "label": "Four", "theme": "a pause to consolidate what's been built so far"},
    {"key": "five", "label": "Five", "theme": "friction, competition, or a challenge to work through"},
    {"key": "six", "label": "Six", "theme": "a turning point toward cooperation or relief"},
    {"key": "seven", "label": "Seven", "theme": "a test of commitment or perseverance"},
    {"key": "eight", "label": "Eight", "theme": "rapid movement and mounting momentum"},
    {"key": "nine", "label": "Nine", "theme": "near-completion, with one more push needed"},
    {"key": "ten", "label": "Ten", "theme": "the full weight of a cycle reaching its end"},
    {"key": "page", "label": "Page", "theme": "curiosity, a message, or a new student's enthusiasm"},
    {"key": "knight", "label": "Knight", "theme": "bold, single-minded pursuit of a goal"},
    {"key": "queen", "label": "Queen", "theme": "mature, intuitive command of this energy"},
    {"key": "king", "label": "King", "theme": "confident mastery and leadership"},
]

# Reversed framing templates, chosen per rank "shape" to avoid every reversed
# card reading identically.
_REVERSED_HINTS = {
    "ace": "a slow start or an opportunity not yet seized",
    "two": "indecision or an imbalance in a choice/partnership",
    "three": "delayed or stalled progress",
    "four": "restlessness with a needed pause, or over-resting",
    "five": "unresolved conflict or unhealthy competition",
    "six": "an imbalance in give-and-take, or nostalgia holding you back",
    "seven": "wavering commitment or self-doubt",
    "eight": "movement that's scattered or rushed",
    "nine": "anxiety near the finish line, or overextension",
    "ten": "burnout, or a burden that's overdue to be set down",
    "page": "immaturity, a missed message, or scattered curiosity",
    "knight": "recklessness or a pursuit that's lost direction",
    "queen": "this energy turned inward too harshly, or withheld",
    "king": "control used too rigidly, or authority misapplied",
}


def _build_minor_arcana():
    cards = []
    for suit_key, suit in SUITS.items():
        for i, rank in enumerate(RANKS, start=1):
            name = f"{rank['label']} of {suit['label']}"
            upright = (
                f"The {name} reflects {rank['theme']}, playing out through "
                f"{suit['domain']}."
            )
            reversed_text = (
                f"Reversed, the {name} points to {_REVERSED_HINTS[rank['key']]}, "
                f"specifically around {suit['domain']}."
            )
            cards.append({
                "name": name,
                "arcana": "minor",
                "suit": suit_key,
                "rank": rank["key"],
                "number": i,
                "upright_keywords": [rank["theme"].split(",")[0], suit["domain"].split(",")[0]],
                "reversed_keywords": [_REVERSED_HINTS[rank["key"]].split(",")[0]],
                "upright_text": upright,
                "reversed_text": reversed_text,
            })
    return cards


def _build_full_deck():
    deck = []
    for card in MAJOR_ARCANA:
        deck.append({
            "id": f"major_{card['number']:02d}",
            "name": card["name"],
            "arcana": "major",
            "suit": None,
            "rank": None,
            "number": card["number"],
            "upright_keywords": card["keywords_upright"],
            "reversed_keywords": card["keywords_reversed"],
            "upright_text": card["upright"],
            "reversed_text": card["reversed"],
        })
    for card in _build_minor_arcana():
        deck.append({
            "id": f"{card['suit']}_{card['rank']}",
            **card,
        })
    return deck


FULL_DECK = _build_full_deck()

assert len(FULL_DECK) == 78, f"Expected 78 cards, got {len(FULL_DECK)}"
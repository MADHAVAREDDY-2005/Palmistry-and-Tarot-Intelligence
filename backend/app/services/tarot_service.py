import json
import os
import secrets
from typing import List, Dict

from app.schemas.tarot import TarotCard, DrawnCard, TarotSpreadDefinition

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data")
DECK_PATH = os.path.join(DATA_DIR, "tarot_deck.json")

SPREADS = {
    "single": TarotSpreadDefinition(
        id="single",
        name="Single Card",
        description="A quick, direct answer to a focused question.",
        positions=["The Core Influence"]
    ),
    "three_card": TarotSpreadDefinition(
        id="three_card",
        name="Three Card Spread",
        description="A versatile spread commonly used for Past, Present, Future.",
        positions=["Past", "Present", "Future"]
    ),
    "relationship": TarotSpreadDefinition(
        id="relationship",
        name="Relationship Spread",
        description="Explores the dynamic between two individuals.",
        positions=["You", "The Other Person", "The Relationship Dynamics"]
    ),
    "career": TarotSpreadDefinition(
        id="career",
        name="Career Path Spread",
        description="Insights into your professional trajectory.",
        positions=["Current Situation", "Hidden Challenges", "Immediate Action", "Long-term Goal", "Ultimate Outcome"]
    ),
    "celtic_cross": TarotSpreadDefinition(
        id="celtic_cross",
        name="Celtic Cross",
        description="A highly detailed 10-card spread covering all aspects of a situation.",
        positions=["The Heart of the Matter", "The Opposing Factor", "The Root Cause", "The Past", "The Conscious Goal", "The Near Future", "Your Attitude", "Your Environment", "Hopes and Fears", "The Outcome"]
    ),
    "life_path": TarotSpreadDefinition(
        id="life_path",
        name="Life Path Spread",
        description="Deep dive into your spiritual journey and life purpose.",
        positions=["Soul Purpose", "Innate Talents", "Karmic Lessons", "Current Blockages", "Spiritual Guides", "Next Steps", "Ultimate Destiny"]
    )
}

class TarotService:
    def __init__(self):
        self.deck: List[TarotCard] = []
        self._load_deck()

    def _load_deck(self):
        try:
            with open(DECK_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
                # The provided tarot-images.json has a "cards" array
                cards = data.get("cards", [])
                self.deck = [TarotCard(**card) for card in cards]
        except Exception as e:
            print(f"Error loading tarot deck: {e}")
            self.deck = []

    def get_all_cards(self) -> List[TarotCard]:
        return self.deck

    def get_spreads(self) -> List[TarotSpreadDefinition]:
        return list(SPREADS.values())

    def draw_spread(self, spread_id: str) -> List[DrawnCard]:
        if spread_id not in SPREADS:
            raise ValueError(f"Unknown spread ID: {spread_id}")
            
        spread = SPREADS[spread_id]
        num_cards = len(spread.positions)
        
        if num_cards > len(self.deck):
            raise ValueError("Spread requires more cards than available in the deck.")
            
        # Cryptographically secure random selection of unique cards
        shuffled_deck = list(self.deck)
        drawn = []
        for _ in range(num_cards):
            card = secrets.choice(shuffled_deck)
            shuffled_deck.remove(card)
            drawn.append(card)
            
        result = []
        for idx, card in enumerate(drawn):
            # Randomize orientation (50% chance upright, 50% reversed)
            is_reversed = secrets.choice([True, False])
            position_name = spread.positions[idx]
            result.append(DrawnCard(position_name=position_name, is_reversed=is_reversed, card=card))
            
        return result

# Singleton instance
tarot_engine = TarotService()

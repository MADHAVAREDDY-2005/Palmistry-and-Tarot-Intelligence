import random

from .cards import FULL_DECK

REVERSED_PROBABILITY = 0.3  # traditional-ish odds of a card landing reversed


class TarotDeck:
    """Handles shuffling and drawing cards without replacement."""

    def shuffle_and_draw(self, count: int):
        if count > len(FULL_DECK):
            raise ValueError("Cannot draw more cards than exist in the deck.")

        deck_copy = list(FULL_DECK)
        random.shuffle(deck_copy)

        drawn = []
        for card in deck_copy[:count]:
            reversed_flag = random.random() < REVERSED_PROBABILITY
            drawn.append({**card, "reversed": reversed_flag})

        return drawn
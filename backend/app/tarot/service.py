import json

from sqlalchemy.orm import Session

from ..models import TarotReading, User
from .deck import TarotDeck
from .interpreter import TarotInterpreter
from .spreads import get_spread, list_spreads


class TarotService:

    def __init__(self):
        self.deck = TarotDeck()
        self.interpreter = TarotInterpreter()

    def get_spreads(self):
        return list_spreads()

    def draw_reading(self, spread_key: str, db: Session, email: str | None = None, intention: str | None = None):
        spread = get_spread(spread_key)
        if spread is None:
            return {
                "success": False,
                "message": f"Unknown spread '{spread_key}'.",
            }

        positions = spread["positions"]
        drawn_cards = self.deck.shuffle_and_draw(len(positions))

        user = None
        if email:
            user = db.query(User).filter(User.email == email).first()

        user_context = {
            "life_focus": getattr(user, "life_focus", None) if user else None,
            "reading_style": getattr(user, "reading_style", None) if user else None,
            "intention": intention,
        }

        reading_result = self.interpreter.interpret(
            drawn_cards, positions, spread["name"], user_context
        )

        reading = TarotReading(
            user_id=user.id if user else None,
            spread_key=spread_key,
            spread_name=spread["name"],
            cards=json.dumps(reading_result["per_position"]),
            summary=reading_result["overall_summary"],
            confidence=reading_result["confidence"],
            insights=json.dumps(reading_result["insights"]),
        )

        db.add(reading)
        db.commit()
        db.refresh(reading)

        return {
            "success": True,
            "id": reading.id,
            "spread_key": spread_key,
            "spread_name": spread["name"],
            "cards": reading_result["per_position"],
            "confidence": reading.confidence,
            "summary": reading.summary,
            "insights": reading_result["insights"],
        }

    def get_history(self, db: Session, email: str):
        user = db.query(User).filter(User.email == email).first()
        if not user:
            return []

        readings = (
            db.query(TarotReading)
            .filter(TarotReading.user_id == user.id)
            .order_by(TarotReading.created_at.desc())
            .all()
        )

        return [
            {
                "id": r.id,
                "spread_name": r.spread_name,
                "confidence": r.confidence,
                "summary": r.summary,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in readings
        ]

    def get_reading(self, db: Session, reading_id: int):
        reading = db.query(TarotReading).filter(TarotReading.id == reading_id).first()
        if not reading:
            return None

        return {
            "success": True,
            "id": reading.id,
            "spread_key": reading.spread_key,
            "spread_name": reading.spread_name,
            "cards": json.loads(reading.cards) if reading.cards else [],
            "confidence": reading.confidence,
            "summary": reading.summary,
            "insights": json.loads(reading.insights) if reading.insights else {},
        }
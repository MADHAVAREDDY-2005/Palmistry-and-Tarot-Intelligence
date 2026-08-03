from pydantic import BaseModel


class TarotDrawRequest(BaseModel):
    spread_key: str
    email: str | None = None
    intention: str | None = None


class TarotCardResult(BaseModel):
    position_key: str
    position_label: str
    card_name: str
    arcana: str
    suit: str | None = None
    reversed: bool
    meaning: str


class TarotReadingResponse(BaseModel):
    id: int
    success: bool
    spread_key: str
    spread_name: str
    cards: list[TarotCardResult]
    confidence: float | None = None
    summary: str | None = None
    insights: dict | None = None

    class Config:
        from_attributes = True


class TarotHistoryItem(BaseModel):
    id: int
    spread_name: str | None = None
    confidence: float | None = None
    summary: str | None = None
    created_at: str | None = None
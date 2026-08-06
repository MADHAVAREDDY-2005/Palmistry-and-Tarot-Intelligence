from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime

class TarotCard(BaseModel):
    name: str
    number: str
    arcana: str
    suit: str
    img: str
    fortune_telling: List[str]
    keywords: List[str]
    meanings: Dict[str, List[str]]

class DrawnCard(BaseModel):
    position_name: str
    is_reversed: bool
    card: TarotCard

class TarotSpreadDefinition(BaseModel):
    id: str
    name: str
    description: str
    positions: List[str]

class TarotReadingResult(BaseModel):
    session_id: str
    user_id: str
    spread_type: str
    cards: List[DrawnCard]
    report: Optional[str] = None
    insights: Optional[Dict[str, str]] = None
    created_at: datetime = datetime.utcnow()

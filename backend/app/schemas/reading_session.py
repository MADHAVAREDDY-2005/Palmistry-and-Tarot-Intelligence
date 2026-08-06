from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID
from app.models.reading_session import SessionTypeEnum

class ReadingSessionBase(BaseModel):
    type: SessionTypeEnum
    status: str = "COMPLETED"
    insight_score: Optional[float] = None

class ReadingSessionCreate(ReadingSessionBase):
    pass

class ReadingSessionResponse(ReadingSessionBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

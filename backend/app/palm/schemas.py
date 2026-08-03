from pydantic import BaseModel


class LineFeature(BaseModel):
    line: str
    present: bool
    relative_length: float
    length_label: str
    segment_count: int
    clarity: str


class PalmReadingResponse(BaseModel):
    id: int
    success: bool
    palm_shape: str | None = None
    finger_structure: str | None = None
    life_line: str | None = None
    head_line: str | None = None
    heart_line: str | None = None
    fate_line: str | None = None
    sun_line: str | None = None
    confidence: float | None = None
    summary: str | None = None
    insights: dict | None = None

    class Config:
        from_attributes = True


class PalmHistoryItem(BaseModel):
    id: int
    palm_shape: str | None = None
    confidence: float | None = None
    summary: str | None = None
    created_at: str | None = None
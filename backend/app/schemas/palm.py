from pydantic import BaseModel
from typing import Dict, Optional, List
from datetime import datetime

class LineFeature(BaseModel):
    confidence: float
    description: str

class PalmFeatureExtraction(BaseModel):
    life_line: Optional[LineFeature] = None
    head_line: Optional[LineFeature] = None
    heart_line: Optional[LineFeature] = None
    fate_line: Optional[LineFeature] = None
    sun_line: Optional[LineFeature] = None
    palm_shape: Optional[str] = None
    finger_structure: Optional[str] = None

class PalmReadingResult(BaseModel):
    session_id: str
    user_id: str
    features: PalmFeatureExtraction
    analysis_confidence: float
    report: Optional[str] = None
    insights: Optional[Dict[str, str]] = None
    created_at: datetime = datetime.utcnow()

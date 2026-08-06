from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class ScoringComponent(BaseModel):
    name: str = Field(..., description="Name of the scoring metric (e.g., 'Palm Analysis Confidence')")
    score: float = Field(..., description="Score out of 100")
    weight: float = Field(..., description="Percentage weight (e.g., 0.30 for 30%)")
    weighted_contribution: float = Field(..., description="Score * weight")
    explanation: str = Field(..., description="Explanation of why this score was assigned based on user data")

class GuidanceScoringResult(BaseModel):
    user_id: str
    overall_insight_score: float = Field(..., description="Weighted composite insight score (0-100)")
    personality_alignment_score: float = Field(..., description="Personality alignment score (0-100)")
    reading_confidence_score: float = Field(..., description="Reading confidence score (0-100)")
    guidance_relevance_score: float = Field(..., description="Guidance relevance score (0-100)")
    self_development_score: float = Field(..., description="Self-development scoring (0-100)")
    components: List[ScoringComponent] = Field(..., description="Detailed breakdown of the 5 weighted scoring factors")
    summary_interpretation: str = Field(..., description="Synthesis of what this guidance score means for the user's current spiritual path")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        from_attributes = True

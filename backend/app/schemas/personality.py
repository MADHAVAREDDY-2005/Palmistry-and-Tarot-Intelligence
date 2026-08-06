from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class PersonalityProfileResult(BaseModel):
    user_id: str
    personality_type: str = Field(..., description="The primary classification or elemental affinity (e.g., 'Intuitive Seeker / Water Dominant')")
    archetype_title: str = Field(..., description="A spiritual or symbolic archetype title (e.g., 'The High Priestess of Vision')")
    overview: str = Field(..., description="A comprehensive 2-3 paragraph overview of the user's personality profiling")
    strengths: List[str] = Field(..., description="List of core personal strengths and spiritual attributes with explanations")
    weaknesses: List[str] = Field(..., description="List of vulnerable areas, blind spots, and challenges to be aware of")
    behavioral_insights: List[str] = Field(..., description="Observations on how the user interacts in relationships, decisions, and stress")
    development_recommendations: List[str] = Field(..., description="Actionable recommendations and exercises for spiritual and emotional growth")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        from_attributes = True

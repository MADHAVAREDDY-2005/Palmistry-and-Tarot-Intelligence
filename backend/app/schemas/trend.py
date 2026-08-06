from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class TrendMetric(BaseModel):
    area: str = Field(..., description="Area of life (e.g., 'Career Momentum', 'Intuitive Clarity', 'Emotional Resilience')")
    current_score: int = Field(..., description="Current score from 0 to 100")
    trend_direction: str = Field(..., description="Direction of trend: 'Rising', 'Stable', or 'Refining'")
    change_percentage: str = Field(..., description="e.g., '+15%', '+8%', '-5%'")

class LifeTrendAnalysisResult(BaseModel):
    user_id: str
    life_path_analysis: str = Field(..., description="Comprehensive analysis of the user's overarching life path and karmic trajectory")
    opportunity_identification: List[str] = Field(..., description="Specific upcoming opportunities in career, relationships, and personal growth")
    challenge_forecasting: List[str] = Field(..., description="Potential upcoming trials or roadblocks with mitigation advice")
    trend_monitoring: List[TrendMetric] = Field(..., description="Quantified energetic trends and metrics across key life areas")
    growth_potential_assessment: str = Field(..., description="Evaluation of readiness for next-level breakthroughs and how to unlock them")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        from_attributes = True

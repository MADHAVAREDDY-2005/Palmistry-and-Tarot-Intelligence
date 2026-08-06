from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class ActionableRecommendation(BaseModel):
    category: str = Field(..., description="Category: 'Personal Growth', 'Relationship Guidance', 'Career Suggestions', 'Goal Alignment', or 'Spiritual Development'")
    title: str = Field(..., description="Concise, action-oriented title")
    description: str = Field(..., description="Detailed explanation of the recommendation and why it aligns with their profile")
    action_step: str = Field(..., description="Concrete, measurable step the user can take this week")
    priority: str = Field(..., description="Priority level: 'High', 'Medium', or 'Ongoing'")
    icon: str = Field(..., description="Emoji or symbol representing this recommendation")

class RecommendationEngineResult(BaseModel):
    user_id: str
    personal_growth_recommendations: List[ActionableRecommendation]
    relationship_guidance: List[ActionableRecommendation]
    career_suggestions: List[ActionableRecommendation]
    goal_alignment_recommendations: List[ActionableRecommendation]
    spiritual_development_insights: List[ActionableRecommendation]
    daily_focus_mantra: str = Field(..., description="A powerful, personalized daily mantra synthesizing their current guidance")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        from_attributes = True

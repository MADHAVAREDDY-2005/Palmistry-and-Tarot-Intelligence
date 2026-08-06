from pydantic import BaseModel, ConfigDict
from typing import List, Optional, Any
from datetime import datetime

class ReadingHistoryItem(BaseModel):
    id: str
    type: str  # "Tarot" or "Palm"
    title: str
    date: str
    summary: str
    confidence: Optional[float] = None

class PersonalityInsightSummary(BaseModel):
    archetype_title: str
    dominant_element: str
    strengths: List[str]
    weaknesses: List[str]
    big_five_traits: dict

class TarotReportSummary(BaseModel):
    total_sessions: int
    recent_spread_type: Optional[str] = None
    dominant_arcana: Optional[str] = None
    latest_interpretation: Optional[str] = None

class PalmReportSummary(BaseModel):
    total_scans: int
    lines_detected_count: int
    dominant_mount: Optional[str] = None
    vitality_score: Optional[float] = None

class GuidanceSummary(BaseModel):
    overall_insight_score: float
    confidence_level: str
    daily_focus_mantra: str
    active_recommendation_count: int
    top_recommendations: List[dict]

class UserDashboardSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: str
    user_name: str
    user_email: str
    user_role: str
    total_readings_count: int
    reading_history: List[ReadingHistoryItem]
    personality_insights: Optional[PersonalityInsightSummary] = None
    tarot_reports: Optional[TarotReportSummary] = None
    palm_reports: Optional[PalmReportSummary] = None
    personalized_guidance: Optional[GuidanceSummary] = None
    last_updated: datetime

# Module 10 Part 2: Tarot Reader Dashboard Schemas
class SpreadAnalytics(BaseModel):
    spread_type: str
    session_count: int
    percentage: float
    avg_confidence: float

class EngagementMetrics(BaseModel):
    active_seekers_count: int
    avg_sessions_per_week: float
    weekly_activity_distribution: dict
    top_engaged_spreads: List[str]

class SessionTrackItem(BaseModel):
    session_id: str
    seeker_id: str
    seeker_name: str
    spread_type: str
    cards_drawn: List[str]
    created_at: str
    confidence: float
    status: str

class ReportManageItem(BaseModel):
    report_id: str
    seeker_name: str
    spread_type: str
    summary: str
    reader_notes: Optional[str] = None
    status: str
    created_at: str

class UpdateReportNoteRequest(BaseModel):
    reader_notes: Optional[str] = None
    status: Optional[str] = None

class TarotReaderDashboardSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    reader_id: str
    reader_name: str
    total_sessions_overseen: int
    spread_analytics: List[SpreadAnalytics]
    engagement_metrics: EngagementMetrics
    live_sessions_log: List[SessionTrackItem]
    report_management_list: List[ReportManageItem]
    last_updated: datetime

# Module 10 Part 3: Spiritual Consultant Dashboard Schemas
class TrendSectorMetric(BaseModel):
    sector_name: str
    client_count: int
    momentum_score: float
    percentage: float

class GuidanceEfficacyMetric(BaseModel):
    subscore_name: str
    weight_percentage: int
    avg_score: float
    impact_rating: str

class ConsultationCaseItem(BaseModel):
    case_id: str
    seeker_id: str
    seeker_name: str
    archetype_title: str
    composite_score: float
    primary_focus: str
    advisory_notes: Optional[str] = None
    status: str
    last_session_date: str

class UpdateAdvisoryNoteRequest(BaseModel):
    advisory_notes: Optional[str] = None
    status: Optional[str] = None

class SpiritualConsultantDashboardSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    consultant_id: str
    consultant_name: str
    total_active_clients: int
    avg_composite_insight_score: float
    trend_analysis: List[TrendSectorMetric]
    guidance_effectiveness: List[GuidanceEfficacyMetric]
    consultation_cases: List[ConsultationCaseItem]
    last_updated: datetime



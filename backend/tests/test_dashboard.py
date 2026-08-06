import pytest
from datetime import datetime
from app.schemas.dashboard import (
    UserDashboardSummary,
    ReadingHistoryItem,
    PersonalityInsightSummary,
    TarotReportSummary,
    PalmReportSummary,
    GuidanceSummary
)

def test_user_dashboard_summary_schema():
    history = [
        ReadingHistoryItem(
            id="t-101",
            type="Tarot",
            title="3-Card Spread Session",
            date="2026-07-27 14:00",
            summary="Strong intuitive alignment.",
            confidence=0.89
        ),
        ReadingHistoryItem(
            id="p-101",
            type="Palm",
            title="Biometric Palm Scan",
            date="2026-07-26 10:30",
            summary="Life line structural vitality mapped.",
            confidence=0.94
        )
    ]

    pers = PersonalityInsightSummary(
        archetype_title="The Intuitive Seeker",
        dominant_element="Water",
        strengths=["Empathy", "Strategic insight"],
        weaknesses=["Over-analysis"],
        big_five_traits={"openness": 88, "conscientiousness": 75, "extraversion": 62, "agreeableness": 80, "neuroticism": 45}
    )

    tarot = TarotReportSummary(
        total_sessions=1,
        recent_spread_type="3-Card Spread",
        dominant_arcana="Major Arcana",
        latest_interpretation="Forward momentum detected."
    )

    palm = PalmReportSummary(
        total_scans=1,
        lines_detected_count=4,
        dominant_mount="Jupiter",
        vitality_score=0.92
    )

    guidance = GuidanceSummary(
        overall_insight_score=92.5,
        confidence_level="High",
        daily_focus_mantra="I trust my intuition.",
        active_recommendation_count=2,
        top_recommendations=[{"title": "Morning Alignment", "priority": "High"}]
    )

    summary = UserDashboardSummary(
        user_id="user-uuid-1234",
        user_name="Test User",
        user_email="test@example.com",
        user_role="User",
        total_readings_count=2,
        reading_history=history,
        personality_insights=pers,
        tarot_reports=tarot,
        palm_reports=palm,
        personalized_guidance=guidance,
        last_updated=datetime.utcnow()
    )

    assert summary.user_id == "user-uuid-1234"
    assert summary.total_readings_count == 2
    assert len(summary.reading_history) == 2
    assert summary.personality_insights.archetype_title == "The Intuitive Seeker"
    assert summary.tarot_reports.total_sessions == 1
    assert summary.palm_reports.lines_detected_count == 4
    assert len(summary.personalized_guidance.top_recommendations) == 1

from app.schemas.dashboard import (
    SpreadAnalytics,
    EngagementMetrics,
    SessionTrackItem,
    ReportManageItem,
    UpdateReportNoteRequest,
    TarotReaderDashboardSummary
)

def test_tarot_reader_dashboard_schemas():
    analytics = [
        SpreadAnalytics(spread_type="Celtic Cross", session_count=10, percentage=50.0, avg_confidence=0.91),
        SpreadAnalytics(spread_type="3-Card Spread", session_count=10, percentage=50.0, avg_confidence=0.88)
    ]

    engagement = EngagementMetrics(
        active_seekers_count=12,
        avg_sessions_per_week=4.2,
        weekly_activity_distribution={"Mon": 2, "Tue": 5, "Wed": 4, "Thu": 7, "Fri": 10, "Sat": 12, "Sun": 8},
        top_engaged_spreads=["Celtic Cross", "3-Card Spread"]
    )

    sessions = [
        SessionTrackItem(
            session_id="s-201",
            seeker_id="usr-99",
            seeker_name="Sarah Jenkins",
            spread_type="Celtic Cross",
            cards_drawn=["The Star", "Wheel of Fortune"],
            created_at="2026-07-27 15:00",
            confidence=0.93,
            status="Completed"
        )
    ]

    reports = [
        ReportManageItem(
            report_id="r-201",
            seeker_name="Sarah Jenkins",
            spread_type="Celtic Cross",
            summary="Major karmic evolution.",
            reader_notes="Recommended grounding meditation.",
            status="Reviewed",
            created_at="2026-07-27 15:00"
        )
    ]

    reader_summary = TarotReaderDashboardSummary(
        reader_id="reader-uuid-555",
        reader_name="Master Reader V",
        total_sessions_overseen=20,
        spread_analytics=analytics,
        engagement_metrics=engagement,
        live_sessions_log=sessions,
        report_management_list=reports,
        last_updated=datetime.utcnow()
    )

    assert reader_summary.reader_id == "reader-uuid-555"
    assert reader_summary.total_sessions_overseen == 20
    assert len(reader_summary.spread_analytics) == 2
    assert reader_summary.engagement_metrics.active_seekers_count == 12
    assert len(reader_summary.live_sessions_log) == 1
    assert reader_summary.report_management_list[0].reader_notes == "Recommended grounding meditation."

    update_req = UpdateReportNoteRequest(reader_notes="Updated note.", status="Follow-up")
    assert update_req.reader_notes == "Updated note."
    assert update_req.status == "Follow-up"

from app.schemas.dashboard import (
    TrendSectorMetric,
    GuidanceEfficacyMetric,
    ConsultationCaseItem,
    UpdateAdvisoryNoteRequest,
    SpiritualConsultantDashboardSummary
)

def test_consultant_dashboard_schemas():
    trends = [
        TrendSectorMetric(sector_name="Career", client_count=10, momentum_score=90.0, percentage=50.0),
        TrendSectorMetric(sector_name="Emotional", client_count=10, momentum_score=85.0, percentage=50.0)
    ]

    efficacy = [
        GuidanceEfficacyMetric(subscore_name="Palm Analysis Confidence", weight_percentage=30, avg_score=92.0, impact_rating="High Precision")
    ]

    cases = [
        ConsultationCaseItem(
            case_id="c-501",
            seeker_id="usr-55",
            seeker_name="Elena Rostova",
            archetype_title="The Alchemical Visionary",
            composite_score=94.5,
            primary_focus="Career",
            advisory_notes="Root chakra grounding advised.",
            status="Active Consultation",
            last_session_date="2026-07-27"
        )
    ]

    summary = SpiritualConsultantDashboardSummary(
        consultant_id="cons-uuid-888",
        consultant_name="Master Consultant",
        total_active_clients=20,
        avg_composite_insight_score=89.4,
        trend_analysis=trends,
        guidance_effectiveness=efficacy,
        consultation_cases=cases,
        last_updated=datetime.utcnow()
    )

    assert summary.consultant_id == "cons-uuid-888"
    assert summary.total_active_clients == 20
    assert len(summary.trend_analysis) == 2
    assert summary.guidance_effectiveness[0].weight_percentage == 30
    assert summary.consultation_cases[0].advisory_notes == "Root chakra grounding advised."

    req = UpdateAdvisoryNoteRequest(advisory_notes="New prescription.", status="Milestone Achieved")
    assert req.advisory_notes == "New prescription."
    assert req.status == "Milestone Achieved"



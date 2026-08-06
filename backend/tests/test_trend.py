import pytest
from app.schemas.trend import LifeTrendAnalysisResult, TrendMetric
from app.services.llm_service import _mock_life_trend_analysis

def test_trend_schema_and_mock():
    user_info = {"name": "Test Seeker", "age_group": "25-34", "interests": ["Tarot", "Astrology"], "spiritual_goals": ["Growth"]}
    mock_data = _mock_life_trend_analysis(user_info)
    
    mock_data["user_id"] = "test-uuid-5678"
    
    trend_metrics = [TrendMetric(**m) for m in mock_data.pop("trend_monitoring")]
    mock_data["trend_monitoring"] = trend_metrics
    
    analysis = LifeTrendAnalysisResult(**mock_data)
    assert analysis.user_id == "test-uuid-5678"
    assert "Test Seeker" in analysis.life_path_analysis
    assert len(analysis.opportunity_identification) == 3
    assert len(analysis.challenge_forecasting) == 3
    assert len(analysis.trend_monitoring) == 5
    assert analysis.trend_monitoring[0].current_score == 88
    assert analysis.trend_monitoring[0].trend_direction == "Rising"

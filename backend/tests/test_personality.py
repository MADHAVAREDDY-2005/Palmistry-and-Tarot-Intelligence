import pytest
from app.schemas.personality import PersonalityProfileResult
from app.services.llm_service import _mock_personality_profile

def test_personality_schema_and_mock():
    user_info = {"name": "Test Seeker", "age_group": "25-34", "interests": ["Tarot", "Astrology"], "spiritual_goals": ["Growth"]}
    mock_data = _mock_personality_profile(user_info)
    
    # Add required user_id for schema validation
    mock_data["user_id"] = "test-uuid-1234"
    
    profile = PersonalityProfileResult(**mock_data)
    assert profile.user_id == "test-uuid-1234"
    assert "Test Seeker" in profile.archetype_title
    assert len(profile.strengths) == 3
    assert len(profile.weaknesses) == 3
    assert len(profile.behavioral_insights) == 3
    assert len(profile.development_recommendations) == 3

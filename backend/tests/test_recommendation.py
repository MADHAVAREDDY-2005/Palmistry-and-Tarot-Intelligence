import pytest
from app.schemas.recommendation import RecommendationEngineResult, ActionableRecommendation
from app.services.llm_service import generate_recommendations

def test_recommendation_engine_synthesis():
    user_info = {"name": "Test Seeker", "interests": ["Meditation", "Tarot"], "spiritual_goals": ["Clarity"]}
    past_readings = [{"id": "r1"}]
    personality_doc = {"archetype_title": "Mystic"}
    trend_doc = {"status": "Rising"}
    scoring_doc = {"overall_insight_score": 92}

    res = generate_recommendations(user_info, past_readings, personality_doc, trend_doc, scoring_doc)

    res["user_id"] = "test-uuid-8888"
    
    def _parse(key, cat):
        return [ActionableRecommendation(**item) for item in res.pop(key, [])]
        
    res["personal_growth_recommendations"] = _parse("personal_growth_recommendations", "Personal Growth")
    res["relationship_guidance"] = _parse("relationship_guidance", "Relationship Guidance")
    res["career_suggestions"] = _parse("career_suggestions", "Career Suggestions")
    res["goal_alignment_recommendations"] = _parse("goal_alignment_recommendations", "Goal Alignment")
    res["spiritual_development_insights"] = _parse("spiritual_development_insights", "Spiritual Development")
    
    model = RecommendationEngineResult(**res)
    assert model.user_id == "test-uuid-8888"
    assert len(model.personal_growth_recommendations) >= 1
    assert len(model.relationship_guidance) >= 1
    assert len(model.career_suggestions) >= 1
    assert len(model.goal_alignment_recommendations) >= 1
    assert len(model.spiritual_development_insights) >= 1
    assert len(model.daily_focus_mantra) > 10

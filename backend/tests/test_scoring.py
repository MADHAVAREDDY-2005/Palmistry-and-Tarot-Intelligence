import pytest
from app.schemas.scoring import GuidanceScoringResult, ScoringComponent
from app.services.scoring_service import calculate_guidance_score

def test_scoring_mathematical_model():
    user_info = {"name": "Test Seeker", "interests": ["Meditation", "Tarot"], "spiritual_goals": ["Clarity"]}
    tarot_readings = [{"id": "1"}, {"id": "2"}]
    palm_readings = [{"id": "p1"}]
    personality_doc = {"archetype": "Mystic"}
    trend_doc = {"status": "Rising"}

    res = calculate_guidance_score(user_info, tarot_readings, palm_readings, personality_doc, trend_doc)

    res["user_id"] = "test-uuid-9999"
    
    components = [ScoringComponent(**c) for c in res.pop("components")]
    res["components"] = components
    
    model = GuidanceScoringResult(**res)
    assert model.user_id == "test-uuid-9999"
    assert len(model.components) == 5
    
    # Verify exact sum of weighted contributions equals overall score
    calc_sum = sum(c.weighted_contribution for c in model.components)
    assert round(calc_sum, 1) == model.overall_insight_score
    
    # Verify weights sum to 1.0 (100%)
    weight_sum = sum(c.weight for c in model.components)
    assert round(weight_sum, 2) == 1.00
    
    # Verify 4 sub-scores are within 0-100 bounds
    assert 0.0 <= model.personality_alignment_score <= 100.0
    assert 0.0 <= model.reading_confidence_score <= 100.0
    assert 0.0 <= model.guidance_relevance_score <= 100.0
    assert 0.0 <= model.self_development_score <= 100.0

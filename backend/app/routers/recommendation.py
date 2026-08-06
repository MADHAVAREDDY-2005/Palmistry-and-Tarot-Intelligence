import logging
from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from typing import List

from app.database import get_mongo, get_db
from app.middleware.auth_middleware import require_user
from app.models.user import User
from app.schemas.recommendation import RecommendationEngineResult, ActionableRecommendation
from app.services.llm_service import generate_recommendations

router = APIRouter()
logger = logging.getLogger(__name__)

async def _generate_recommendation_logic(current_user: User, mongo_db) -> RecommendationEngineResult:
    past_readings = []
    try:
        t_cur = mongo_db.tarot_readings.find({"user_id": str(current_user.id)}).limit(3)
        async for doc in t_cur:
            past_readings.append(doc)
    except Exception as e:
        logger.warning(f"Error fetching readings for recommendations: {e}")

    personality_doc = None
    trend_doc = None
    scoring_doc = None
    try:
        personality_doc = await mongo_db.personality_profiles.find_one({"user_id": str(current_user.id)})
        trend_doc = await mongo_db.life_trends.find_one({"user_id": str(current_user.id)})
        scoring_doc = await mongo_db.guidance_scores.find_one({"user_id": str(current_user.id)})
    except Exception as e:
        logger.warning(f"Error fetching profiles for recommendations: {e}")

    user_info = {
        "name": current_user.name,
        "age_group": current_user.age_group,
        "interests": current_user.interests or [],
        "spiritual_goals": current_user.spiritual_goals or []
    }

    raw_res = generate_recommendations(user_info, past_readings, personality_doc, trend_doc, scoring_doc)

    def _parse_list(key: str, default_cat: str) -> List[ActionableRecommendation]:
        out = []
        for item in raw_res.get(key, []):
            try:
                if "category" not in item:
                    item["category"] = default_cat
                out.append(ActionableRecommendation(**item))
            except Exception as e:
                logger.warning(f"Skipping malformed recommendation in {key}: {item}, error: {e}")
        return out

    result = RecommendationEngineResult(
        user_id=str(current_user.id),
        personal_growth_recommendations=_parse_list("personal_growth_recommendations", "Personal Growth"),
        relationship_guidance=_parse_list("relationship_guidance", "Relationship Guidance"),
        career_suggestions=_parse_list("career_suggestions", "Career Suggestions"),
        goal_alignment_recommendations=_parse_list("goal_alignment_recommendations", "Goal Alignment"),
        spiritual_development_insights=_parse_list("spiritual_development_insights", "Spiritual Development"),
        daily_focus_mantra=raw_res.get("daily_focus_mantra", "I trust my intuition and step boldly into my evolutionary path."),
        created_at=datetime.utcnow()
    )

    try:
        doc_dict = result.model_dump()
        await mongo_db.recommendations.replace_one(
            {"user_id": str(current_user.id)},
            doc_dict,
            upsert=True
        )
    except Exception as e:
        logger.warning(f"Could not save recommendations to MongoDB: {e}")

    return result

@router.get("/me", response_model=RecommendationEngineResult)
async def get_my_recommendations(
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Retrieve current user's actionable recommendation suite, generating if missing."""
    try:
        doc = await mongo_db.recommendations.find_one({"user_id": str(current_user.id)})
        if doc:
            doc.pop("_id", None)
            return RecommendationEngineResult(**doc)
    except Exception as e:
        logger.warning(f"Error fetching recommendations from MongoDB, will generate fresh: {e}")

    return await _generate_recommendation_logic(current_user, mongo_db)

@router.post("/generate", response_model=RecommendationEngineResult)
async def generate_my_recommendations(
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Trigger fresh AI synthesis of actionable recommendations across 5 domains."""
    return await _generate_recommendation_logic(current_user, mongo_db)

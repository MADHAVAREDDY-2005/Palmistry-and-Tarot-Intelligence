import logging
from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from sqlalchemy.orm import Session

from app.database import get_mongo, get_db
from app.middleware.auth_middleware import require_user
from app.models.user import User
from app.schemas.scoring import GuidanceScoringResult, ScoringComponent
from app.services.scoring_service import calculate_guidance_score

router = APIRouter()
logger = logging.getLogger(__name__)

async def _calculate_score_logic(current_user: User, mongo_db) -> GuidanceScoringResult:
    # 1. Fetch readings and profiles from Mongo
    tarot_readings = []
    palm_readings = []
    try:
        t_cur = mongo_db.tarot_readings.find({"user_id": str(current_user.id)}).limit(5)
        async for doc in t_cur:
            tarot_readings.append(doc)
        p_cur = mongo_db.palm_readings.find({"user_id": str(current_user.id)}).limit(3)
        async for doc in p_cur:
            palm_readings.append(doc)
    except Exception as e:
        logger.warning(f"Error fetching readings for scoring: {e}")

    personality_doc = None
    trend_doc = None
    try:
        personality_doc = await mongo_db.personality_profiles.find_one({"user_id": str(current_user.id)})
        trend_doc = await mongo_db.life_trends.find_one({"user_id": str(current_user.id)})
    except Exception as e:
        logger.warning(f"Error fetching profiles for scoring: {e}")

    user_info = {
        "name": current_user.name,
        "age_group": current_user.age_group,
        "interests": current_user.interests or [],
        "spiritual_goals": current_user.spiritual_goals or []
    }

    raw_res = calculate_guidance_score(user_info, tarot_readings, palm_readings, personality_doc, trend_doc)

    components = []
    for comp in raw_res.get("components", []):
        try:
            components.append(ScoringComponent(**comp))
        except Exception as e:
            logger.warning(f"Skipping malformed scoring component: {comp}, error: {e}")

    result = GuidanceScoringResult(
        user_id=str(current_user.id),
        overall_insight_score=raw_res.get("overall_insight_score", 85.0),
        personality_alignment_score=raw_res.get("personality_alignment_score", 85.0),
        reading_confidence_score=raw_res.get("reading_confidence_score", 85.0),
        guidance_relevance_score=raw_res.get("guidance_relevance_score", 85.0),
        self_development_score=raw_res.get("self_development_score", 85.0),
        components=components,
        summary_interpretation=raw_res.get("summary_interpretation", "High insight alignment."),
        created_at=datetime.utcnow()
    )

    try:
        doc_dict = result.model_dump()
        await mongo_db.guidance_scores.replace_one(
            {"user_id": str(current_user.id)},
            doc_dict,
            upsert=True
        )
    except Exception as e:
        logger.warning(f"Could not save guidance score to MongoDB: {e}")

    return result

@router.get("/me", response_model=GuidanceScoringResult)
async def get_my_guidance_score(
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Fetch user's current spiritual guidance score, calculating if not present."""
    try:
        doc = await mongo_db.guidance_scores.find_one({"user_id": str(current_user.id)})
        if doc:
            doc.pop("_id", None)
            return GuidanceScoringResult(**doc)
    except Exception as e:
        logger.warning(f"Error fetching score from MongoDB, will calculate fresh: {e}")

    return await _calculate_score_logic(current_user, mongo_db)

@router.post("/calculate", response_model=GuidanceScoringResult)
async def calculate_my_guidance_score(
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Trigger a fresh mathematical calculation and AI synthesis of the user's guidance score."""
    return await _calculate_score_logic(current_user, mongo_db)

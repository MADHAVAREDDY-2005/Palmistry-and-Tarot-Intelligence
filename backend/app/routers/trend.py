import logging
from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from sqlalchemy.orm import Session

from app.database import get_mongo, get_db
from app.middleware.auth_middleware import require_user
from app.models.user import User
from app.schemas.trend import LifeTrendAnalysisResult, TrendMetric
from app.services.llm_service import generate_life_trend_analysis

router = APIRouter()
logger = logging.getLogger(__name__)

async def _generate_trend_logic(current_user: User, mongo_db) -> LifeTrendAnalysisResult:
    # 1. Fetch recent readings from Mongo
    past_readings = []
    try:
        tarot_cursor = mongo_db.tarot_readings.find({"user_id": str(current_user.id)}).sort("created_at", -1).limit(3)
        async for doc in tarot_cursor:
            past_readings.append(doc)
            
        palm_cursor = mongo_db.palm_readings.find({"user_id": str(current_user.id)}).sort("created_at", -1).limit(2)
        async for doc in palm_cursor:
            past_readings.append(doc)
    except Exception as e:
        logger.warning(f"Could not fetch past readings for trend analysis: {e}")

    # 2. Fetch recent personality profile if available
    personality_profile = None
    try:
        p_doc = await mongo_db.personality_profiles.find_one({"user_id": str(current_user.id)})
        if p_doc:
            personality_profile = p_doc
    except Exception as e:
        logger.warning(f"Could not fetch personality profile for trend analysis: {e}")

    # 3. Build user_info dict
    user_info = {
        "name": current_user.name,
        "age_group": current_user.age_group,
        "interests": current_user.interests or [],
        "spiritual_goals": current_user.spiritual_goals or [],
        "reading_preferences": current_user.reading_preferences or {}
    }

    # 4. Call LLM
    llm_result = generate_life_trend_analysis(user_info, past_readings, personality_profile)

    # 5. Construct LifeTrendAnalysisResult
    trend_metrics = []
    for m in llm_result.get("trend_monitoring", []):
        try:
            trend_metrics.append(TrendMetric(**m))
        except Exception as e:
            logger.warning(f"Skipping malformed trend metric: {m}, error: {e}")

    trend_result = LifeTrendAnalysisResult(
        user_id=str(current_user.id),
        life_path_analysis=llm_result.get("life_path_analysis", "Evaluating life trajectory."),
        opportunity_identification=llm_result.get("opportunity_identification", []),
        challenge_forecasting=llm_result.get("challenge_forecasting", []),
        trend_monitoring=trend_metrics,
        growth_potential_assessment=llm_result.get("growth_potential_assessment", "High growth potential."),
        created_at=datetime.utcnow()
    )

    # 6. Upsert into MongoDB
    try:
        doc_dict = trend_result.model_dump()
        await mongo_db.life_trends.replace_one(
            {"user_id": str(current_user.id)},
            doc_dict,
            upsert=True
        )
    except Exception as e:
        logger.warning(f"Could not save life trend analysis to MongoDB: {e}")

    return trend_result

@router.get("/me", response_model=LifeTrendAnalysisResult)
async def get_my_life_trends(
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Fetch user's current life trend analysis, generating if not present."""
    try:
        doc = await mongo_db.life_trends.find_one({"user_id": str(current_user.id)})
        if doc:
            doc.pop("_id", None)
            return LifeTrendAnalysisResult(**doc)
    except Exception as e:
        logger.warning(f"Error fetching trend from MongoDB, will generate fresh: {e}")

    # Generate if not found
    return await _generate_trend_logic(current_user, mongo_db)

@router.post("/generate", response_model=LifeTrendAnalysisResult)
async def generate_my_life_trends(
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Trigger a fresh AI synthesis of the user's life trends."""
    return await _generate_trend_logic(current_user, mongo_db)

import logging
from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from sqlalchemy.orm import Session

from app.database import get_mongo, get_db
from app.middleware.auth_middleware import require_user
from app.models.user import User
from app.schemas.personality import PersonalityProfileResult
from app.services.llm_service import generate_personality_profile

router = APIRouter()
logger = logging.getLogger(__name__)

async def _generate_profile_logic(current_user: User, mongo_db) -> PersonalityProfileResult:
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
        logger.warning(f"Could not fetch past readings for personality synthesis: {e}")

    # 2. Build user_info dict
    user_info = {
        "name": current_user.name,
        "age_group": current_user.age_group,
        "interests": current_user.interests or [],
        "spiritual_goals": current_user.spiritual_goals or [],
        "reading_preferences": current_user.reading_preferences or {}
    }

    # 3. Call LLM
    llm_result = generate_personality_profile(user_info, past_readings)

    # 4. Construct PersonalityProfileResult
    profile_result = PersonalityProfileResult(
        user_id=str(current_user.id),
        personality_type=llm_result.get("personality_type", "The Intuitive Seeker"),
        archetype_title=llm_result.get("archetype_title", f"The Seeker ({current_user.name})"),
        overview=llm_result.get("overview", "An evolving spiritual personality."),
        strengths=llm_result.get("strengths", []),
        weaknesses=llm_result.get("weaknesses", []),
        behavioral_insights=llm_result.get("behavioral_insights", []),
        development_recommendations=llm_result.get("development_recommendations", []),
        created_at=datetime.utcnow()
    )

    # 5. Upsert into MongoDB
    try:
        doc_dict = profile_result.model_dump()
        await mongo_db.personality_profiles.replace_one(
            {"user_id": str(current_user.id)},
            doc_dict,
            upsert=True
        )
    except Exception as e:
        logger.warning(f"Could not save personality profile to MongoDB: {e}")

    return profile_result

@router.get("/me", response_model=PersonalityProfileResult)
async def get_my_personality_profile(
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Fetch user's current personality intelligence profile, generating if not present."""
    try:
        doc = await mongo_db.personality_profiles.find_one({"user_id": str(current_user.id)})
        if doc:
            doc.pop("_id", None)
            return PersonalityProfileResult(**doc)
    except Exception as e:
        logger.warning(f"Error fetching from MongoDB, will generate fresh: {e}")

    # Generate if not found
    return await _generate_profile_logic(current_user, mongo_db)

@router.post("/generate", response_model=PersonalityProfileResult)
async def generate_my_personality_profile(
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Trigger a fresh AI synthesis of the user's personality profile."""
    return await _generate_profile_logic(current_user, mongo_db)

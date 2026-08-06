import uuid
from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from sqlalchemy.orm import Session
import logging

from app.database import get_mongo, get_db
from app.middleware.auth_middleware import require_user
from app.models.user import User
from app.models.reading_session import ReadingSession, SessionTypeEnum
from app.schemas.tarot import TarotSpreadDefinition, TarotReadingResult
from app.services.tarot_service import tarot_engine
from app.services.llm_service import synthesize_tarot_reading

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/spreads", response_model=list[TarotSpreadDefinition])
async def get_tarot_spreads():
    """Return all available tarot spreads."""
    return tarot_engine.get_spreads()

@router.post("/draw/{spread_id}", response_model=TarotReadingResult)
async def draw_tarot_cards(
    spread_id: str,
    current_user: User = Depends(require_user),
    db: Session = Depends(get_db),
    mongo_db = Depends(get_mongo)
):
    """Draw cards for a specific spread and save the reading."""
    try:
        drawn_cards = tarot_engine.draw_spread(spread_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
        
    spreads = tarot_engine.get_spreads()
    spread = next((s for s in spreads if s.id == spread_id), None)
    
    drawn_dicts = [d.model_dump() for d in drawn_cards]
    llm_result = synthesize_tarot_reading(drawn_dicts, spread.name, spread.description)
        
    # Create PostgreSQL session record
    session_id_obj = uuid.uuid4()
    session_id = str(session_id_obj)
    
    pg_session = ReadingSession(
        id=session_id_obj,
        user_id=current_user.id,
        type=SessionTypeEnum.TAROT,
        status="COMPLETED",
        insight_score=95.0
    )
    db.add(pg_session)
    db.commit()

    # Create MongoDB document
    reading_result = TarotReadingResult(
        session_id=session_id,
        user_id=str(current_user.id),
        spread_type=spread_id,
        cards=drawn_cards,
        report=llm_result.get("report"),
        insights=llm_result.get("insights"),
        created_at=datetime.utcnow()
    )
    
    try:
        # Convert to dict for MongoDB
        result_dict = reading_result.model_dump()
        await mongo_db.tarot_readings.insert_one(result_dict)
    except Exception as e:
        logger.warning(f"Could not save tarot reading to MongoDB. Error: {e}")
        
    return reading_result

@router.get("/readings/{session_id}", response_model=TarotReadingResult)
async def get_tarot_reading(
    session_id: str,
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Fetch a past tarot reading."""
    try:
        doc = await mongo_db.tarot_readings.find_one({"session_id": session_id, "user_id": str(current_user.id)})
        if not doc:
             raise HTTPException(status_code=404, detail="Reading not found.")
        return TarotReadingResult(**doc)
    except Exception as e:
        logger.error(f"MongoDB Error: {e}")
        raise HTTPException(status_code=503, detail="Database connection error.")

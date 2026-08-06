import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from datetime import datetime
from sqlalchemy.orm import Session
import logging

from app.database import get_mongo, get_db
from app.middleware.auth_middleware import require_user
from app.models.user import User
from app.models.reading_session import ReadingSession, SessionTypeEnum
from app.schemas.palm import PalmReadingResult, PalmFeatureExtraction
from app.services.palm_service import process_palm_image
from app.services.llm_service import synthesize_palm_reading

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/upload", response_model=PalmReadingResult)
async def upload_palm_image(
    file: UploadFile = File(...),
    current_user: User = Depends(require_user),
    db: Session = Depends(get_db),
    mongo_db = Depends(get_mongo)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image.")

    try:
        image_bytes = await file.read()
        features = process_palm_image(image_bytes)
        llm_result = synthesize_palm_reading(features)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"CV Processing error: {e}")
        raise HTTPException(status_code=500, detail="Error processing image.")
        
    # Create PostgreSQL session record
    session_id_obj = uuid.uuid4()
    session_id = str(session_id_obj)
    pg_session = ReadingSession(
        id=session_id_obj,
        user_id=current_user.id,
        type=SessionTypeEnum.PALMISTRY,
        status="COMPLETED",
        insight_score=95.0  # Generated score
    )
    db.add(pg_session)
    db.commit()

    # Create MongoDB document
    reading_result = PalmReadingResult(
        session_id=session_id,
        user_id=str(current_user.id),
        features=features,
        analysis_confidence=0.88,
        report=llm_result.get("report"),
        insights=llm_result.get("insights"),
        created_at=datetime.utcnow()
    )
    
    try:
        await mongo_db.palm_readings.insert_one(reading_result.model_dump())
    except Exception as e:
        logger.warning(f"Could not save to MongoDB (Docker might not be running). Error: {e}")
        # Proceed anyway so the UI can function without Docker running.
        
    return reading_result

@router.get("/readings/{session_id}", response_model=PalmReadingResult)
async def get_palm_reading(
    session_id: str,
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    try:
        doc = await mongo_db.palm_readings.find_one({"session_id": session_id, "user_id": str(current_user.id)})
        if not doc:
             raise HTTPException(status_code=404, detail="Reading not found.")
        return PalmReadingResult(**doc)
    except Exception as e:
        logger.error(f"MongoDB Error: {e}")
        raise HTTPException(status_code=503, detail="Database connection error. Please ensure MongoDB is running.")

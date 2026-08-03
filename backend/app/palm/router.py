import os
import shutil
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import PalmReading, User
from .service import PalmService

router = APIRouter(
    prefix="/palm",
    tags=["Palm Analysis"]
)

UPLOAD_FOLDER = "uploads/palms"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

service = PalmService()


@router.post("/analyze")
async def analyze_palm(
    file: UploadFile = File(...),
    email: str | None = Form(None),  # kept for backward compatibility, not trusted
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ext = os.path.splitext(file.filename)[1] or ".jpg"
    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(UPLOAD_FOLDER, unique_name)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Always use the authenticated user's own email - never trust the client-supplied one.
    result = service.analyze(file_path, db, current_user.email)

    if not result.get("success"):
        raise HTTPException(status_code=422, detail=result.get("message", "Analysis failed."))

    return result


@router.get("/history/{email}")
def palm_history(
    email: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "Administrator" and current_user.email.lower() != email.lower():
        raise HTTPException(status_code=403, detail="You can only view your own history.")

    return service.get_history(db, email)


@router.get("/reading/{reading_id}")
def palm_reading(
    reading_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reading = db.query(PalmReading).filter(PalmReading.id == reading_id).first()

    if reading is None:
        raise HTTPException(status_code=404, detail="Reading not found.")

    if current_user.role != "Administrator" and reading.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only view your own readings.")

    return service.get_reading(db, reading_id)
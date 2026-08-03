from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import TarotReading, User
from .schemas import TarotDrawRequest
from .service import TarotService

router = APIRouter(
    prefix="/tarot",
    tags=["Tarot Reading"]
)

service = TarotService()


@router.get("/spreads")
def get_spreads():
    return service.get_spreads()


@router.get("/history/{email}")
def tarot_history(
    email: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "Administrator" and current_user.email.lower() != email.lower():
        raise HTTPException(status_code=403, detail="You can only view your own history.")

    return service.get_history(db, email)


@router.get("/reading/{reading_id}")
def tarot_reading(
    reading_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reading = db.query(TarotReading).filter(TarotReading.id == reading_id).first()

    if reading is None:
        raise HTTPException(status_code=404, detail="Reading not found.")

    if current_user.role != "Administrator" and reading.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only view your own readings.")

    return service.get_reading(db, reading_id)


@router.post("/reading")
def draw_reading(
    payload: TarotDrawRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Always use the authenticated user's own email - never trust the client-supplied one.
    result = service.draw_reading(payload.spread_key, db, current_user.email, payload.intention)

    if not result.get("success"):
        raise HTTPException(status_code=422, detail=result.get("message", "Reading failed."))

    return result
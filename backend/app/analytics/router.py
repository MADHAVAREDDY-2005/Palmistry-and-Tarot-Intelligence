from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import User
from .service import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["analytics"])


def require_tarot_reader(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in ("Tarot Reader", "Administrator"):
        raise HTTPException(status_code=403, detail="Tarot Reader access required.")
    return current_user


def require_consultant(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in ("Spiritual Consultant", "Administrator"):
        raise HTTPException(status_code=403, detail="Spiritual Consultant access required.")
    return current_user


@router.get("/tarot-reader")
def get_tarot_reader_overview(
    db: Session = Depends(get_db),
    _user: User = Depends(require_tarot_reader),
):
    return AnalyticsService(db).get_tarot_reader_overview()


@router.get("/consultant")
def get_consultant_overview(
    db: Session = Depends(get_db),
    _user: User = Depends(require_consultant),
):
    return AnalyticsService(db).get_consultant_overview()
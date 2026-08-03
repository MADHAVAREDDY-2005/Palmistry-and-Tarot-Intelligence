from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import User
from .service import InsightsService

router = APIRouter(
    prefix="/insights",
    tags=["Personalized Insights"]
)

service = InsightsService()


@router.get("/dashboard/{email}")
def get_dashboard(
    email: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "Administrator" and current_user.email.lower() != email.lower():
        raise HTTPException(status_code=403, detail="You can only view your own insights.")

    result = service.get_dashboard(db, email)

    if not result.get("success"):
        raise HTTPException(status_code=404, detail=result.get("message", "Could not load insights."))

    return result
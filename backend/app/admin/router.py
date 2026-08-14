from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import User
from .service import AdminService

router = APIRouter(prefix="/admin", tags=["admin"])


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "Administrator":
        raise HTTPException(status_code=403, detail="Administrator access required.")
    return current_user


@router.get("/overview")
def get_overview(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    return AdminService(db).get_overview()


@router.get("/users")
def get_users(
    limit: int = 100,
    offset: int = 0,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    return AdminService(db).get_users(limit=limit, offset=offset)
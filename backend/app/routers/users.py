from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from typing import List
from app.schemas.user import UserResponse, UserUpdate
from app.schemas.reading_session import ReadingSessionResponse
from app.models.user import User
from app.middleware.auth_middleware import get_current_user, require_user
from app.services.user_service import update_user

router = APIRouter()

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(require_user)):
    return current_user

@router.put("/me", response_model=UserResponse)
def update_me(user_update: UserUpdate, current_user: User = Depends(require_user), db: Session = Depends(get_db)):
    updated_user = update_user(db, str(current_user.id), user_update)
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found")
    return updated_user

@router.get("/me/sessions", response_model=List[ReadingSessionResponse])
def get_my_sessions(current_user: User = Depends(require_user), db: Session = Depends(get_db)):
    from app.models.reading_session import ReadingSession
    sessions = db.query(ReadingSession).filter(ReadingSession.user_id == current_user.id).all()
    return sessions

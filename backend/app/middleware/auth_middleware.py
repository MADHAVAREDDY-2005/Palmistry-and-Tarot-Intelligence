from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.auth_service import decode_access_token
from app.services.user_service import get_user_by_email
from app.models.user import User, RoleEnum

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    payload = decode_access_token(token)
    email: str = payload.get("email")
    if email is None:
        raise credentials_exception
        
    user = get_user_by_email(db, email=email)
    if user is None:
        raise credentials_exception
        
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
        
    return user

def require_user(current_user: User = Depends(get_current_user)):
    return current_user

def require_user_dashboard(current_user: User = Depends(get_current_user)):
    if current_user.role not in [RoleEnum.USER, RoleEnum.ADMINISTRATOR]:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return current_user

def require_tarot_reader(current_user: User = Depends(get_current_user)):
    if current_user.role not in [RoleEnum.TAROT_READER, RoleEnum.ADMINISTRATOR]:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return current_user

def require_consultant(current_user: User = Depends(get_current_user)):
    if current_user.role not in [RoleEnum.SPIRITUAL_CONSULTANT, RoleEnum.ADMINISTRATOR]:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return current_user

def require_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != RoleEnum.ADMINISTRATOR:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return current_user

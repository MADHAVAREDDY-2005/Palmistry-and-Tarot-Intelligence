from sqlalchemy.orm import Session
from app.models.user import User, RoleEnum
from app.schemas.user import UserCreate, UserUpdate
from app.services.auth_service import get_password_hash

def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.email == email).first()

def get_user_by_id(db: Session, user_id: str):
    return db.query(User).filter(User.id == user_id).first()

def create_user(db: Session, user: UserCreate):
    hashed_password = get_password_hash(user.password)
    # Security check: Prevent public registration as Administrator
    assigned_role = user.role or RoleEnum.USER
    if assigned_role == RoleEnum.ADMINISTRATOR:
        assigned_role = RoleEnum.USER

    db_user = User(
        email=user.email,
        name=user.name,
        password_hash=hashed_password,
        age_group=user.age_group,
        interests=user.interests,
        spiritual_goals=user.spiritual_goals,
        reading_preferences=user.reading_preferences.model_dump() if user.reading_preferences else {},
        role=assigned_role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user(db: Session, user_id: str, user_update: UserUpdate):
    db_user = get_user_by_id(db, user_id)
    if not db_user:
        return None
    
    update_data = user_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_user, key, value)
        
    db.commit()
    db.refresh(db_user)
    return db_user

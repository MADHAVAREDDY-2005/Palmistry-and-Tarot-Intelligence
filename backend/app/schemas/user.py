from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID
from app.models.user import RoleEnum

class ReadingPreferences(BaseModel):
    preferred_deck: Optional[str] = "Rider-Waite"
    reading_frequency: Optional[str] = "Weekly"
    focus_areas: Optional[List[str]] = []

class UserBase(BaseModel):
    email: EmailStr
    name: str
    age_group: Optional[str] = None
    interests: Optional[List[str]] = []
    spiritual_goals: Optional[List[str]] = []
    reading_preferences: Optional[ReadingPreferences] = ReadingPreferences()
    role: Optional[RoleEnum] = RoleEnum.USER

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    age_group: Optional[str] = None
    interests: Optional[List[str]] = None
    spiritual_goals: Optional[List[str]] = None
    reading_preferences: Optional[ReadingPreferences] = None

class UserResponse(UserBase):
    id: UUID
    role: RoleEnum
    is_active: bool
    is_verified: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

import uuid
from sqlalchemy import Column, String, Boolean, DateTime, Enum as SQLEnum
import sqlalchemy.types as types
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

from app.database import Base

# Custom type decorator to use JSONB for Postgres and JSON for SQLite
class PortableJSON(types.TypeDecorator):
    impl = types.JSON
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == 'postgresql':
            return dialect.type_descriptor(JSONB())
        else:
            return dialect.type_descriptor(types.JSON())

class RoleEnum(str, enum.Enum):
    USER = "USER"
    TAROT_READER = "TAROT_READER"
    SPIRITUAL_CONSULTANT = "SPIRITUAL_CONSULTANT"
    ADMINISTRATOR = "ADMINISTRATOR"

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    name = Column(String, nullable=False)
    age_group = Column(String, nullable=True)
    role = Column(SQLEnum(RoleEnum), default=RoleEnum.USER, nullable=False)
    
    # Using PortableJSON for cross-database compatibility (Postgres in prod, SQLite in tests)
    interests = Column(PortableJSON, default=list)
    spiritual_goals = Column(PortableJSON, default=list)
    reading_preferences = Column(PortableJSON, default=dict)
    
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    reading_sessions = relationship("ReadingSession", back_populates="user", cascade="all, delete-orphan")

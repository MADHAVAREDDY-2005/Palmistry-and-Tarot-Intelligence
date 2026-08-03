from sqlalchemy import Column, Integer, String, TIMESTAMP, Boolean
from sqlalchemy.sql import func
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String, nullable=False)

    email = Column(String, unique=True, nullable=False)

    password = Column(String, nullable=False)

    role = Column(String, nullable=False)

    is_verified = Column(Boolean, nullable=False, server_default="false")

    verification_code = Column(String, nullable=True)

    verification_code_expires_at = Column(TIMESTAMP(timezone=True), nullable=True)

    phone = Column(String, nullable=True)

    gender = Column(String, nullable=True)

    date_of_birth = Column(String, nullable=True)

    birth_time = Column(String, nullable=True)

    birth_place = Column(String, nullable=True)

    dominant_hand = Column(String, nullable=True)

    life_focus = Column(String, nullable=True)

    reading_style = Column(String, nullable=True)

    created_at = Column(
        TIMESTAMP(timezone=True),
        server_default=func.now()
    )

from sqlalchemy import ForeignKey, Float
from sqlalchemy.orm import relationship


class PalmReading(Base):
    __tablename__ = "palm_readings"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"))

    image_path = Column(String, nullable=False)

    life_line = Column(String)

    head_line = Column(String)

    heart_line = Column(String)

    fate_line = Column(String)

    sun_line = Column(String)

    palm_shape = Column(String)

    finger_structure = Column(String)

    confidence = Column(Float)

    summary = Column(String)

    # Raw line-detection metrics (JSON string) - kept for debugging/re-analysis
    features = Column(String, nullable=True)

    # Structured AI-generated insights (JSON string): personality, relationships,
    # career, finance, health, personal_growth, life_opportunities
    insights = Column(String, nullable=True)

    created_at = Column(
        TIMESTAMP(timezone=True),
        server_default=func.now()
    )

    user = relationship("User")

class TarotReading(Base):
    __tablename__ = "tarot_readings"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"))

    spread_key = Column(String, nullable=False)

    spread_name = Column(String, nullable=False)

    # Per-position card results (JSON string): list of {position_key,
    # position_label, card_name, arcana, suit, reversed, meaning}
    cards = Column(String, nullable=True)

    confidence = Column(Float)

    summary = Column(String)

    # Structured insights (JSON string), same category shape as PalmReading
    insights = Column(String, nullable=True)

    created_at = Column(
        TIMESTAMP(timezone=True),
        server_default=func.now()
    )

    user = relationship("User")
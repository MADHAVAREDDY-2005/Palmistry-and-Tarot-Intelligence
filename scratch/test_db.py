import traceback
from app.database import SessionLocal
from app.schemas.user import UserCreate
from app.services.user_service import create_user

db = SessionLocal()
user_data = UserCreate(
    email="test3@test.com",
    name="Test User",
    password="password",
    age_group="25-34",
    interests=["Tarot"],
    spiritual_goals=["Self-discovery"],
    role="USER"
)

try:
    print("Attempting to create user...")
    user = create_user(db, user_data)
    print(f"Success! User ID: {user.id}")
except Exception as e:
    print("FAILED!")
    traceback.print_exc()
finally:
    db.close()

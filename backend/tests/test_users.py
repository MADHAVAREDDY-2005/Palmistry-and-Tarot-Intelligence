import pytest
from app.models.reading_session import ReadingSession, SessionTypeEnum
from app.models.user import User, RoleEnum
from app.services.auth_service import create_access_token
from tests.conftest import TestingSessionLocal
from app.schemas.user import ReadingPreferences

@pytest.fixture
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

@pytest.fixture
def test_user(db_session):
    existing = db_session.query(User).filter_by(email="test_user@example.com").first()
    if existing:
        return existing
    user = User(
        email="test_user@example.com",
        password_hash="fakehash",
        name="Test User",
        role=RoleEnum.USER,
        reading_preferences=ReadingPreferences().model_dump()
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user

@pytest.fixture
def test_user_token(test_user):
    return create_access_token(data={"email": test_user.email, "role": test_user.role.value})

def test_get_me(client, test_user_token):
    response = client.get("/api/users/me", headers={"Authorization": f"Bearer {test_user_token}"})
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "test_user@example.com"
    assert "reading_preferences" in data

def test_get_my_sessions_empty(client, test_user_token):
    response = client.get("/api/users/me/sessions", headers={"Authorization": f"Bearer {test_user_token}"})
    assert response.status_code == 200
    assert response.json() == []

def test_get_my_sessions_with_data(client, db_session, test_user, test_user_token):
    session = ReadingSession(user_id=test_user.id, type=SessionTypeEnum.TAROT, status="COMPLETED")
    db_session.add(session)
    db_session.commit()

    response = client.get("/api/users/me/sessions", headers={"Authorization": f"Bearer {test_user_token}"})
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["type"] == "TAROT"

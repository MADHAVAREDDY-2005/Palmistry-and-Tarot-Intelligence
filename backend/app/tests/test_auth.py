"""
Tests for the authentication flow: register -> verify email -> login ->
access a protected endpoint. Also checks that access control actually
blocks what it should.
"""

from app.models import User


def _register(client, email="test@example.com", role="User"):
    return client.post(
        "/register",
        json={
            "full_name": "Test User",
            "email": email,
            "password": "SuperSecret123",
            "role": role,
        },
    )


def test_register_creates_unverified_user(client, db_session):
    response = _register(client)
    assert response.status_code == 200
    assert "email" in response.json()

    user = db_session.query(User).filter(User.email == "test@example.com").first()
    assert user is not None
    assert user.is_verified is False
    assert user.verification_code is not None


def test_register_duplicate_email_fails(client):
    _register(client)
    response = _register(client)
    assert response.status_code == 400


def test_login_before_verification_is_rejected(client):
    _register(client)

    response = client.post(
        "/login",
        json={"email": "test@example.com", "password": "SuperSecret123", "role": "User"},
    )
    assert response.status_code == 403


def test_full_register_verify_login_flow(client, db_session):
    _register(client)

    user = db_session.query(User).filter(User.email == "test@example.com").first()
    code = user.verification_code

    verify_response = client.post(
        "/verify-email", json={"email": "test@example.com", "code": code}
    )
    assert verify_response.status_code == 200

    login_response = client.post(
        "/login",
        json={"email": "test@example.com", "password": "SuperSecret123", "role": "User"},
    )
    assert login_response.status_code == 200
    body = login_response.json()
    assert "access_token" in body
    assert body["role"] == "User"


def test_verify_email_wrong_code_fails(client, db_session):
    _register(client)
    response = client.post(
        "/verify-email", json={"email": "test@example.com", "code": "000000"}
    )
    assert response.status_code == 400


def test_login_wrong_role_is_rejected(client, db_session):
    _register(client, role="User")
    user = db_session.query(User).filter(User.email == "test@example.com").first()
    user.is_verified = True
    db_session.commit()

    response = client.post(
        "/login",
        json={"email": "test@example.com", "password": "SuperSecret123", "role": "Administrator"},
    )
    assert response.status_code == 400


def test_protected_endpoint_requires_token(client):
    response = client.get("/palm/history/test@example.com")
    assert response.status_code == 401


def test_user_cannot_view_another_users_history(client, db_session):
    _register(client, email="usera@example.com")
    user_a = db_session.query(User).filter(User.email == "usera@example.com").first()
    user_a.is_verified = True
    db_session.commit()

    login_response = client.post(
        "/login",
        json={"email": "usera@example.com", "password": "SuperSecret123", "role": "User"},
    )
    token = login_response.json()["access_token"]

    response = client.get(
        "/palm/history/userb@example.com",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 403


def test_admin_endpoint_blocks_regular_user(client, db_session):
    _register(client, email="regular@example.com", role="User")
    user = db_session.query(User).filter(User.email == "regular@example.com").first()
    user.is_verified = True
    db_session.commit()

    login_response = client.post(
        "/login",
        json={"email": "regular@example.com", "password": "SuperSecret123", "role": "User"},
    )
    token = login_response.json()["access_token"]

    response = client.get(
        "/admin/overview",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 403
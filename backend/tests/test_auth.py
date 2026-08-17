def test_register_user(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "test@example.com", "password": "password123", "name": "Test User"}
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "test@example.com"
    assert "id" in data

def test_login_user(client):
    # First register
    client.post(
        "/api/auth/register",
        json={"email": "login@example.com", "password": "password123", "name": "Login User"}
    )
    
    # Then login
    response = client.post(
        "/api/auth/login",
        data={"username": "login@example.com", "password": "password123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_get_current_user_profile(client):
    client.post(
        "/api/auth/register",
        json={"email": "profile@example.com", "password": "password123", "name": "Profile User"}
    )
    login_res = client.post(
        "/api/auth/login",
        data={"username": "profile@example.com", "password": "password123"}
    )
    token = login_res.json()["access_token"]
    
    response = client.get(
        "/api/users/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert response.json()["email"] == "profile@example.com"

from unittest.mock import patch

def test_google_oauth_mock(client):
    with patch("app.routers.auth.id_token.verify_oauth2_token") as mock_verify:
        mock_verify.return_value = {"email": "oauth@test.com", "name": "OAuth User"}
        response = client.post(
            "/api/auth/oauth/google",
            json={"token": "mock-token-123"}
        )
        assert response.status_code == 200
        assert "access_token" in response.json()

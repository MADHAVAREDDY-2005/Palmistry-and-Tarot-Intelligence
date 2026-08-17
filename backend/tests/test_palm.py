import pytest

def test_palm_upload_requires_auth(client):
    # Test file upload without token
    with open("c:/Users/admin/OneDrive/Documents/infosys-proj/backend/app/main.py", "rb") as f:
        response = client.post(
            "/api/palm/upload",
            files={"file": ("test.jpg", f, "image/jpeg")}
        )
    assert response.status_code == 401

def test_palm_upload_success(client):
    # Setup user
    client.post("/api/auth/register", json={"email": "palm2@test.com", "password": "password", "name": "Palm Tester"})
    login = client.post("/api/auth/login", data={"username": "palm2@test.com", "password": "password"})
    token = login.json()["access_token"]
    
    with open("c:/Users/admin/OneDrive/Documents/infosys-proj/backend/app/main.py", "rb") as f:
        response = client.post(
            "/api/palm/upload",
            headers={"Authorization": f"Bearer {token}"},
            files={"file": ("test.jpg", f, "image/jpeg")}
        )
    
    assert response.status_code == 200
    data = response.json()
    assert "session_id" in data
    assert "features" in data
    assert "life_line" in data["features"]
    assert "confidence" in data["features"]["life_line"]

def test_get_palm_reading_unauthorized(client):
    response = client.get("/api/palm/readings/some-session-id")
    assert response.status_code == 401

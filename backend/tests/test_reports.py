import pytest

def test_export_pdf_requires_auth(client):
    response = client.get("/api/reports/export/portfolio")
    assert response.status_code == 401

def test_export_portfolio_success(client):
    client.post("/api/auth/register", json={"email": "reportpdf@test.com", "password": "password", "name": "PDF Tester"})
    login = client.post("/api/auth/login", data={"username": "reportpdf@test.com", "password": "password"})
    token = login.json()["access_token"]

    response = client.get(
        "/api/reports/export/portfolio",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "user" in data
    assert "tarot_readings" in data

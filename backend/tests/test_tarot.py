import pytest

def test_get_spreads(client):
    response = client.get("/api/tarot/spreads")
    assert response.status_code == 200
    data = response.json()
    assert len(data) > 0
    assert "id" in data[0]
    assert "positions" in data[0]

def test_draw_tarot_cards_requires_auth(client):
    response = client.post("/api/tarot/draw/three_card")
    assert response.status_code == 401

def test_draw_tarot_cards_success(client):
    # Setup user
    client.post("/api/auth/register", json={"email": "tarot@test.com", "password": "password", "name": "Tarot Tester"})
    login = client.post("/api/auth/login", data={"username": "tarot@test.com", "password": "password"})
    token = login.json()["access_token"]

    response = client.post(
        "/api/tarot/draw/three_card",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "session_id" in data
    assert "cards" in data
    assert len(data["cards"]) == 3 # three_card spread
    assert "position_name" in data["cards"][0]

def test_draw_tarot_invalid_spread(client):
    client.post("/api/auth/register", json={"email": "tarot_inv@test.com", "password": "password", "name": "Tester"})
    login = client.post("/api/auth/login", data={"username": "tarot_inv@test.com", "password": "password"})
    token = login.json()["access_token"]

    response = client.post(
        "/api/tarot/draw/invalid_spread_id",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 400

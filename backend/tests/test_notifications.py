import pytest

def test_get_notifications_requires_auth(client):
    response = client.get("/api/notifications")
    assert response.status_code == 401

def test_get_and_mark_notifications(client):
    # Setup user
    client.post("/api/auth/register", json={"email": "notif@test.com", "password": "password", "name": "Notif Tester"})
    login = client.post("/api/auth/login", data={"username": "notif@test.com", "password": "password"})
    token = login.json()["access_token"]

    # Since we don't have an endpoint to explicitly create a notification in tests easily without triggering a reading,
    # we just test the endpoints return 200 empty list for now.
    response = client.get(
        "/api/notifications",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    notifications = response.json()
    if notifications:
        # Mark first read
        notif_id = notifications[0]["id"]
        response_mark = client.put(
            f"/api/notifications/{notif_id}/read",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response_mark.status_code == 200
    else:
        # Test invalid notification ID
        response_mark = client.put(
            "/api/notifications/invalid-id/read",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response_mark.status_code == 400

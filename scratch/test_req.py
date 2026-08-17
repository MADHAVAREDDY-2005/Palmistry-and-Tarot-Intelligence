import requests

url = "http://localhost:8000/api/auth/register"
payload = {
    "email": "test@test.com",
    "name": "Test User",
    "password": "password",
    "age_group": "25-34",
    "interests": ["Tarot"],
    "spiritual_goals": ["Self-discovery"],
    "role": "USER"
}

try:
    response = requests.post(url, json=payload)
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.text}")
except Exception as e:
    print(f"Error: {e}")

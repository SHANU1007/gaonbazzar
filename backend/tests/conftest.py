"""Shared pytest fixtures for Gaon Bazzar AI backend tests."""
import os
import pytest
import requests
from dotenv import load_dotenv
from pathlib import Path

# Load frontend .env to pick up EXPO_PUBLIC_BACKEND_URL (public ingress URL)
load_dotenv(Path("/app/frontend/.env"))

BASE_URL = (
    os.environ.get("EXPO_BACKEND_URL")
    or os.environ.get("EXPO_PUBLIC_BACKEND_URL")
).rstrip("/")


@pytest.fixture(scope="session")
def base_url():
    return BASE_URL


@pytest.fixture(scope="session")
def api_client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def auth_token(api_client):
    """Login via phone+OTP universal fallback 123456."""
    phone = "9999999999"
    r = api_client.post(f"{BASE_URL}/api/auth/request-otp", json={"phone": phone}, timeout=20)
    assert r.status_code == 200, f"request-otp failed: {r.status_code} {r.text}"
    r2 = api_client.post(
        f"{BASE_URL}/api/auth/verify-otp",
        json={
            "phone": phone,
            "otp": "123456",
            "name": "Tester",
            "shop_name": "Demo Shop",
            "language": "hi",
        },
        timeout=20,
    )
    assert r2.status_code == 200, f"verify-otp failed: {r2.status_code} {r2.text}"
    data = r2.json()
    assert "token" in data
    return data["token"]


@pytest.fixture(scope="session")
def auth_headers(auth_token):
    return {"Authorization": f"Bearer {auth_token}", "Content-Type": "application/json"}


# Shared state container for cross-test data (created in test order)
@pytest.fixture(scope="session")
def state():
    return {}

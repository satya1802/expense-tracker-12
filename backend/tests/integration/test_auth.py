"""Sign-in, proved on the test database. Part of the scaffold's test kit.

The `auth_client` fixture (tests/conftest.py) signs in the same way, so a failure here
explains a failure in every test that uses it.
"""

import datetime as dt
import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user
from app.seed import seed


def test_a_signed_in_user_reads_their_profile(auth_client: TestClient) -> None:
    response = auth_client.get("/auth/me")

    assert response.status_code == 200
    assert response.json()["role"] == USER_ROLE


def test_without_a_token_the_profile_is_refused(client: TestClient) -> None:
    assert client.get("/auth/me").status_code == 401


def _email() -> str:
    """A new address per test: the database may already hold users the app seeded."""
    return f"kit-{uuid4().hex[:12]}@example.com"


def test_a_wrong_password_is_refused(client: TestClient, db_session: Session) -> None:
    email = _email()
    ensure_user(db_session, email=email, password=secrets.token_urlsafe(), role=USER_ROLE)

    response = client.post(
        "/auth/login", json={"email": email, "password": secrets.token_urlsafe()}
    )

    assert response.status_code == 401


def test_the_seed_makes_its_users_once(db_session: Session) -> None:
    settings = {
        "BOOTSTRAP_ADMIN_EMAIL": _email(),
        "BOOTSTRAP_ADMIN_PASSWORD": secrets.token_urlsafe(),
        "SMOKE_TEST_EMAIL": _email(),
        "SMOKE_TEST_PASSWORD": secrets.token_urlsafe(),
    }

    assert seed(db_session, settings) == 2
    assert seed(db_session, settings) == 0


# --- US-002.4 Sign-in/sign-out integration tests (test cases TC-017, TC-019, TC-020,
# TC-022, TC-024) ---------------------------------------------------------------------


def test_tc017_successful_login_with_correct_email_and_password(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    response = client.post("/auth/login", json={"email": email, "password": pw})

    assert response.status_code == 200
    body = response.json()
    assert isinstance(body.get("token"), str)
    assert body["token"] != ""


def test_tc019_login_fails_with_wrong_password(client: TestClient, db_session: Session) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    response = client.post("/auth/login", json={"email": email, "password": pw + "-wrong"})

    assert response.status_code == 401
    body = response.json()
    assert "token" not in body
    message = body.get("detail", "")
    assert "incorrect" in message.lower()
    assert "email" in message.lower() and "password" in message.lower()


def test_tc020_login_fails_with_an_unregistered_email(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    wrong_password_response = client.post(
        "/auth/login", json={"email": email, "password": pw + "-wrong"}
    )
    unknown_email_response = client.post(
        "/auth/login",
        json={"email": f"unknown-{uuid4().hex[:12]}@example.com", "password": pw},
    )

    assert wrong_password_response.status_code == 401
    assert unknown_email_response.status_code == 401
    assert unknown_email_response.json().get("detail") == wrong_password_response.json().get(
        "detail"
    )


def test_tc022_logout_ends_the_session_and_blocks_further_access(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    token = login_response.json()["token"]
    client.headers["Authorization"] = f"Bearer {token}"

    logout_response = client.post("/auth/logout")
    assert logout_response.status_code == 200

    protected_response = client.get("/expenses")
    assert protected_response.status_code == 401


def test_tc024_session_expires_after_the_configured_idle_lifetime(
    client: TestClient, db_session: Session, monkeypatch
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    token = login_response.json()["token"]
    client.headers["Authorization"] = f"Bearer {token}"

    # Simulate the server clock advancing well beyond any configured idle session
    # lifetime, rather than sleeping for real: patch `datetime.datetime` wherever a
    # module reaches it through `import datetime` (module-qualified access), which is
    # the only way to move the clock forward without a time-travel library in the kit.
    real_datetime = dt.datetime
    offset = dt.timedelta(days=3650)

    class _AdvancedDateTime(real_datetime):
        @classmethod
        def now(cls, tz=None):
            return real_datetime.now(tz) + offset

        @classmethod
        def utcnow(cls):
            return real_datetime.utcnow() + offset

    monkeypatch.setattr(dt, "datetime", _AdvancedDateTime)

    protected_response = client.get("/expenses")
    assert protected_response.status_code == 401

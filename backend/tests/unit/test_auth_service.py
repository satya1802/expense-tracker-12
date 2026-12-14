"""Unit tests for the session logic in app/auth.py: login, logout and idle expiry.

Runs on the shared PostgreSQL test database (tests/conftest.py's `db_session`), one
transaction per test, rolled back at its end: fast, and no HTTP layer involved.
"""

import secrets
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session

from app.auth import (
    IDLE_SESSION_LIFETIME,
    USER_ROLE,
    create_session,
    current_user,
    ensure_user,
    find_active_session,
    find_user,
    revoke_session,
    verify_password,
)
from app.models import Session as SessionRecord
from app.models import User


def _make_user(db_session: Session) -> User:
    email = f"svc-{secrets.token_hex(6)}@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    user = find_user(db_session, email)
    assert user is not None
    return user


def test_ac004_login_creates_a_session_whose_token_is_valid(db_session: Session) -> None:
    user = _make_user(db_session)

    token = create_session(db_session, user)

    record = find_active_session(db_session, token)
    assert record is not None
    assert record.user_id == user.id


def test_ac004_a_valid_token_resolves_back_to_its_user(db_session: Session) -> None:
    user = _make_user(db_session)
    token = create_session(db_session, user)

    record = find_active_session(db_session, token)
    assert record is not None
    resolved = db_session.get(User, record.user_id)
    assert resolved is not None
    assert resolved.id == user.id


def test_ac005_a_wrong_password_does_not_verify(db_session: Session) -> None:
    user = _make_user(db_session)

    assert verify_password(secrets.token_urlsafe(16), user.password_hash) is False


def test_ac005_an_unknown_email_finds_no_user(db_session: Session) -> None:
    assert find_user(db_session, "unknown@example.com") is None


def test_ac006_logout_revokes_the_session_so_it_no_longer_resolves(db_session: Session) -> None:
    user = _make_user(db_session)
    token = create_session(db_session, user)
    record = find_active_session(db_session, token)
    assert record is not None

    revoke_session(db_session, record)

    assert find_active_session(db_session, token) is None


def test_ac006_a_made_up_token_resolves_to_nothing(db_session: Session) -> None:
    assert find_active_session(db_session, secrets.token_urlsafe(32)) is None


def test_ac007_a_session_idle_past_the_lifetime_no_longer_resolves(db_session: Session) -> None:
    user = _make_user(db_session)
    token = create_session(db_session, user)
    record = find_active_session(db_session, token)
    assert record is not None

    stale = datetime.now(UTC) - IDLE_SESSION_LIFETIME - timedelta(minutes=1)
    record.last_seen_at = stale
    db_session.flush()

    assert find_active_session(db_session, token) is None


def test_ac007_using_a_session_slides_its_idle_window_forward(db_session: Session) -> None:
    user = _make_user(db_session)
    token = create_session(db_session, user)
    record = find_active_session(db_session, token)
    assert record is not None

    almost_stale = datetime.now(UTC) - IDLE_SESSION_LIFETIME + timedelta(seconds=5)
    record.last_seen_at = almost_stale
    db_session.flush()

    # Using it now resets the idle clock, so it is still good right after.
    refreshed = find_active_session(db_session, token)
    assert refreshed is not None
    assert refreshed.last_seen_at > almost_stale


def test_current_user_rejects_a_session_whose_user_no_longer_exists(db_session: Session) -> None:
    record = SessionRecord(
        id="00000000-0000-0000-0000-000000000000",
        user_id="00000000-0000-0000-0000-000000000001",
        token_hash="unused",
        created_at=datetime.now(UTC),
        last_seen_at=datetime.now(UTC),
    )

    from fastapi import HTTPException

    try:
        current_user(record, db_session)
    except HTTPException as exc:
        assert exc.status_code == 401
    else:
        raise AssertionError("expected current_user to refuse an unknown user")

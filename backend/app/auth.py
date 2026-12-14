"""Sign-in: an email and a password in, an opaque session token out.

US-002 trades the scaffold's stateless JWT for a server-side session (NFR-003): the
token returned to the caller is a random string with nothing encoded in it, and the
database is the only place that says whether it is still good. That is what lets
sign-out (AC-006) and idle expiry (AC-007) actually end a session instead of waiting
for a JWT to expire on its own.

JWT_SECRET_KEY is gone: nothing here encodes or decodes a token any more. SESSION_IDLE_
MINUTES controls how long a session survives without use before the next protected call
finds it expired; the platform sets it on every deployed app, and a sane default keeps
local runs and tests working without it.
"""

import datetime as dt
import hashlib
import os
import secrets
from typing import Annotated, Any
from uuid import uuid4

import bcrypt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api_model import ApiModel
from app.database import get_db
from app.errors import INVALID_CREDENTIALS, NOT_AUTHENTICATED
from app.models import Category, User
from app.models import Session as SessionRecord

ADMIN_ROLE = "admin"
USER_ROLE = "user"

# AC-031: every account gets these the moment it is created, so there is no setup step
# before a user can categorize an expense.
DEFAULT_CATEGORY_NAMES = ("Food", "Transport", "Housing", "Entertainment")

# AC-007 / NFR-003: how long a session survives without a protected call before it is
# treated as expired. The platform sets SESSION_IDLE_MINUTES on every deployed app; a
# 30 minute default keeps a fresh clone and the test suite working without it.
IDLE_SESSION_LIFETIME = dt.timedelta(minutes=int(os.getenv("SESSION_IDLE_MINUTES", "30")))

_bearer = HTTPBearer(auto_error=False)
# The users table may come from the approved data model, so its key is read, not assumed:
# an integer key is made by the database, a text key here.
_KEY_COLUMN = User.__mapper__.primary_key[0]
_KEY = User.__mapper__.get_property_by_column(_KEY_COLUMN).key

router = APIRouter(prefix="/auth", tags=["Auth"])


class LoginRequest(ApiModel):
    email: str
    password: str


class LoginResponse(ApiModel):
    # "token", not "access_token": one word reads the same in camelCase, and it is a name
    # the platform's smoke check looks for.
    token: str


class CurrentUser(ApiModel):
    id: str
    email: str
    role: str


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except ValueError:  # not a bcrypt hash
        return False


def find_user(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()


def ensure_user(session: Session, *, email: str, password: str, role: str) -> bool:
    """Create the user unless one with this email exists. True when it was created."""
    if find_user(session, email) is not None:
        return False
    values: dict[str, Any] = {
        "email": email,
        "password_hash": hash_password(password),
        "role": role,
    }
    if _KEY_COLUMN.type.python_type is str:
        values[_KEY] = str(uuid4())
    user = User(**values)
    session.add(user)
    session.flush()
    seed_default_categories(session, user)
    return True


def seed_default_categories(session: Session, user: User) -> None:
    """Give a brand new account its own Food/Transport/Housing/Entertainment rows
    (AC-031), scoped to this account only (AC-032, NFR-001).
    """
    user_id = getattr(user, _KEY)
    for name in DEFAULT_CATEGORY_NAMES:
        session.add(Category(id=str(uuid4()), user_id=user_id, name=name))
    session.flush()


def _hash_token(token: str) -> str:
    """The database only ever sees this digest, never the token itself."""
    return hashlib.sha256(token.encode()).hexdigest()


def _aware(value: dt.datetime) -> dt.datetime:
    """SQLite loses the timezone a DateTime(timezone=True) column was given; PostgreSQL
    keeps it. Either way, compare in UTC.
    """
    return value if value.tzinfo is not None else value.replace(tzinfo=dt.UTC)


def create_session(session: Session, user: User) -> str:
    """Start a new session for `user` and return its opaque token."""
    token = secrets.token_urlsafe(32)
    now = dt.datetime.now(dt.UTC)
    session.add(
        SessionRecord(
            id=str(uuid4()),
            user_id=getattr(user, _KEY),
            token_hash=_hash_token(token),
            created_at=now,
            last_seen_at=now,
        )
    )
    session.flush()
    return token


def find_active_session(session: Session, token: str) -> SessionRecord | None:
    """The session `token` names, when it exists, is not revoked and is not idle-expired.

    A call here is a "protected action" (AC-007), so a session found still good has its
    `last_seen_at` moved forward: the idle clock resets on use, exactly like most session
    lifetimes, so sign-out and the next idle window both measure from the last real call.
    """
    record = session.scalars(
        select(SessionRecord).where(SessionRecord.token_hash == _hash_token(token))
    ).first()
    if record is None or record.revoked_at is not None:
        return None
    now = dt.datetime.now(dt.UTC)
    if now - _aware(record.last_seen_at) > IDLE_SESSION_LIFETIME:
        return None
    record.last_seen_at = now
    session.flush()
    return record


def revoke_session(session: Session, record: SessionRecord) -> None:
    """End a session (AC-006): it stops granting access from this point on."""
    record.revoked_at = dt.datetime.now(dt.UTC)
    session.flush()


def _refused() -> HTTPException:
    return HTTPException(
        NOT_AUTHENTICATED.status_code,
        NOT_AUTHENTICATED.message,
        headers={"WWW-Authenticate": "Bearer"},
    )


def current_session(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    session: Annotated[Session, Depends(get_db)],
) -> SessionRecord:
    """The caller's active session row. Raises when there is none, it was revoked, or it
    has gone idle past `IDLE_SESSION_LIFETIME` (AC-006, AC-007).
    """
    if credentials is None:
        raise _refused()
    record = find_active_session(session, credentials.credentials)
    if record is None:
        raise _refused()
    session.commit()
    return record


def current_user(
    record: Annotated[SessionRecord, Depends(current_session)],
    session: Annotated[Session, Depends(get_db)],
) -> User:
    """The signed-in user. Add `Depends(current_user)` to any route that needs one."""
    user = session.get(User, record.user_id)
    if user is None:
        raise _refused()
    return user


@router.post(
    "/login",
    responses={INVALID_CREDENTIALS.status_code: INVALID_CREDENTIALS.response()},
)
def login(body: LoginRequest, session: Annotated[Session, Depends(get_db)]) -> LoginResponse:
    user = find_user(session, body.email.strip())
    if user is None or not verify_password(body.password, user.password_hash or ""):
        # AC-005 / NFR-004: identical whether the email is unknown or the password is
        # wrong, so neither is revealed.
        raise HTTPException(INVALID_CREDENTIALS.status_code, INVALID_CREDENTIALS.message)
    token = create_session(session, user)
    session.commit()
    return LoginResponse(token=token)


@router.get("/me")
def me(user: Annotated[User, Depends(current_user)]) -> CurrentUser:
    return CurrentUser(id=str(getattr(user, _KEY)), email=user.email, role=user.role)

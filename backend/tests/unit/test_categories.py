"""Unit tests for category seeding and listing (app/auth.py, app/routers/categories.py).

Runs on the shared PostgreSQL test database (tests/conftest.py's `db_session`), one
transaction per test, rolled back at its end: fast, and no HTTP layer involved.
"""

import secrets

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import DEFAULT_CATEGORY_NAMES, USER_ROLE, ensure_user, find_user
from app.models import Category
from app.routers.categories import list_categories


def _make_user(db_session: Session):
    email = f"cat-{secrets.token_hex(6)}@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    user = find_user(db_session, email)
    assert user is not None
    return user


def test_ac031_a_new_account_is_seeded_with_the_four_default_categories(
    db_session: Session,
) -> None:
    user = _make_user(db_session)

    rows = db_session.scalars(select(Category).where(Category.user_id == user.id)).all()

    assert {row.name for row in rows} == set(DEFAULT_CATEGORY_NAMES)
    assert len(rows) == len(DEFAULT_CATEGORY_NAMES)


def test_ac032_each_account_gets_its_own_category_rows_not_shared_ids(
    db_session: Session,
) -> None:
    alice = _make_user(db_session)
    bob = _make_user(db_session)

    alice_ids = {
        row.id for row in db_session.scalars(select(Category).where(Category.user_id == alice.id))
    }
    bob_ids = {
        row.id for row in db_session.scalars(select(Category).where(Category.user_id == bob.id))
    }

    assert alice_ids.isdisjoint(bob_ids)


def test_ac031_list_categories_returns_exactly_the_default_four(db_session: Session) -> None:
    user = _make_user(db_session)

    result = list_categories(user, db_session)

    assert {row.name for row in result} == set(DEFAULT_CATEGORY_NAMES)
    assert len(result) == len(DEFAULT_CATEGORY_NAMES)


def test_ac032_list_categories_never_returns_another_users_categories(
    db_session: Session,
) -> None:
    alice = _make_user(db_session)
    bob = _make_user(db_session)

    bob_result = list_categories(bob, db_session)
    alice_category_ids = {
        row.id for row in db_session.scalars(select(Category).where(Category.user_id == alice.id))
    }

    assert {row.id for row in bob_result}.isdisjoint(alice_category_ids)

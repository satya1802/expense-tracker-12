"""Unit tests for category seeding and listing (app/auth.py, app/routers/categories.py).

Runs on the shared PostgreSQL test database (tests/conftest.py's `db_session`), one
transaction per test, rolled back at its end: fast, and no HTTP layer involved.
"""

import secrets

import pytest
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import DEFAULT_CATEGORY_NAMES, USER_ROLE, ensure_user, find_user
from app.models import Category
from app.routers.categories import (
    create_category_for_user,
    list_categories,
    rename_category_for_user,
)
from app.schemas import CategoryCreate, CategoryUpdate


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


def test_ac033_adds_a_new_non_duplicate_category(db_session: Session) -> None:
    user = _make_user(db_session)

    result = create_category_for_user(CategoryCreate(name="Groceries"), user, db_session)

    assert result.name == "Groceries"
    row = db_session.get(Category, result.id)
    assert row is not None
    assert row.user_id == user.id


def test_ac035_rejects_a_blank_name_on_create(db_session: Session) -> None:
    user = _make_user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        create_category_for_user(CategoryCreate(name="   "), user, db_session)

    assert excinfo.value.status_code == 400


def test_ac035_rejects_a_duplicate_name_on_create(db_session: Session) -> None:
    user = _make_user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        create_category_for_user(CategoryCreate(name="Food"), user, db_session)

    assert excinfo.value.status_code == 400


def test_ac035_duplicate_check_is_scoped_to_the_signed_in_users_own_categories(
    db_session: Session,
) -> None:
    alice = _make_user(db_session)
    bob = _make_user(db_session)

    create_category_for_user(CategoryCreate(name="Groceries"), alice, db_session)

    # Bob also wants a category named Groceries: it is only a duplicate for his own
    # account, and he has none yet, so it is accepted.
    result = create_category_for_user(CategoryCreate(name="Groceries"), bob, db_session)
    assert result.name == "Groceries"


def test_ac034_renames_an_owned_category_to_a_valid_non_duplicate_name(
    db_session: Session,
) -> None:
    user = _make_user(db_session)
    category = db_session.scalars(
        select(Category).where(Category.user_id == user.id, Category.name == "Entertainment")
    ).one()

    result = rename_category_for_user(
        category.id, CategoryUpdate(name="Movies & Shows"), user, db_session
    )

    assert result.name == "Movies & Shows"
    db_session.refresh(category)
    assert category.name == "Movies & Shows"


def test_ac034_renaming_another_users_category_is_denied_as_not_found(
    db_session: Session,
) -> None:
    alice = _make_user(db_session)
    bob = _make_user(db_session)
    alice_food = db_session.scalars(
        select(Category).where(Category.user_id == alice.id, Category.name == "Food")
    ).one()

    with pytest.raises(HTTPException) as excinfo:
        rename_category_for_user(alice_food.id, CategoryUpdate(name="NotFood"), bob, db_session)

    assert excinfo.value.status_code == 404
    db_session.refresh(alice_food)
    assert alice_food.name == "Food"


def test_ac035_rejects_a_blank_name_on_rename(db_session: Session) -> None:
    user = _make_user(db_session)
    housing = db_session.scalars(
        select(Category).where(Category.user_id == user.id, Category.name == "Housing")
    ).one()

    with pytest.raises(HTTPException) as excinfo:
        rename_category_for_user(housing.id, CategoryUpdate(name=""), user, db_session)

    assert excinfo.value.status_code == 400
    db_session.refresh(housing)
    assert housing.name == "Housing"


def test_ac035_rejects_renaming_to_a_name_that_duplicates_another_of_the_users_categories(
    db_session: Session,
) -> None:
    user = _make_user(db_session)
    transport = db_session.scalars(
        select(Category).where(Category.user_id == user.id, Category.name == "Transport")
    ).one()

    with pytest.raises(HTTPException) as excinfo:
        rename_category_for_user(transport.id, CategoryUpdate(name="Food"), user, db_session)

    assert excinfo.value.status_code == 400
    db_session.refresh(transport)
    assert transport.name == "Transport"

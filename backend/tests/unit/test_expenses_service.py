"""Unit tests for the expense-creation logic (app/routers/expenses.py).

Runs on the shared PostgreSQL test database (tests/conftest.py's `db_session`), one
transaction per test, rolled back at its end: fast, and no HTTP layer involved. The
route itself is exercised by the integration tests; these call
`create_expense_for_user` directly, the way `test_categories.py` calls
`list_categories` directly.
"""

import secrets
from datetime import date

import pytest
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user, find_user
from app.models import Category, Expense
from app.routers.expenses import create_expense_for_user, resolve_currency, validate_amount
from app.schemas import ExpenseCreate


def _make_user(db_session: Session):
    email = f"exp-{secrets.token_hex(6)}@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    user = find_user(db_session, email)
    assert user is not None
    return user


def _category(db_session: Session, user) -> Category:
    row = db_session.scalars(select(Category).where(Category.user_id == user.id)).first()
    assert row is not None
    return row


def test_ac013_a_complete_valid_expense_is_saved_and_returned(db_session: Session) -> None:
    user = _make_user(db_session)
    category = _category(db_session, user)

    result = create_expense_for_user(
        ExpenseCreate(
            amount=42.50,
            date=date(2026, 12, 10),
            category_id=category.id,
            note="Lunch with team",
        ),
        user,
        db_session,
    )

    assert result.amount == 42.50
    assert result.date == date(2026, 12, 10)
    assert result.category_id == category.id
    assert result.category_name == category.name
    assert result.note == "Lunch with team"

    row = db_session.scalars(select(Expense).where(Expense.id == result.id)).first()
    assert row is not None
    assert row.user_id == user.id


def test_ac014_a_blank_note_is_saved_as_no_note(db_session: Session) -> None:
    user = _make_user(db_session)
    category = _category(db_session, user)

    result = create_expense_for_user(
        ExpenseCreate(amount=15.00, date=date(2026, 12, 5), category_id=category.id),
        user,
        db_session,
    )

    assert result.note is None


def test_ac015_rejects_a_missing_amount(db_session: Session) -> None:
    user = _make_user(db_session)
    category = _category(db_session, user)

    with pytest.raises(HTTPException) as excinfo:
        create_expense_for_user(
            ExpenseCreate(date=date(2026, 12, 5), category_id=category.id), user, db_session
        )
    assert excinfo.value.status_code == 400


def test_ac015_rejects_a_missing_date(db_session: Session) -> None:
    user = _make_user(db_session)
    category = _category(db_session, user)

    with pytest.raises(HTTPException) as excinfo:
        create_expense_for_user(
            ExpenseCreate(amount=20.00, category_id=category.id), user, db_session
        )
    assert excinfo.value.status_code == 400


def test_ac015_rejects_a_missing_category(db_session: Session) -> None:
    user = _make_user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        create_expense_for_user(
            ExpenseCreate(amount=20.00, date=date(2026, 12, 5)), user, db_session
        )
    assert excinfo.value.status_code == 400


def test_ac015_rejects_a_category_belonging_to_another_account(db_session: Session) -> None:
    user = _make_user(db_session)
    other = _make_user(db_session)
    other_category = _category(db_session, other)

    with pytest.raises(HTTPException) as excinfo:
        create_expense_for_user(
            ExpenseCreate(amount=20.00, date=date(2026, 12, 5), category_id=other_category.id),
            user,
            db_session,
        )
    assert excinfo.value.status_code == 400


def test_ac016_rejects_a_negative_amount(db_session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        validate_amount(-5.00, "USD")
    assert excinfo.value.status_code == 400


def test_ac016_rejects_more_decimal_places_than_the_currency_allows(db_session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        validate_amount(10.123, "USD")
    assert excinfo.value.status_code == 400


def test_ac016_accepts_an_amount_within_the_currencys_decimal_places(db_session: Session) -> None:
    assert float(validate_amount(10.12, "USD")) == pytest.approx(10.12)


def test_ac016_a_currency_with_zero_decimals_rejects_a_fractional_amount(
    db_session: Session,
) -> None:
    with pytest.raises(HTTPException) as excinfo:
        validate_amount(10.5, "JPY")
    assert excinfo.value.status_code == 400


def test_ac017_no_currency_falls_back_to_the_users_default(db_session: Session) -> None:
    user = _make_user(db_session)
    assert resolve_currency(None, user) == user.default_currency


def test_ac017_an_explicit_currency_is_used_as_is(db_session: Session) -> None:
    user = _make_user(db_session)
    assert resolve_currency("eur", user) == "EUR"


def test_ac017_saved_expense_carries_the_users_default_currency_with_no_conversion(
    db_session: Session,
) -> None:
    user = _make_user(db_session)
    category = _category(db_session, user)

    result = create_expense_for_user(
        ExpenseCreate(amount=30.00, date=date(2026, 12, 7), category_id=category.id),
        user,
        db_session,
    )

    assert result.currency == user.default_currency
    assert result.amount == 30.00

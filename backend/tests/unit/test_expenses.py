"""Unit tests for the expense-listing logic (app/routers/expenses.py).

Runs on the shared PostgreSQL test database (tests/conftest.py's `db_session`), one
transaction per test, rolled back at its end: fast, and no HTTP layer involved. The
route itself is exercised by the integration tests; these call
`list_expenses_for_user` directly.
"""

import secrets
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user, find_user
from app.models import Category
from app.routers.expenses import create_expense_for_user, list_expenses_for_user
from app.schemas import ExpenseCreate


def _make_user(db_session: Session):
    email = f"list-{secrets.token_hex(6)}@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    user = find_user(db_session, email)
    assert user is not None
    return user


def _categories(db_session: Session, user) -> list[Category]:
    rows = db_session.scalars(select(Category).where(Category.user_id == user.id)).all()
    assert len(rows) >= 2
    return list(rows)


def test_ac018_lists_the_users_own_expenses_with_amount_date_category_and_note(
    db_session: Session,
) -> None:
    user = _make_user(db_session)
    categories = _categories(db_session, user)

    create_expense_for_user(
        ExpenseCreate(
            amount=45.20,
            date=date(2026, 12, 1),
            category_id=categories[0].id,
            note="Lunch with team",
        ),
        user,
        db_session,
    )
    create_expense_for_user(
        ExpenseCreate(amount=120.00, date=date(2026, 12, 5), category_id=categories[1].id),
        user,
        db_session,
    )

    result = list_expenses_for_user(user, db_session)

    assert len(result.expenses) == 2
    by_amount = {round(e.amount, 2): e for e in result.expenses}
    assert by_amount[45.20].note == "Lunch with team"
    assert by_amount[45.20].date == date(2026, 12, 1)
    assert by_amount[45.20].category_id == categories[0].id
    assert by_amount[120.00].note is None
    assert result.total == 165.20


def test_ac018_never_returns_another_users_expenses(db_session: Session) -> None:
    user = _make_user(db_session)
    other = _make_user(db_session)
    user_categories = _categories(db_session, user)
    other_categories = _categories(db_session, other)

    create_expense_for_user(
        ExpenseCreate(amount=30.00, date=date(2026, 12, 10), category_id=user_categories[0].id),
        user,
        db_session,
    )
    create_expense_for_user(
        ExpenseCreate(amount=50.00, date=date(2026, 12, 11), category_id=other_categories[0].id),
        other,
        db_session,
    )

    result = list_expenses_for_user(user, db_session)

    assert len(result.expenses) == 1
    assert result.expenses[0].amount == 30.00
    assert result.total == 30.00


def test_ac019_an_account_with_no_expenses_sees_an_empty_list_and_a_zero_total(
    db_session: Session,
) -> None:
    user = _make_user(db_session)

    result = list_expenses_for_user(user, db_session)

    assert result.expenses == []
    assert result.total == 0


def test_ac018_filters_by_inclusive_start_and_end_date(db_session: Session) -> None:
    user = _make_user(db_session)
    categories = _categories(db_session, user)

    create_expense_for_user(
        ExpenseCreate(amount=10.00, date=date(2026, 12, 1), category_id=categories[0].id),
        user,
        db_session,
    )
    create_expense_for_user(
        ExpenseCreate(amount=20.00, date=date(2026, 12, 5), category_id=categories[0].id),
        user,
        db_session,
    )
    create_expense_for_user(
        ExpenseCreate(amount=30.00, date=date(2026, 12, 10), category_id=categories[0].id),
        user,
        db_session,
    )

    result = list_expenses_for_user(
        user, db_session, start_date=date(2026, 12, 1), end_date=date(2026, 12, 5)
    )

    assert {e.amount for e in result.expenses} == {10.00, 20.00}
    assert result.total == 30.00


def test_ac018_filters_by_category_id(db_session: Session) -> None:
    user = _make_user(db_session)
    categories = _categories(db_session, user)

    create_expense_for_user(
        ExpenseCreate(amount=10.00, date=date(2026, 12, 1), category_id=categories[0].id),
        user,
        db_session,
    )
    create_expense_for_user(
        ExpenseCreate(amount=20.00, date=date(2026, 12, 2), category_id=categories[1].id),
        user,
        db_session,
    )

    result = list_expenses_for_user(user, db_session, category_id=categories[1].id)

    assert len(result.expenses) == 1
    assert result.expenses[0].category_id == categories[1].id
    assert result.total == 20.00

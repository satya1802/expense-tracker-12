"""Expense endpoints this story adds.

POST /expenses logs a new expense for the signed-in user (AC-013): amount, date and
category are required, and note is optional (AC-014). An amount that is missing,
negative, not a valid number, or has more decimal places than the currency allows is
rejected (AC-015, AC-016). When no currency is given, the expense is recorded in the
user's configured default currency with no exchange-rate conversion (AC-017).

GET /expenses lists the signed-in user's own expenses, filtered by optional inclusive
start_date, end_date and category_id, with the summed total (AC-018, AC-019).
"""

from datetime import date as _date
from decimal import Decimal, InvalidOperation
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.errors import INVALID_EXPENSE, NOT_AUTHENTICATED
from app.models import Category, Expense, User
from app.schemas import ExpenseCreate, ExpenseListResponse, ExpenseRead

router = APIRouter(prefix="/expenses", tags=["Expenses"])

# AC-016: how many decimal places each currency allows. A currency not listed here
# defaults to DEFAULT_DECIMAL_PLACES, which covers the common case (USD, EUR, ...).
CURRENCY_DECIMAL_PLACES: dict[str, int] = {
    "JPY": 0,
    "KRW": 0,
    "BHD": 3,
    "KWD": 3,
    "OMR": 3,
}
DEFAULT_DECIMAL_PLACES = 2

# AC-017: what a brand new account is recorded in until it configures its own.
DEFAULT_CURRENCY = "USD"


def _decimal_places_for(currency: str) -> int:
    return CURRENCY_DECIMAL_PLACES.get(currency.upper(), DEFAULT_DECIMAL_PLACES)


def _invalid() -> HTTPException:
    return HTTPException(INVALID_EXPENSE.status_code, INVALID_EXPENSE.message)


def resolve_currency(requested: str | None, user: User) -> str:
    """AC-017: the form's own currency when it named one, otherwise the signed-in
    user's configured default -- never a converted amount, just the code to store.
    """
    chosen = requested or getattr(user, "default_currency", None) or DEFAULT_CURRENCY
    return chosen.upper()


def validate_amount(raw: float | None, currency: str) -> Decimal:
    """AC-015: required. AC-016: a valid non-negative number, with no more decimal
    places than `currency` allows.
    """
    if raw is None:
        raise _invalid()
    try:
        amount = Decimal(str(raw))
    except (InvalidOperation, ValueError, TypeError):
        raise _invalid() from None
    if not amount.is_finite() or amount < 0:
        raise _invalid()
    exponent = amount.as_tuple().exponent
    decimal_places = -exponent if isinstance(exponent, int) and exponent < 0 else 0
    if decimal_places > _decimal_places_for(currency):
        raise _invalid()
    return amount


def create_expense_for_user(body: ExpenseCreate, user: User, session: Session) -> ExpenseRead:
    """The logic behind POST /expenses, callable directly from unit tests."""
    if body.date is None:
        raise _invalid()
    if not body.category_id:
        raise _invalid()
    category = session.get(Category, body.category_id)
    if category is None or category.user_id != user.id:
        raise _invalid()

    currency = resolve_currency(body.currency, user)
    amount = validate_amount(body.amount, currency)

    expense = Expense(
        id=str(uuid4()),
        user_id=user.id,
        category_id=category.id,
        amount=amount,
        date=body.date,
        note=body.note,
        currency=currency,
    )
    session.add(expense)
    session.commit()

    return ExpenseRead(
        id=expense.id,
        amount=float(expense.amount),
        date=expense.date,
        category_id=category.id,
        category_name=category.name,
        note=expense.note,
        currency=expense.currency,
    )


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    responses={
        INVALID_EXPENSE.status_code: INVALID_EXPENSE.response(),
        NOT_AUTHENTICATED.status_code: NOT_AUTHENTICATED.response(),
    },
)
def create_expense(
    body: ExpenseCreate,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> ExpenseRead:
    return create_expense_for_user(body, user, session)


def list_expenses_for_user(
    user: User,
    session: Session,
    *,
    start_date: _date | None = None,
    end_date: _date | None = None,
    category_id: str | None = None,
) -> ExpenseListResponse:
    """The logic behind GET /expenses, callable directly from unit tests.

    Returns only the signed-in user's own expenses (AC-018), or an empty list
    with a zero total when there are none (AC-019), filtered by the optional
    inclusive start_date, end_date and category_id, each shown with amount, date,
    category and note if present, plus the summed total of the amounts shown.
    """
    stmt = (
        select(Expense, Category.name)
        .join(Category, Expense.category_id == Category.id)
        .where(Expense.user_id == user.id)
    )
    if start_date is not None:
        stmt = stmt.where(Expense.date >= start_date)
    if end_date is not None:
        stmt = stmt.where(Expense.date <= end_date)
    if category_id:
        stmt = stmt.where(Expense.category_id == category_id)
    stmt = stmt.order_by(Expense.date.desc())

    rows = session.execute(stmt).all()

    expenses = [
        ExpenseRead(
            id=expense.id,
            amount=float(expense.amount),
            date=expense.date,
            category_id=expense.category_id,
            category_name=category_name,
            note=expense.note,
            currency=expense.currency,
        )
        for expense, category_name in rows
    ]
    total = sum((Decimal(str(e.amount)) for e in expenses), Decimal("0"))

    return ExpenseListResponse(expenses=expenses, total=float(total))


@router.get(
    "",
    responses={NOT_AUTHENTICATED.status_code: NOT_AUTHENTICATED.response()},
)
def list_expenses(
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
    start_date: Annotated[_date | None, Query(alias="startDate")] = None,
    end_date: Annotated[_date | None, Query(alias="endDate")] = None,
    category_id: Annotated[str | None, Query(alias="categoryId")] = None,
) -> ExpenseListResponse:
    """The signed-in user's own expenses (AC-018), or an empty list when there are
    none (AC-019), filtered by the optional inclusive start_date, end_date and
    category_id, with the summed total.
    """
    return list_expenses_for_user(
        user,
        session,
        start_date=start_date,
        end_date=end_date,
        category_id=category_id,
    )

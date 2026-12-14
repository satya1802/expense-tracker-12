"""Expense endpoints this story adds.

POST /expenses logs a new expense for the signed-in user (AC-013): amount, date and
category are required, and note is optional (AC-014). An amount that is missing,
negative, not a valid number, or has more decimal places than the currency allows is
rejected (AC-015, AC-016). When no currency is given, the expense is recorded in the
user's configured default currency with no exchange-rate conversion (AC-017).
"""

from decimal import Decimal, InvalidOperation
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.errors import INVALID_EXPENSE, NOT_AUTHENTICATED
from app.models import Category, Expense, User
from app.schemas import ExpenseCreate, ExpenseRead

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

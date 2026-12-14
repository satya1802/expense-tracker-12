"""Pydantic request and response models.

One pair per entity in the approved data model, plus the placeholder every
generated route returns until it has been implemented. Every model is an ApiModel,
so its JSON uses camelCase names (app/api_model.py).
"""

from datetime import date as _date

from app.api_model import ApiModel


class StubResponse(ApiModel):
    """What a generated route returns until someone implements it.

    A stub that returns a typed body rather than raising keeps the service
    startable and its OpenAPI document complete, so the frontend can be built
    against the agreed shape while the handlers are still being written.
    """

    endpoint: str
    status: str = "not_implemented"
    detail: str = "Scaffolded from the approved API spec; no behaviour yet."


class UserCreate(ApiModel):
    email: str
    role: str


class UserRead(ApiModel):
    id: str
    email: str
    role: str


class LogoutResponse(ApiModel):
    """What POST /auth/logout returns: confirmation that the session is gone."""

    detail: str = "Signed out."


class CategoryRead(ApiModel):
    """A category as returned to the signed-in user who owns it (AC-031, AC-032)."""

    id: str
    name: str


class CategoryCreate(ApiModel):
    """What POST /categories accepts (AC-033).

    `name` is typed as optional so a missing or blank value reaches the handler
    instead of failing FastAPI's own validation: the handler reports it as the
    same blank-name validation error as an empty string (AC-035).
    """

    name: str | None = None


class CategoryUpdate(ApiModel):
    """What PATCH /categories/{id} accepts (AC-034): the category's new name.

    Typed as optional for the same reason as `CategoryCreate.name`: a missing or
    blank value is reported as the blank-name validation error (AC-035).
    """

    name: str | None = None


class ExpenseCreate(ApiModel):
    """What POST /expenses accepts.

    Amount, date and category are required (AC-013, AC-015); note is optional
    (AC-014); currency is optional and, when left out, the expense is recorded in
    the signed-in user's configured default currency with no conversion (AC-017).

    Each required field is typed as optional here so a missing one reaches the
    handler as `None` instead of failing FastAPI's own validation: the handler
    checks it against the acceptance criteria and reports which field is missing
    (AC-015) or why the amount is invalid (AC-016), rather than a generic 422.
    """

    amount: float | None = None
    date: _date | None = None
    category_id: str | None = None
    note: str | None = None
    currency: str | None = None


class ExpenseRead(ApiModel):
    """An expense as saved and returned to its owner (AC-013, AC-014, AC-017)."""

    id: str
    amount: float
    date: _date
    category_id: str
    category_name: str
    note: str | None = None
    currency: str


class ExpenseListResponse(ApiModel):
    """What GET /expenses returns: the signed-in user's own expenses (AC-018),
    possibly none (AC-019), filtered by the optional query params, with the
    summed total of the amounts shown (0 when the list is empty).
    """

    expenses: list[ExpenseRead]
    total: float

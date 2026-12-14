"""Category endpoints this story adds.

GET /categories lists the signed-in user's own categories (AC-031): the four default
categories a new account is seeded with, and nothing belonging to any other account
(AC-032, NFR-001).

POST /categories adds a new personal category with a non-empty, non-duplicate name
(AC-033, AC-035). PATCH /categories/{id} renames an owned category to a valid,
non-duplicate name (AC-034, AC-035); a category that does not exist or belongs to
another account is denied as not found (AC-034, NFR-001).
"""

from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.errors import CATEGORY_NOT_FOUND, INVALID_CATEGORY, NOT_AUTHENTICATED
from app.models import Category, User
from app.schemas import CategoryCreate, CategoryRead, CategoryUpdate


def _invalid() -> HTTPException:
    return HTTPException(INVALID_CATEGORY.status_code, INVALID_CATEGORY.message)


def _not_found() -> HTTPException:
    return HTTPException(CATEGORY_NOT_FOUND.status_code, CATEGORY_NOT_FOUND.message)


def _normalized_name(raw: str | None) -> str:
    """AC-035: a missing or blank (including whitespace-only) name is invalid."""
    name = (raw or "").strip()
    if not name:
        raise _invalid()
    return name


def _is_duplicate(
    session: Session, user: User, name: str, *, exclude_id: str | None = None
) -> bool:
    """AC-035: a duplicate is scoped to the signed-in user's own categories, case
    insensitive, so "food" and "Food" are the same name.
    """
    stmt = select(Category).where(Category.user_id == user.id, Category.name.ilike(name))
    if exclude_id is not None:
        stmt = stmt.where(Category.id != exclude_id)
    return session.scalars(stmt).first() is not None


router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get(
    "",
    responses={NOT_AUTHENTICATED.status_code: NOT_AUTHENTICATED.response()},
)
def list_categories(
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> list[CategoryRead]:
    """The signed-in user's own categories (AC-031), and never another account's
    (AC-032, NFR-001): the query is always scoped to `user.id`.
    """
    rows = session.scalars(
        select(Category).where(Category.user_id == user.id).order_by(Category.name)
    ).all()
    return [CategoryRead(id=row.id, name=row.name) for row in rows]


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    responses={
        INVALID_CATEGORY.status_code: INVALID_CATEGORY.response(),
        NOT_AUTHENTICATED.status_code: NOT_AUTHENTICATED.response(),
    },
)
def create_category(
    body: CategoryCreate,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> CategoryRead:
    return create_category_for_user(body, user, session)


def create_category_for_user(body: CategoryCreate, user: User, session: Session) -> CategoryRead:
    """The logic behind POST /categories, callable directly from unit tests
    (AC-033, AC-035).
    """
    name = _normalized_name(body.name)
    if _is_duplicate(session, user, name):
        raise _invalid()

    category = Category(id=str(uuid4()), user_id=user.id, name=name)
    session.add(category)
    session.commit()

    return CategoryRead(id=category.id, name=category.name)


@router.patch(
    "/{category_id}",
    responses={
        INVALID_CATEGORY.status_code: INVALID_CATEGORY.response(),
        CATEGORY_NOT_FOUND.status_code: CATEGORY_NOT_FOUND.response(),
        NOT_AUTHENTICATED.status_code: NOT_AUTHENTICATED.response(),
    },
)
def rename_category(
    category_id: str,
    body: CategoryUpdate,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> CategoryRead:
    return rename_category_for_user(category_id, body, user, session)


def rename_category_for_user(
    category_id: str, body: CategoryUpdate, user: User, session: Session
) -> CategoryRead:
    """The logic behind PATCH /categories/{id}, callable directly from unit tests
    (AC-034, AC-035). A category that does not exist or belongs to another account
    is denied as not found, never revealing its existing details (AC-034, NFR-001).
    """
    category = session.get(Category, category_id)
    if category is None or category.user_id != user.id:
        raise _not_found()

    name = _normalized_name(body.name)
    if _is_duplicate(session, user, name, exclude_id=category.id):
        raise _invalid()

    category.name = name
    session.commit()

    return CategoryRead(id=category.id, name=category.name)

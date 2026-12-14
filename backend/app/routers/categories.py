"""Category endpoints this story adds.

GET /categories lists the signed-in user's own categories (AC-031): the four default
categories a new account is seeded with, and nothing belonging to any other account
(AC-032, NFR-001).
"""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.errors import NOT_AUTHENTICATED
from app.models import Category, User
from app.schemas import CategoryRead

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

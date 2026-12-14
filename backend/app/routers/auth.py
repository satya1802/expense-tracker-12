"""Session endpoints this story adds.

Signing in (POST /auth/login) lives in app/auth.py, part of the scaffold's test kit;
this router adds the one endpoint US-002 introduces, ending a session. Both share the
`/auth` prefix so the two sit together in the OpenAPI document and the generated client.
"""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import current_session, revoke_session
from app.database import get_db
from app.errors import NOT_AUTHENTICATED
from app.models import Session as SessionRecord
from app.schemas import LogoutResponse

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post(
    "/logout",
    responses={NOT_AUTHENTICATED.status_code: NOT_AUTHENTICATED.response()},
)
def logout(
    record: Annotated[SessionRecord, Depends(current_session)],
    session: Annotated[Session, Depends(get_db)],
) -> LogoutResponse:
    """Revoke the caller's session (AC-006): its token no longer grants access."""
    revoke_session(session, record)
    session.commit()
    return LogoutResponse()

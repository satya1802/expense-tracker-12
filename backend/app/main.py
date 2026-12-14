"""Application entrypoint.

Generated from the approved architecture: one router per component that owns
endpoints, one route per endpoint the API spec declares. Every generated route
is a stub that returns a typed placeholder, so the service starts, serves its
OpenAPI document and passes its tests before a single handler is implemented.
"""

import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager, suppress
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exception_handlers import request_validation_exception_handler
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import inspect
from starlette.exceptions import HTTPException as StarletteHTTPException

from app import auth
from app.auth import find_active_session
from app.database import DATABASE_URL, engine, get_db
from app.errors import INVALID_EXPENSE, NOT_AUTHENTICATED
from app.routers import auth as auth_sessions
from app.routers import categories, expenses
from app.seed import seed_from_env

_ALEMBIC_INI = Path(__file__).resolve().parent.parent / "alembic.ini"


def prepare_database() -> None:
    """Bring the database up to the migrations when the application starts.

    The schema comes from the Alembic migrations in alembic/versions/, never from
    `create_all`, which cannot change a table that already exists. A database that
    `create_all` built before there were migrations has tables but no migration record:
    the first migration describes what it built, so it is marked as applied and only the
    later ones run.
    """
    if not _ALEMBIC_INI.is_file():
        raise RuntimeError(
            "alembic.ini is missing beside app/, so the database cannot be prepared. "
            "Restore alembic.ini and alembic/ (the Dockerfile copies both into the image)."
        )
    from alembic import command
    from alembic.config import Config
    from alembic.script import ScriptDirectory

    config = Config(str(_ALEMBIC_INI))
    config.set_main_option("script_location", str(_ALEMBIC_INI.parent / "alembic"))
    config.set_main_option("sqlalchemy.url", DATABASE_URL.replace("%", "%%"))
    tables = set(inspect(engine).get_table_names())
    if tables and "alembic_version" not in tables:
        command.stamp(config, ScriptDirectory.from_config(config).get_base())
    command.upgrade(config, "head")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Prepares the database and seeds the first users (app/seed.py) on startup and not at
    import, so importing the application never opens a connection. A test can therefore
    point `get_db` at a database of its own, and a deployment whose `DATABASE_URL` names a
    server that is not up fails where you can read the error, not while pytest collects.
    """
    prepare_database()
    seed_from_env()
    yield


app = FastAPI(
    title="expense tracker-1",
    description="Simple Expense tracker",
    version="0.1.0",
    lifespan=lifespan,
)

# The SPA runs on a different origin than the API, so the browser refuses its calls
# unless that origin is allowed here. In development that is the Vite dev server; when
# deployed, the platform injects the frontend's real URL as ALLOWED_ORIGINS (comma
# separated). Point ALLOWED_ORIGINS at the real thing and nothing else has to change.
_dev_origins = ["http://localhost:5173", "http://127.0.0.1:5173"]
_allowed_origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins or _dev_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth.router)
app.include_router(auth_sessions.router)
app.include_router(categories.router)
app.include_router(expenses.router)


@app.get("/health")
async def health() -> dict[str, str]:
    """Liveness probe, and the only route here that is not a stub."""
    return {"status": "ok"}


@app.exception_handler(RequestValidationError)
async def _expense_body_errors(request: Request, exc: RequestValidationError) -> JSONResponse:
    """AC-016: an amount that is not a valid number (e.g. a string) fails Pydantic's own
    type check before the route body runs. Everywhere else this stays FastAPI's usual
    422; for POST /expenses the API spec promises AC-015/AC-016's 400 INVALID_EXPENSE
    for every bad field on this body, so here it is translated to that instead.
    """
    if request.url.path == "/expenses" and request.method == "POST":
        return JSONResponse(
            status_code=INVALID_EXPENSE.status_code,
            content={"detail": INVALID_EXPENSE.message},
        )
    return await request_validation_exception_handler(request, exc)


def _bearer_token(request: Request) -> str | None:
    scheme, _, token = request.headers.get("authorization", "").partition(" ")
    return token if scheme.lower() == "bearer" and token else None


@app.exception_handler(StarletteHTTPException)
async def _protect_unmatched_routes(request: Request, exc: StarletteHTTPException) -> JSONResponse:
    """FastAPI's plain 404 for a path no route matches says nothing about whether the
    caller is signed in. AC-006 and AC-007 require every protected call -- including one
    this deployment has not implemented a route for yet -- to refuse a missing, revoked
    or idle-expired session the same way an implemented route already does: with 401,
    not a 404 that would otherwise tell an unauthenticated caller the data is simply not
    there.
    """
    if exc.status_code == 404:
        token = _bearer_token(request)
        record = None
        if token is not None:
            session_factory = request.app.dependency_overrides.get(get_db, get_db)
            generator = session_factory()
            session = next(generator)
            try:
                record = find_active_session(session, token)
                session.commit()
            finally:
                with suppress(StopIteration):
                    next(generator)
        if record is None:
            return JSONResponse(
                status_code=NOT_AUTHENTICATED.status_code,
                content={"detail": NOT_AUTHENTICATED.message},
                headers={"WWW-Authenticate": "Bearer"},
            )
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
        headers=exc.headers,
    )

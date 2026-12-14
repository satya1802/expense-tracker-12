"""SQLAlchemy models: one class per entity in the approved data model."""

from datetime import date as date_
from datetime import datetime
from decimal import Decimal

from sqlalchemy import Date, DateTime, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(50), nullable=False)
    # AC-017: the currency a new expense is recorded in when the form names none, with
    # no exchange-rate conversion. "USD" until the account changes it.
    default_currency: Mapped[str] = mapped_column(String(3), nullable=False, server_default="USD")


class Session(Base):
    """A signed-in session: an opaque token, who it belongs to, and when it stops working.

    The token itself never touches the database: `token_hash` is its SHA-256 hex digest, so
    a leaked database backup cannot be replayed as a bearer token. `last_seen_at` slides
    forward on every call a valid token makes (AC-007's idle lifetime); `revoked_at` is set
    once, on sign-out (AC-006), and makes the session unusable from then on.
    """

    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    token_hash: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class Category(Base):
    """An expense category, owned by exactly one account (AC-032, NFR-001).

    Every account is seeded with the same default names (Food, Transport, Housing,
    Entertainment) the moment it is created (AC-031), but each row belongs to one
    user's account only: two accounts never share a category row, even when the
    name is the same.
    """

    __tablename__ = "categories"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)


class Expense(Base):
    """An expense logged by its owner (AC-013): a required amount, date and
    category, an optional note (AC-014), and the currency it was recorded in
    (AC-017).
    """

    __tablename__ = "expenses"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    category_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("categories.id"), nullable=False, index=True
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(14, 4), nullable=False)
    date: Mapped[date_] = mapped_column(Date, nullable=False)
    note: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    currency: Mapped[str] = mapped_column(String(3), nullable=False)

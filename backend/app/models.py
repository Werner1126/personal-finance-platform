from datetime import datetime
from decimal import Decimal

from sqlalchemy import DateTime, ForeignKey, Index, Numeric, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import BIGINT_ID, Base, TimestampMixin


class User(TimestampMixin, Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(BIGINT_ID, primary_key=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    email: Mapped[str] = mapped_column(String(254), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(100), nullable=False)
    role: Mapped[str] = mapped_column(String(20), default="user", nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="active", index=True, nullable=False)
    token_version: Mapped[int] = mapped_column(default=0, nullable=False)


class RefreshSession(Base):
    __tablename__ = "refresh_sessions"

    id: Mapped[int] = mapped_column(BIGINT_ID, primary_key=True)
    user_id: Mapped[int] = mapped_column(BIGINT_ID, ForeignKey("users.id"), index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class Account(TimestampMixin, Base):
    __tablename__ = "accounts"
    __table_args__ = (Index("idx_accounts_user_status", "user_id", "status"),)

    id: Mapped[int] = mapped_column(BIGINT_ID, primary_key=True)
    user_id: Mapped[int] = mapped_column(BIGINT_ID, ForeignKey("users.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    type: Mapped[str] = mapped_column(String(30), nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="CNY", nullable=False)
    initial_balance: Mapped[Decimal] = mapped_column(Numeric(19, 4), nullable=False)
    current_balance: Mapped[Decimal] = mapped_column(Numeric(19, 4), nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="active", nullable=False)
    version: Mapped[int] = mapped_column(default=1, nullable=False)


class Category(TimestampMixin, Base):
    __tablename__ = "categories"
    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "transaction_type",
            "normalized_name",
            name="uq_category_owner_type_name",
        ),
        Index("idx_categories_user_type_status", "user_id", "transaction_type", "status"),
    )

    id: Mapped[int] = mapped_column(BIGINT_ID, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(BIGINT_ID, ForeignKey("users.id"))
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    normalized_name: Mapped[str] = mapped_column(String(80), nullable=False)
    transaction_type: Mapped[str] = mapped_column(String(10), nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="active", nullable=False)


class Transaction(TimestampMixin, Base):
    __tablename__ = "transactions"
    __table_args__ = (
        Index("idx_transactions_user_occurred", "user_id", "occurred_at", "id"),
        Index("idx_transactions_user_category_occurred", "user_id", "category_id", "occurred_at"),
    )

    id: Mapped[int] = mapped_column(BIGINT_ID, primary_key=True)
    user_id: Mapped[int] = mapped_column(BIGINT_ID, ForeignKey("users.id"), nullable=False)
    account_id: Mapped[int] = mapped_column(BIGINT_ID, ForeignKey("accounts.id"), nullable=False)
    category_id: Mapped[int] = mapped_column(BIGINT_ID, ForeignKey("categories.id"), nullable=False)
    type: Mapped[str] = mapped_column(String(10), nullable=False)
    amount: Mapped[Decimal] = mapped_column(Numeric(19, 4), nullable=False)
    occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    note: Mapped[str | None] = mapped_column(Text)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    version: Mapped[int] = mapped_column(default=1, nullable=False)


class Budget(TimestampMixin, Base):
    __tablename__ = "budgets"
    __table_args__ = (
        UniqueConstraint("user_id", "category_id", "month", name="uq_budget_user_category_month"),
    )

    id: Mapped[int] = mapped_column(BIGINT_ID, primary_key=True)
    user_id: Mapped[int] = mapped_column(BIGINT_ID, ForeignKey("users.id"), nullable=False)
    category_id: Mapped[int] = mapped_column(BIGINT_ID, ForeignKey("categories.id"), nullable=False)
    month: Mapped[str] = mapped_column(String(7), nullable=False)
    amount: Mapped[Decimal] = mapped_column(Numeric(19, 4), nullable=False)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(BIGINT_ID, primary_key=True)
    actor_id: Mapped[int | None] = mapped_column(BIGINT_ID, ForeignKey("users.id"))
    action: Mapped[str] = mapped_column(String(100), nullable=False)
    resource_type: Mapped[str] = mapped_column(String(50), nullable=False)
    resource_id: Mapped[int | None] = mapped_column(BIGINT_ID)
    request_id: Mapped[str | None] = mapped_column(String(36))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

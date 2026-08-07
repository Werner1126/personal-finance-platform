from datetime import UTC, datetime, timedelta
from decimal import Decimal

from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core import cache
from app.core.config import settings
from app.core.exceptions import AppError, conflict, not_found
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.models import Account, AuditLog, Budget, Category, RefreshSession, Transaction, User
from app.repositories import FinanceRepository
from app.schemas import (
    AccountCreate,
    AccountUpdate,
    AdminSummary,
    BudgetCreate,
    BudgetRead,
    BudgetUpdate,
    CategoryCreate,
    CategoryStatistic,
    CategoryUpdate,
    LoginResponse,
    RegisterRequest,
    SummaryRead,
    TokenResponse,
    TransactionCreate,
    TransactionResult,
    TransactionUpdate,
    TrendItem,
    UserRead,
)

ZERO = Decimal("0")


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def register(self, data: RegisterRequest) -> User:
        username = data.username.strip().lower()
        email = str(data.email).strip().lower()
        exists = self.db.scalar(
            select(User.id).where(or_(User.username == username, User.email == email))
        )
        if exists:
            raise conflict("USER_ALREADY_EXISTS", "Username or email is already registered")
        user = User(
            username=username,
            email=email,
            password_hash=hash_password(data.password),
            full_name=data.full_name.strip(),
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def login(self, username: str, password: str) -> tuple[LoginResponse, str]:
        normalized = username.strip().lower()
        user = self.db.scalar(
            select(User).where(or_(User.username == normalized, User.email == normalized))
        )
        if user is None or not verify_password(password, user.password_hash):
            raise AppError(401, "LOGIN_FAILED", "Invalid credentials")
        if user.status != "active":
            raise AppError(403, "USER_DISABLED", "User is disabled")
        raw_refresh = create_refresh_token()
        self.db.add(
            RefreshSession(
                user_id=user.id,
                token_hash=hash_token(raw_refresh),
                expires_at=datetime.now(UTC) + timedelta(days=settings.refresh_token_days),
                created_at=datetime.now(UTC),
            )
        )
        self.db.commit()
        return (
            LoginResponse(
                access_token=create_access_token(user.id, user.token_version),
                user=UserRead.model_validate(user),
            ),
            raw_refresh,
        )

    def refresh(self, raw_token: str | None) -> tuple[TokenResponse, str]:
        if not raw_token:
            raise AppError(401, "REFRESH_REQUIRED", "Refresh token is required")
        session = self.db.scalar(
            select(RefreshSession).where(RefreshSession.token_hash == hash_token(raw_token))
        )
        now = datetime.now(UTC)
        if session is None or session.revoked_at is not None:
            raise AppError(401, "REFRESH_INVALID", "Refresh token is invalid")
        expires_at = session.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=UTC)
        if expires_at <= now:
            raise AppError(401, "REFRESH_EXPIRED", "Refresh token has expired")
        user = self.db.get(User, session.user_id)
        if user is None or user.status != "active":
            raise AppError(401, "SESSION_INVALID", "Session is no longer valid")
        session.revoked_at = now
        new_raw = create_refresh_token()
        self.db.add(
            RefreshSession(
                user_id=user.id,
                token_hash=hash_token(new_raw),
                expires_at=now + timedelta(days=settings.refresh_token_days),
                created_at=now,
            )
        )
        self.db.commit()
        return TokenResponse(access_token=create_access_token(user.id, user.token_version)), new_raw

    def logout(self, raw_token: str | None) -> None:
        if raw_token:
            session = self.db.scalar(
                select(RefreshSession).where(RefreshSession.token_hash == hash_token(raw_token))
            )
            if session and session.revoked_at is None:
                session.revoked_at = datetime.now(UTC)
                self.db.commit()


class FinanceService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repo = FinanceRepository(db)

    def create_account(self, user: User, data: AccountCreate) -> Account:
        account = Account(
            user_id=user.id,
            name=data.name.strip(),
            type=data.type,
            currency=data.currency,
            initial_balance=data.initial_balance,
            current_balance=data.initial_balance,
        )
        self.db.add(account)
        self.db.commit()
        self.db.refresh(account)
        return account

    def list_accounts(self, user: User, include_archived: bool = False) -> list[Account]:
        query = select(Account).where(Account.user_id == user.id)
        if not include_archived:
            query = query.where(Account.status == "active")
        return list(self.db.scalars(query.order_by(Account.created_at.desc())))

    def update_account(self, user: User, account_id: int, data: AccountUpdate) -> Account:
        account = self.repo.account(user.id, account_id)
        if account is None:
            raise not_found("ACCOUNT_NOT_FOUND", "Account was not found")
        if account.version != data.version:
            raise conflict("VERSION_CONFLICT", "Account has been updated")
        if data.name is not None:
            account.name = data.name.strip()
        if data.type is not None:
            account.type = data.type
        account.version += 1
        self.db.commit()
        return account

    def archive_account(self, user: User, account_id: int) -> Account:
        account = self.repo.account(user.id, account_id)
        if account is None:
            raise not_found("ACCOUNT_NOT_FOUND", "Account was not found")
        account.status = "archived"
        account.version += 1
        self.db.commit()
        return account

    def create_category(self, user: User, data: CategoryCreate) -> Category:
        name = data.name.strip()
        category = Category(
            user_id=user.id,
            name=name,
            normalized_name=name.casefold(),
            transaction_type=data.transaction_type,
        )
        self.db.add(category)
        try:
            self.db.commit()
        except IntegrityError as exc:
            self.db.rollback()
            raise conflict("CATEGORY_ALREADY_EXISTS", "Category already exists") from exc
        self.db.refresh(category)
        return category

    def list_categories(self, user: User, transaction_type: str | None = None) -> list[Category]:
        query = select(Category).where(
            (Category.user_id == user.id) | (Category.user_id.is_(None)),
            Category.status == "active",
        )
        if transaction_type:
            query = query.where(Category.transaction_type == transaction_type)
        return list(self.db.scalars(query.order_by(Category.transaction_type, Category.name)))

    def update_category(self, user: User, category_id: int, data: CategoryUpdate) -> Category:
        category = self.repo.category(user.id, category_id)
        if category is None:
            raise not_found("CATEGORY_NOT_FOUND", "Category was not found")
        if category.user_id is None:
            raise AppError(403, "SYSTEM_CATEGORY_READ_ONLY", "System category is read-only")
        category.name = data.name.strip()
        category.normalized_name = category.name.casefold()
        try:
            self.db.commit()
        except IntegrityError as exc:
            self.db.rollback()
            raise conflict("CATEGORY_ALREADY_EXISTS", "Category already exists") from exc
        return category

    def archive_category(self, user: User, category_id: int) -> Category:
        category = self.repo.category(user.id, category_id)
        if category is None:
            raise not_found("CATEGORY_NOT_FOUND", "Category was not found")
        if category.user_id is None:
            raise AppError(403, "SYSTEM_CATEGORY_READ_ONLY", "System category is read-only")
        category.status = "archived"
        self.db.commit()
        return category

    def delete_category(self, user: User, category_id: int) -> None:
        category = self.repo.category(user.id, category_id)
        if category is None:
            raise not_found("CATEGORY_NOT_FOUND", "Category was not found")
        if category.user_id is None:
            raise AppError(403, "SYSTEM_CATEGORY_READ_ONLY", "System category is read-only")
        used = self.db.scalar(
            select(Transaction.id).where(Transaction.category_id == category.id).limit(1)
        )
        if used:
            raise conflict("CATEGORY_IN_USE", "Used category must be archived")
        self.db.delete(category)
        self.db.commit()

    @staticmethod
    def balance_delta(transaction_type: str, amount: Decimal) -> Decimal:
        return amount if transaction_type == "income" else -amount

    def validate_transaction_refs(
        self, user: User, account_id: int, category_id: int, transaction_type: str
    ) -> tuple[Account, Category]:
        account = self.repo.account(user.id, account_id, active=True, for_update=True)
        if account is None:
            raise not_found("ACCOUNT_NOT_FOUND", "Active account was not found")
        category = self.repo.category(user.id, category_id, active=True)
        if category is None:
            raise not_found("CATEGORY_NOT_FOUND", "Active category was not found")
        if category.transaction_type != transaction_type:
            raise AppError(422, "CATEGORY_TYPE_MISMATCH", "Category type does not match")
        return account, category

    @staticmethod
    def validate_occurred_at(value: datetime) -> None:
        if value.astimezone(UTC) > datetime.now(UTC) + timedelta(minutes=5):
            raise AppError(422, "OCCURRED_AT_INVALID", "Transaction time is too far ahead")

    def create_transaction(self, user: User, data: TransactionCreate) -> TransactionResult:
        self.validate_occurred_at(data.occurred_at)
        account, _ = self.validate_transaction_refs(
            user, data.account_id, data.category_id, data.type
        )
        transaction = Transaction(user_id=user.id, **data.model_dump())
        account.current_balance += self.balance_delta(data.type, data.amount)
        self.db.add(transaction)
        self.db.commit()
        self.db.refresh(transaction)
        cache.invalidate_user(user.id)
        return TransactionResult(transaction=transaction, account_balance=account.current_balance)

    def list_transactions(
        self,
        user: User,
        page: int,
        page_size: int,
        start_at: datetime | None,
        end_at: datetime | None,
    ) -> tuple[list[Transaction], int]:
        query = self.repo.owned_transactions(user.id)
        if start_at:
            query = query.where(Transaction.occurred_at >= start_at)
        if end_at:
            query = query.where(Transaction.occurred_at < end_at)
        total = self.db.scalar(select(func.count()).select_from(query.subquery())) or 0
        rows = self.db.scalars(
            query.order_by(Transaction.occurred_at.desc(), Transaction.id.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        return list(rows), total

    def update_transaction(
        self, user: User, transaction_id: int, data: TransactionUpdate
    ) -> TransactionResult:
        old = self.repo.transaction(user.id, transaction_id)
        if old is None:
            raise not_found("TRANSACTION_NOT_FOUND", "Transaction was not found")
        if old.version != data.version:
            raise conflict("VERSION_CONFLICT", "Transaction has been updated")
        self.validate_occurred_at(data.occurred_at)
        new_account, _ = self.validate_transaction_refs(
            user, data.account_id, data.category_id, data.type
        )
        old_account = self.repo.account(user.id, old.account_id, for_update=True)
        if old_account is None:
            raise not_found("ACCOUNT_NOT_FOUND", "Original account was not found")
        old_account.current_balance -= self.balance_delta(old.type, old.amount)
        new_account.current_balance += self.balance_delta(data.type, data.amount)
        for field, value in data.model_dump(exclude={"version"}).items():
            setattr(old, field, value)
        old.version += 1
        self.db.commit()
        cache.invalidate_user(user.id)
        return TransactionResult(transaction=old, account_balance=new_account.current_balance)

    def delete_transaction(self, user: User, transaction_id: int, version: int) -> None:
        transaction = self.repo.transaction(user.id, transaction_id)
        if transaction is None:
            raise not_found("TRANSACTION_NOT_FOUND", "Transaction was not found")
        if transaction.version != version:
            raise conflict("VERSION_CONFLICT", "Transaction has been updated")
        account = self.repo.account(user.id, transaction.account_id, for_update=True)
        if account is None:
            raise not_found("ACCOUNT_NOT_FOUND", "Account was not found")
        account.current_balance -= self.balance_delta(transaction.type, transaction.amount)
        transaction.deleted_at = datetime.now(UTC)
        transaction.version += 1
        self.db.commit()
        cache.invalidate_user(user.id)

    def create_budget(self, user: User, data: BudgetCreate) -> Budget:
        category = self.repo.category(user.id, data.category_id, active=True)
        if category is None:
            raise not_found("CATEGORY_NOT_FOUND", "Category was not found")
        if category.transaction_type != "expense":
            raise AppError(422, "CATEGORY_TYPE_MISMATCH", "Budget requires expense category")
        budget = Budget(user_id=user.id, **data.model_dump())
        self.db.add(budget)
        try:
            self.db.commit()
        except IntegrityError as exc:
            self.db.rollback()
            raise conflict("BUDGET_ALREADY_EXISTS", "Budget already exists") from exc
        self.db.refresh(budget)
        return budget

    def list_budgets(self, user: User, month: str) -> list[BudgetRead]:
        budgets = self.db.execute(
            select(Budget, Category.name)
            .join(Category, Category.id == Budget.category_id)
            .where(Budget.user_id == user.id, Budget.month == month)
        ).all()
        start = datetime.fromisoformat(f"{month}-01T00:00:00+00:00")
        next_month = (start.replace(day=28) + timedelta(days=4)).replace(day=1)
        result = []
        for budget, category_name in budgets:
            used = (
                self.db.scalar(
                    select(func.coalesce(func.sum(Transaction.amount), 0)).where(
                        Transaction.user_id == user.id,
                        Transaction.category_id == budget.category_id,
                        Transaction.type == "expense",
                        Transaction.deleted_at.is_(None),
                        Transaction.occurred_at >= start,
                        Transaction.occurred_at < next_month,
                    )
                )
                or ZERO
            )
            remaining = budget.amount - used
            ratio = used / budget.amount
            result.append(
                BudgetRead(
                    id=budget.id,
                    category_id=budget.category_id,
                    category_name=category_name,
                    month=month,
                    amount=budget.amount,
                    used_amount=used,
                    remaining_amount=remaining,
                    usage_ratio=ratio,
                    status="exceeded" if remaining < 0 else "normal",
                )
            )
        return result

    def update_budget(self, user: User, budget_id: int, data: BudgetUpdate) -> Budget:
        budget = self.repo.budget(user.id, budget_id)
        if budget is None:
            raise not_found("BUDGET_NOT_FOUND", "Budget was not found")
        budget.amount = data.amount
        self.db.commit()
        cache.invalidate_user(user.id)
        return budget

    def delete_budget(self, user: User, budget_id: int) -> None:
        budget = self.repo.budget(user.id, budget_id)
        if budget is None:
            raise not_found("BUDGET_NOT_FOUND", "Budget was not found")
        self.db.delete(budget)
        self.db.commit()
        cache.invalidate_user(user.id)

    def summary(self, user: User, start_at: datetime, end_at: datetime) -> SummaryRead:
        if end_at <= start_at or end_at - start_at > timedelta(days=366):
            raise AppError(422, "STATISTICS_RANGE_INVALID", "Invalid statistics range")
        cache_key = f"finance:stats:{user.id}:summary:{start_at.isoformat()}:{end_at.isoformat()}"
        cached = cache.get(cache_key)
        if cached:
            return SummaryRead.model_validate_json(cached)
        rows = self.db.execute(
            select(
                Transaction.type,
                func.coalesce(func.sum(Transaction.amount), 0),
                func.count(Transaction.id),
            )
            .where(
                Transaction.user_id == user.id,
                Transaction.deleted_at.is_(None),
                Transaction.occurred_at >= start_at,
                Transaction.occurred_at < end_at,
            )
            .group_by(Transaction.type)
        ).all()
        values = {row[0]: (Decimal(row[1]), row[2]) for row in rows}
        income, income_count = values.get("income", (ZERO, 0))
        expense, expense_count = values.get("expense", (ZERO, 0))
        result = SummaryRead(
            income=income,
            expense=expense,
            balance_change=income - expense,
            transaction_count=income_count + expense_count,
            start_at=start_at,
            end_at=end_at,
        )
        cache.set_value(cache_key, result.model_dump_json())
        return result

    def category_statistics(
        self, user: User, start_at: datetime, end_at: datetime, transaction_type: str
    ) -> list[CategoryStatistic]:
        rows = self.db.execute(
            select(
                Category.id,
                Category.name,
                func.sum(Transaction.amount),
                func.count(Transaction.id),
            )
            .join(Transaction, Transaction.category_id == Category.id)
            .where(
                Transaction.user_id == user.id,
                Transaction.deleted_at.is_(None),
                Transaction.type == transaction_type,
                Transaction.occurred_at >= start_at,
                Transaction.occurred_at < end_at,
            )
            .group_by(Category.id, Category.name)
            .order_by(func.sum(Transaction.amount).desc())
        ).all()
        total = sum((Decimal(row[2]) for row in rows), ZERO)
        return [
            CategoryStatistic(
                category_id=row[0],
                category_name=row[1],
                amount=Decimal(row[2]),
                count=row[3],
                ratio=Decimal(row[2]) / total if total else ZERO,
            )
            for row in rows
        ]

    def trend(self, user: User, start_month: str, end_month: str) -> list[TrendItem]:
        start = datetime.fromisoformat(f"{start_month}-01T00:00:00+00:00")
        end_start = datetime.fromisoformat(f"{end_month}-01T00:00:00+00:00")
        after_end = (end_start.replace(day=28) + timedelta(days=4)).replace(day=1)
        month_count = (after_end.year - start.year) * 12 + after_end.month - start.month
        if after_end <= start or month_count > 24:
            raise AppError(422, "STATISTICS_RANGE_TOO_LARGE", "Trend range must be 1-24 months")
        month_expression = (
            func.date_format(Transaction.occurred_at, "%Y-%m")
            if self.db.bind and self.db.bind.dialect.name == "mysql"
            else func.strftime("%Y-%m", Transaction.occurred_at)
        )
        rows = self.db.execute(
            select(
                month_expression,
                Transaction.type,
                func.sum(Transaction.amount),
            )
            .where(
                Transaction.user_id == user.id,
                Transaction.deleted_at.is_(None),
                Transaction.occurred_at >= start,
                Transaction.occurred_at < after_end,
            )
            .group_by(month_expression, Transaction.type)
        ).all()
        values = {(row[0], row[1]): Decimal(row[2]) for row in rows}
        result = []
        cursor = start
        while cursor < after_end:
            month = cursor.strftime("%Y-%m")
            income = values.get((month, "income"), ZERO)
            expense = values.get((month, "expense"), ZERO)
            result.append(
                TrendItem(
                    month=month,
                    income=income,
                    expense=expense,
                    balance_change=income - expense,
                )
            )
            cursor = (cursor.replace(day=28) + timedelta(days=4)).replace(day=1)
        return result


class AdminService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def users(self, status: str | None = None) -> list[User]:
        query = select(User)
        if status:
            query = query.where(User.status == status)
        return list(self.db.scalars(query.order_by(User.created_at.desc())))

    def update_user_status(
        self, actor: User, user_id: int, status: str, request_id: str | None
    ) -> User:
        user = self.db.get(User, user_id)
        if user is None:
            raise not_found("USER_NOT_FOUND", "User was not found")
        if actor.id == user.id and status == "disabled":
            raise conflict("CANNOT_DISABLE_SELF", "Administrator cannot disable current account")
        user.status = status
        user.token_version += 1
        self.db.add(
            AuditLog(
                actor_id=actor.id,
                action="user.status.update",
                resource_type="user",
                resource_id=user.id,
                request_id=request_id,
                created_at=datetime.now(UTC),
            )
        )
        self.db.commit()
        return user

    def summary(self) -> AdminSummary:
        return AdminSummary(
            users=self.db.scalar(select(func.count()).select_from(User)) or 0,
            active_users=self.db.scalar(select(func.count()).where(User.status == "active")) or 0,
            disabled_users=self.db.scalar(select(func.count()).where(User.status == "disabled"))
            or 0,
            accounts=self.db.scalar(select(func.count()).select_from(Account)) or 0,
            transactions=self.db.scalar(select(func.count()).select_from(Transaction)) or 0,
            budgets=self.db.scalar(select(func.count()).select_from(Budget)) or 0,
        )

    def audit_logs(self) -> list[AuditLog]:
        query = select(AuditLog).order_by(AuditLog.created_at.desc()).limit(100)
        return list(self.db.scalars(query))

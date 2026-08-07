from sqlalchemy import Select, select
from sqlalchemy.orm import Session

from app.models import Account, Budget, Category, Transaction, User


class FinanceRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def user(self, user_id: int) -> User | None:
        return self.db.get(User, user_id)

    def account(
        self,
        user_id: int,
        account_id: int,
        *,
        active: bool = False,
        for_update: bool = False,
    ) -> Account | None:
        query = select(Account).where(Account.id == account_id, Account.user_id == user_id)
        if active:
            query = query.where(Account.status == "active")
        if for_update:
            query = query.with_for_update()
        return self.db.scalar(query)

    def category(self, user_id: int, category_id: int, *, active: bool = False) -> Category | None:
        query = select(Category).where(
            Category.id == category_id,
            (Category.user_id == user_id) | (Category.user_id.is_(None)),
        )
        if active:
            query = query.where(Category.status == "active")
        return self.db.scalar(query)

    def transaction(self, user_id: int, transaction_id: int) -> Transaction | None:
        return self.db.scalar(
            select(Transaction).where(
                Transaction.id == transaction_id,
                Transaction.user_id == user_id,
                Transaction.deleted_at.is_(None),
            )
        )

    def budget(self, user_id: int, budget_id: int) -> Budget | None:
        return self.db.scalar(
            select(Budget).where(Budget.id == budget_id, Budget.user_id == user_id)
        )

    @staticmethod
    def owned_transactions(user_id: int) -> Select[tuple[Transaction]]:
        return select(Transaction).where(
            Transaction.user_id == user_id, Transaction.deleted_at.is_(None)
        )

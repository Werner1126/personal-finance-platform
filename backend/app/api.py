from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, Query, Request, Response
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import get_db
from app.dependencies import admin_user, current_user
from app.models import Account, AuditLog, Category, User
from app.schemas import (
    AccountCreate,
    AccountRead,
    AccountUpdate,
    AdminSummary,
    AuditLogRead,
    BudgetCreate,
    BudgetRead,
    BudgetUpdate,
    CategoryCreate,
    CategoryRead,
    CategoryStatistic,
    CategoryUpdate,
    LoginRequest,
    LoginResponse,
    Page,
    RegisterRequest,
    SummaryRead,
    TokenResponse,
    TransactionCreate,
    TransactionResult,
    TransactionUpdate,
    TrendItem,
    UserRead,
    UserStatusUpdate,
)
from app.services import AdminService, AuthService, FinanceService

router = APIRouter(prefix="/api/v1")
REFRESH_COOKIE = "finance_refresh_token"
PageNumber = Annotated[int, Query(ge=1)]
PageSize = Annotated[int, Query(ge=1, le=100)]


@router.post("/auth/register", response_model=UserRead, status_code=201, tags=["认证"])
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> User:
    return AuthService(db).register(payload)


@router.post("/auth/login", response_model=LoginResponse, tags=["认证"])
def login(
    payload: LoginRequest, response: Response, db: Session = Depends(get_db)
) -> LoginResponse:
    result, refresh_token = AuthService(db).login(payload.username, payload.password)
    response.set_cookie(
        REFRESH_COOKIE,
        refresh_token,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/api/v1/auth",
    )
    return result


@router.post("/auth/refresh", response_model=TokenResponse, tags=["认证"])
def refresh(
    response: Response,
    refresh_token: str | None = Cookie(default=None, alias=REFRESH_COOKIE),
    db: Session = Depends(get_db),
) -> TokenResponse:
    result, new_token = AuthService(db).refresh(refresh_token)
    response.set_cookie(
        REFRESH_COOKIE,
        new_token,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/api/v1/auth",
    )
    return result


@router.post("/auth/logout", status_code=204, tags=["认证"])
def logout(
    response: Response,
    refresh_token: str | None = Cookie(default=None, alias=REFRESH_COOKIE),
    db: Session = Depends(get_db),
) -> Response:
    AuthService(db).logout(refresh_token)
    response.delete_cookie(REFRESH_COOKIE, path="/api/v1/auth")
    response.status_code = 204
    return response


@router.get("/auth/me", response_model=UserRead, tags=["认证"])
def me(user: User = Depends(current_user)) -> User:
    return user


@router.post("/accounts", response_model=AccountRead, status_code=201, tags=["账户"])
def create_account(
    payload: AccountCreate,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> object:
    return FinanceService(db).create_account(user, payload)


@router.get("/accounts", response_model=list[AccountRead], tags=["账户"])
def list_accounts(
    include_archived: bool = False,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> list[Account]:
    return FinanceService(db).list_accounts(user, include_archived)


@router.patch("/accounts/{account_id}", response_model=AccountRead, tags=["账户"])
def update_account(
    account_id: int,
    payload: AccountUpdate,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> object:
    return FinanceService(db).update_account(user, account_id, payload)


@router.post("/accounts/{account_id}/archive", response_model=AccountRead, tags=["账户"])
def archive_account(
    account_id: int,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> object:
    return FinanceService(db).archive_account(user, account_id)


@router.post("/categories", response_model=CategoryRead, status_code=201, tags=["分类"])
def create_category(
    payload: CategoryCreate,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> CategoryRead:
    item = FinanceService(db).create_category(user, payload)
    return CategoryRead(
        id=item.id,
        name=item.name,
        transaction_type=item.transaction_type,
        status=item.status,
        is_system=False,
    )


@router.get("/categories", response_model=list[CategoryRead], tags=["分类"])
def list_categories(
    transaction_type: str | None = None,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> list[CategoryRead]:
    items = FinanceService(db).list_categories(user, transaction_type)
    return [
        CategoryRead(
            id=item.id,
            name=item.name,
            transaction_type=item.transaction_type,
            status=item.status,
            is_system=item.user_id is None,
        )
        for item in items
    ]


def category_response(item: Category) -> CategoryRead:
    return CategoryRead(
        id=item.id,
        name=item.name,
        transaction_type=item.transaction_type,
        status=item.status,
        is_system=item.user_id is None,
    )


@router.patch("/categories/{category_id}", response_model=CategoryRead, tags=["分类"])
def update_category(
    category_id: int,
    payload: CategoryUpdate,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> CategoryRead:
    return category_response(FinanceService(db).update_category(user, category_id, payload))


@router.post("/categories/{category_id}/archive", response_model=CategoryRead, tags=["分类"])
def archive_category(
    category_id: int,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> CategoryRead:
    return category_response(FinanceService(db).archive_category(user, category_id))


@router.delete("/categories/{category_id}", status_code=204, tags=["分类"])
def delete_category(
    category_id: int,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> Response:
    FinanceService(db).delete_category(user, category_id)
    return Response(status_code=204)


@router.post("/transactions", response_model=TransactionResult, status_code=201, tags=["账目"])
def create_transaction(
    payload: TransactionCreate,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> TransactionResult:
    return FinanceService(db).create_transaction(user, payload)


@router.get("/transactions", response_model=Page, tags=["账目"])
def list_transactions(
    page: PageNumber = 1,
    page_size: PageSize = 20,
    start_at: datetime | None = None,
    end_at: datetime | None = None,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> Page:
    items, total = FinanceService(db).list_transactions(user, page, page_size, start_at, end_at)
    return Page(items=items, page=page, page_size=page_size, total=total)


@router.put("/transactions/{transaction_id}", response_model=TransactionResult, tags=["账目"])
def update_transaction(
    transaction_id: int,
    payload: TransactionUpdate,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> TransactionResult:
    return FinanceService(db).update_transaction(user, transaction_id, payload)


@router.delete("/transactions/{transaction_id}", status_code=204, tags=["账目"])
def delete_transaction(
    transaction_id: int,
    version: Annotated[int, Query(ge=1)],
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> Response:
    FinanceService(db).delete_transaction(user, transaction_id, version)
    return Response(status_code=204)


@router.post("/budgets", response_model=BudgetRead, status_code=201, tags=["预算"])
def create_budget(
    payload: BudgetCreate,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> BudgetRead:
    service = FinanceService(db)
    service.create_budget(user, payload)
    return service.list_budgets(user, payload.month)[-1]


@router.get("/budgets", response_model=list[BudgetRead], tags=["预算"])
def list_budgets(
    month: Annotated[str, Query(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")],
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> list[BudgetRead]:
    return FinanceService(db).list_budgets(user, month)


@router.patch("/budgets/{budget_id}", response_model=BudgetRead, tags=["预算"])
def update_budget(
    budget_id: int,
    payload: BudgetUpdate,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> BudgetRead:
    service = FinanceService(db)
    budget = service.update_budget(user, budget_id, payload)
    return next(item for item in service.list_budgets(user, budget.month) if item.id == budget.id)


@router.delete("/budgets/{budget_id}", status_code=204, tags=["预算"])
def delete_budget(
    budget_id: int,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> Response:
    FinanceService(db).delete_budget(user, budget_id)
    return Response(status_code=204)


@router.get("/statistics/summary", response_model=SummaryRead, tags=["统计"])
def statistics_summary(
    start_at: datetime,
    end_at: datetime,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> SummaryRead:
    return FinanceService(db).summary(user, start_at, end_at)


@router.get("/statistics/categories", response_model=list[CategoryStatistic], tags=["统计"])
def statistics_categories(
    start_at: datetime,
    end_at: datetime,
    transaction_type: str,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> list[CategoryStatistic]:
    return FinanceService(db).category_statistics(user, start_at, end_at, transaction_type)


@router.get("/statistics/trend", response_model=list[TrendItem], tags=["统计"])
def statistics_trend(
    start_month: Annotated[str, Query(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")],
    end_month: Annotated[str, Query(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")],
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> list[TrendItem]:
    return FinanceService(db).trend(user, start_month, end_month)


@router.get("/admin/users", response_model=list[UserRead], tags=["后台管理"])
def admin_users(
    status: str | None = None,
    _: User = Depends(admin_user),
    db: Session = Depends(get_db),
) -> list[User]:
    return AdminService(db).users(status)


@router.patch("/admin/users/{user_id}/status", response_model=UserRead, tags=["后台管理"])
def admin_update_user_status(
    user_id: int,
    payload: UserStatusUpdate,
    request: Request,
    actor: User = Depends(admin_user),
    db: Session = Depends(get_db),
) -> User:
    return AdminService(db).update_user_status(
        actor, user_id, payload.status, request.state.request_id
    )


@router.get("/admin/summary", response_model=AdminSummary, tags=["后台管理"])
def admin_summary(_: User = Depends(admin_user), db: Session = Depends(get_db)) -> AdminSummary:
    return AdminService(db).summary()


@router.get("/admin/audit-logs", response_model=list[AuditLogRead], tags=["后台管理"])
def admin_audit_logs(
    _: User = Depends(admin_user), db: Session = Depends(get_db)
) -> list[AuditLog]:
    return AdminService(db).audit_logs()

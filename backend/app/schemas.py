from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

Money = Decimal
TransactionType = Literal["income", "expense"]


class RegisterRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    username: str = Field(pattern=r"^[a-zA-Z0-9_.-]{3,50}$")
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    full_name: str = Field(min_length=1, max_length=100)


class LoginRequest(BaseModel):
    username: str
    password: str = Field(min_length=8, max_length=72)


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    username: str
    email: EmailStr
    full_name: str
    role: str
    status: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class AccountCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=1, max_length=100)
    type: Literal["cash", "bank_card", "e_wallet"]
    initial_balance: Money = Field(max_digits=19, decimal_places=4)
    currency: Literal["CNY"] = "CNY"


class AccountUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str | None = Field(default=None, min_length=1, max_length=100)
    type: Literal["cash", "bank_card", "e_wallet"] | None = None
    version: int = Field(ge=1)


class AccountRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    type: str
    currency: str
    initial_balance: Money
    current_balance: Money
    status: str
    version: int
    created_at: datetime
    updated_at: datetime


class CategoryCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=1, max_length=80)
    transaction_type: TransactionType


class CategoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    transaction_type: str
    status: str
    is_system: bool = False


class CategoryUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=1, max_length=80)


class TransactionCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    account_id: int
    category_id: int
    type: TransactionType
    amount: Money = Field(gt=0, max_digits=19, decimal_places=4)
    occurred_at: datetime
    note: str | None = Field(default=None, max_length=1000)

    @field_validator("occurred_at")
    @classmethod
    def timezone_required(cls, value: datetime) -> datetime:
        if value.tzinfo is None:
            raise ValueError("occurred_at must include timezone")
        return value


class TransactionUpdate(TransactionCreate):
    version: int = Field(ge=1)


class TransactionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    account_id: int
    category_id: int
    type: str
    amount: Money
    occurred_at: datetime
    note: str | None
    version: int
    created_at: datetime
    updated_at: datetime


class TransactionResult(BaseModel):
    transaction: TransactionRead
    account_balance: Money


class BudgetCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    category_id: int
    month: str = Field(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")
    amount: Money = Field(gt=0, max_digits=19, decimal_places=4)


class BudgetRead(BaseModel):
    id: int
    category_id: int
    category_name: str
    month: str
    amount: Money
    used_amount: Money
    remaining_amount: Money
    usage_ratio: Decimal
    status: str


class BudgetUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    amount: Money = Field(gt=0, max_digits=19, decimal_places=4)


class CategoryStatistic(BaseModel):
    category_id: int
    category_name: str
    amount: Money
    count: int
    ratio: Decimal


class TrendItem(BaseModel):
    month: str
    income: Money
    expense: Money
    balance_change: Money


class SummaryRead(BaseModel):
    income: Money
    expense: Money
    balance_change: Money
    transaction_count: int
    start_at: datetime
    end_at: datetime


class Page(BaseModel):
    items: list[TransactionRead]
    page: int
    page_size: int
    total: int


class UserStatusUpdate(BaseModel):
    status: Literal["active", "disabled"]


class AdminSummary(BaseModel):
    users: int
    active_users: int
    disabled_users: int
    accounts: int
    transactions: int
    budgets: int


class AuditLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    actor_id: int | None
    action: str
    resource_type: str
    resource_id: int | None
    request_id: str | None
    created_at: datetime

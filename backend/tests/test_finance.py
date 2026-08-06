from datetime import UTC, datetime
from decimal import Decimal

from fastapi.testclient import TestClient

from tests.conftest import register_and_login


def create_account(client: TestClient, headers: dict[str, str], balance: str = "1000.00") -> dict:
    response = client.post(
        "/api/v1/accounts",
        headers=headers,
        json={"name": "工资卡", "type": "bank_card", "initial_balance": balance},
    )
    assert response.status_code == 201
    return response.json()


def create_category(
    client: TestClient, headers: dict[str, str], name: str, transaction_type: str
) -> dict:
    response = client.post(
        "/api/v1/categories",
        headers=headers,
        json={"name": name, "transaction_type": transaction_type},
    )
    assert response.status_code == 201
    return response.json()


def test_registration_login_and_cross_user_isolation(client: TestClient) -> None:
    user_a = register_and_login(client, "alice")
    user_b = register_and_login(client, "bob")
    account = create_account(client, user_a)

    response = client.patch(
        f"/api/v1/accounts/{account['id']}",
        headers=user_b,
        json={"name": "越权修改", "version": 1},
    )
    assert response.status_code == 404
    assert response.json()["code"] == "ACCOUNT_NOT_FOUND"

    listing = client.get("/api/v1/accounts", headers=user_b)
    assert listing.status_code == 200
    assert listing.json() == []


def test_refresh_token_rotation_and_logout(client: TestClient) -> None:
    register_and_login(client, "refresh_user")
    first_cookie = client.cookies.get("finance_refresh_token")
    assert first_cookie

    refreshed = client.post("/api/v1/auth/refresh")
    assert refreshed.status_code == 200
    assert refreshed.json()["access_token"]
    assert client.cookies.get("finance_refresh_token") != first_cookie

    logout = client.post("/api/v1/auth/logout")
    assert logout.status_code == 204
    assert client.cookies.get("finance_refresh_token") is None
    client.cookies.set("finance_refresh_token", first_cookie, path="/api/v1/auth")
    rejected = client.post("/api/v1/auth/refresh")
    assert rejected.status_code == 401


def test_transaction_balance_update_delete_and_statistics(client: TestClient) -> None:
    headers = register_and_login(client, "carol")
    account = create_account(client, headers)
    expense = create_category(client, headers, "学习", "expense")
    income = create_category(client, headers, "工资", "income")
    occurred_at = datetime(2026, 8, 1, 4, 0, tzinfo=UTC).isoformat()

    created = client.post(
        "/api/v1/transactions",
        headers=headers,
        json={
            "account_id": account["id"],
            "category_id": expense["id"],
            "type": "expense",
            "amount": "128.50",
            "occurred_at": occurred_at,
            "note": "课程资料",
        },
    )
    assert created.status_code == 201
    result = created.json()
    assert result["account_balance"] == "871.5000"

    mismatch = client.post(
        "/api/v1/transactions",
        headers=headers,
        json={
            "account_id": account["id"],
            "category_id": income["id"],
            "type": "expense",
            "amount": "1.00",
            "occurred_at": occurred_at,
        },
    )
    assert mismatch.status_code == 422
    assert mismatch.json()["code"] == "CATEGORY_TYPE_MISMATCH"

    updated = client.put(
        f"/api/v1/transactions/{result['transaction']['id']}",
        headers=headers,
        json={
            "account_id": account["id"],
            "category_id": income["id"],
            "type": "income",
            "amount": "200.00",
            "occurred_at": occurred_at,
            "note": "兼职收入",
            "version": 1,
        },
    )
    assert updated.status_code == 200
    assert updated.json()["account_balance"] == "1200.0000"

    summary = client.get(
        "/api/v1/statistics/summary",
        headers=headers,
        params={
            "start_at": "2026-08-01T00:00:00Z",
            "end_at": "2026-09-01T00:00:00Z",
        },
    )
    assert summary.status_code == 200
    assert summary.json()["income"] == "200.0000"
    assert Decimal(summary.json()["expense"]) == Decimal("0")

    deleted = client.delete(
        f"/api/v1/transactions/{result['transaction']['id']}",
        headers=headers,
        params={"version": 2},
    )
    assert deleted.status_code == 204
    accounts = client.get("/api/v1/accounts", headers=headers).json()
    assert accounts[0]["current_balance"] == "1000.0000"


def test_budget_calculation_and_duplicate_protection(client: TestClient) -> None:
    headers = register_and_login(client, "david")
    account = create_account(client, headers, "0")
    category = create_category(client, headers, "餐饮", "expense")
    transaction = client.post(
        "/api/v1/transactions",
        headers=headers,
        json={
            "account_id": account["id"],
            "category_id": category["id"],
            "type": "expense",
            "amount": "1200.00",
            "occurred_at": "2026-08-05T12:00:00Z",
        },
    )
    assert transaction.status_code == 201

    payload = {"category_id": category["id"], "month": "2026-08", "amount": "1000.00"}
    budget = client.post("/api/v1/budgets", headers=headers, json=payload)
    assert budget.status_code == 201
    assert budget.json()["used_amount"] == "1200.0000"
    assert budget.json()["remaining_amount"] == "-200.0000"
    assert budget.json()["status"] == "exceeded"

    duplicate = client.post("/api/v1/budgets", headers=headers, json=payload)
    assert duplicate.status_code == 409
    assert duplicate.json()["code"] == "BUDGET_ALREADY_EXISTS"

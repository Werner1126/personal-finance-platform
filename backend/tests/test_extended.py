from datetime import UTC, datetime

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import User
from tests.conftest import register_and_login
from tests.test_finance import create_account, create_category


def test_category_budget_and_extended_statistics(client: TestClient) -> None:
    headers = register_and_login(client, "extended")
    account = create_account(client, headers, "5000")
    category = create_category(client, headers, "餐饮", "expense")

    renamed = client.patch(
        f"/api/v1/categories/{category['id']}",
        headers=headers,
        json={"name": "日常餐饮"},
    )
    assert renamed.status_code == 200
    assert renamed.json()["name"] == "日常餐饮"

    for amount, occurred_at in (("200", "2026-07-10T10:00:00Z"), ("300", "2026-08-05T10:00:00Z")):
        response = client.post(
            "/api/v1/transactions",
            headers=headers,
            json={
                "account_id": account["id"],
                "category_id": category["id"],
                "type": "expense",
                "amount": amount,
                "occurred_at": occurred_at,
            },
        )
        assert response.status_code == 201

    statistics = client.get(
        "/api/v1/statistics/categories",
        headers=headers,
        params={
            "start_at": "2026-07-01T00:00:00Z",
            "end_at": "2026-09-01T00:00:00Z",
            "transaction_type": "expense",
        },
    )
    assert statistics.status_code == 200
    assert statistics.json()[0]["amount"] == "500.0000"
    assert statistics.json()[0]["ratio"] == "1"

    trend = client.get(
        "/api/v1/statistics/trend",
        headers=headers,
        params={"start_month": "2026-07", "end_month": "2026-09"},
    )
    assert trend.status_code == 200
    assert [item["month"] for item in trend.json()] == ["2026-07", "2026-08", "2026-09"]
    assert trend.json()[2]["expense"] == "0"

    budget = client.post(
        "/api/v1/budgets",
        headers=headers,
        json={"category_id": category["id"], "month": "2026-08", "amount": "400"},
    )
    assert budget.status_code == 201
    updated = client.patch(
        f"/api/v1/budgets/{budget.json()['id']}",
        headers=headers,
        json={"amount": "250"},
    )
    assert updated.status_code == 200
    assert updated.json()["status"] == "exceeded"
    assert (
        client.delete(f"/api/v1/budgets/{budget.json()['id']}", headers=headers).status_code == 204
    )

    archive = client.post(f"/api/v1/categories/{category['id']}/archive", headers=headers)
    assert archive.status_code == 200
    blocked_delete = client.delete(f"/api/v1/categories/{category['id']}", headers=headers)
    assert blocked_delete.status_code == 409
    assert blocked_delete.json()["code"] == "CATEGORY_IN_USE"


def test_admin_status_summary_and_audit(client: TestClient, db: Session) -> None:
    user_headers = register_and_login(client, "managed_user")
    user_id = client.get("/api/v1/auth/me", headers=user_headers).json()["id"]
    admin = User(
        username="admin",
        email="admin@example.com",
        password_hash=hash_password("admin-password-123"),
        full_name="Administrator",
        role="admin",
    )
    db.add(admin)
    db.commit()
    admin_headers = {
        "Authorization": "Bearer "
        + client.post(
            "/api/v1/auth/login",
            json={"username": "admin", "password": "admin-password-123"},
        ).json()["access_token"]
    }

    forbidden = client.get("/api/v1/admin/summary", headers=user_headers)
    assert forbidden.status_code == 403
    summary = client.get("/api/v1/admin/summary", headers=admin_headers)
    assert summary.status_code == 200
    assert summary.json()["users"] == 2

    disabled = client.patch(
        f"/api/v1/admin/users/{user_id}/status",
        headers=admin_headers,
        json={"status": "disabled"},
    )
    assert disabled.status_code == 200
    assert disabled.json()["status"] == "disabled"
    assert client.get("/api/v1/auth/me", headers=user_headers).status_code == 401

    audit = client.get("/api/v1/admin/audit-logs", headers=admin_headers)
    assert audit.status_code == 200
    assert audit.json()[0]["action"] == "user.status.update"
    assert audit.json()[0]["request_id"]

    cannot_disable_self = client.patch(
        f"/api/v1/admin/users/{admin.id}/status",
        headers=admin_headers,
        json={"status": "disabled"},
    )
    assert cannot_disable_self.status_code == 409


def test_future_transaction_and_range_validation(client: TestClient) -> None:
    headers = register_and_login(client, "boundaries")
    account = create_account(client, headers)
    category = create_category(client, headers, "交通", "expense")
    future = datetime(2099, 1, 1, tzinfo=UTC).isoformat()
    response = client.post(
        "/api/v1/transactions",
        headers=headers,
        json={
            "account_id": account["id"],
            "category_id": category["id"],
            "type": "expense",
            "amount": "1.00",
            "occurred_at": future,
        },
    )
    assert response.status_code == 422
    assert response.json()["code"] == "OCCURRED_AT_INVALID"

    invalid_trend = client.get(
        "/api/v1/statistics/trend",
        headers=headers,
        params={"start_month": "2020-01", "end_month": "2026-01"},
    )
    assert invalid_trend.status_code == 422

"""Verify the deployed finance workflow through Nginx."""

from __future__ import annotations

import argparse
import json
from datetime import UTC, datetime, timedelta

import httpx


def require(response: httpx.Response, status: int) -> dict:
    if response.status_code != status:
        raise RuntimeError(
            f"{response.request.method} {response.request.url}: "
            f"{response.status_code} {response.text}"
        )
    return response.json() if response.content else {}


def auth(client: httpx.Client, username: str, password: str) -> dict[str, str]:
    result = require(
        client.post("/auth/login", json={"username": username, "password": password}), 200
    )
    return {"Authorization": f"Bearer {result['access_token']}"}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default="http://localhost:8081/api/v1")
    parser.add_argument("--admin-password", required=True)
    args = parser.parse_args()
    stamp = datetime.now(UTC).strftime("%Y%m%d%H%M%S")
    password = "e2e-finance-password-123"

    with httpx.Client(base_url=args.base_url, timeout=20) as client:
        username = f"e2e_{stamp}"
        require(
            client.post(
                "/auth/register",
                json={
                    "username": username,
                    "email": f"{username}@example.com",
                    "password": password,
                    "full_name": "E2E Finance User",
                },
            ),
            201,
        )
        user = auth(client, username, password)
        account = require(
            client.post(
                "/accounts",
                headers=user,
                json={"name": "E2E银行卡", "type": "bank_card", "initial_balance": "1000"},
            ),
            201,
        )
        categories = require(client.get("/categories", headers=user), 200)
        expense = next(item for item in categories if item["transaction_type"] == "expense")
        transaction = require(
            client.post(
                "/transactions",
                headers=user,
                json={
                    "account_id": account["id"],
                    "category_id": expense["id"],
                    "type": "expense",
                    "amount": "128.50",
                    "occurred_at": (datetime.now(UTC) - timedelta(minutes=1)).isoformat(),
                    "note": "E2E synthetic transaction",
                },
            ),
            201,
        )
        month = datetime.now(UTC).strftime("%Y-%m")
        budget = require(
            client.post(
                "/budgets",
                headers=user,
                json={"category_id": expense["id"], "month": month, "amount": "100"},
            ),
            201,
        )
        start = datetime.now(UTC).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        end = (start.replace(day=28) + timedelta(days=4)).replace(day=1)
        summary = require(
            client.get(
                "/statistics/summary",
                headers=user,
                params={"start_at": start.isoformat(), "end_at": end.isoformat()},
            ),
            200,
        )
        require(
            client.get(
                "/statistics/summary",
                headers=user,
                params={"start_at": start.isoformat(), "end_at": end.isoformat()},
            ),
            200,
        )
        admin = auth(client, "admin", args.admin_password)
        admin_summary = require(client.get("/admin/summary", headers=admin), 200)
        print(
            json.dumps(
                {
                    "result": "passed",
                    "account_id": account["id"],
                    "transaction_id": transaction["transaction"]["id"],
                    "budget_id": budget["id"],
                    "expense": summary["expense"],
                    "system_users": admin_summary["users"],
                },
                ensure_ascii=False,
                indent=2,
            )
        )


if __name__ == "__main__":
    main()

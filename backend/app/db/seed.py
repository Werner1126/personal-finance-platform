import argparse

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models import Category, User

SYSTEM_CATEGORIES = [
    ("工资", "income"),
    ("奖金", "income"),
    ("餐饮", "expense"),
    ("交通", "expense"),
    ("学习", "expense"),
    ("居住", "expense"),
]


def seed(admin_password: str) -> None:
    with SessionLocal() as db:
        admin = db.scalar(select(User).where(User.username == "admin"))
        if admin is None:
            db.add(
                User(
                    username="admin",
                    email="admin@example.com",
                    password_hash=hash_password(admin_password),
                    full_name="System Administrator",
                    role="admin",
                )
            )
        for name, transaction_type in SYSTEM_CATEGORIES:
            exists = db.scalar(
                select(Category.id).where(
                    Category.user_id.is_(None),
                    Category.normalized_name == name.casefold(),
                    Category.transaction_type == transaction_type,
                )
            )
            if not exists:
                db.add(
                    Category(
                        user_id=None,
                        name=name,
                        normalized_name=name.casefold(),
                        transaction_type=transaction_type,
                    )
                )
        db.commit()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--admin-password", required=True)
    arguments = parser.parse_args()
    seed(arguments.admin_password)


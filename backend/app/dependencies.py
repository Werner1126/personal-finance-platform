from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.exceptions import AppError
from app.core.security import decode_access_token
from app.db.session import get_db
from app.models import User

bearer = HTTPBearer(auto_error=False)


def current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        raise AppError(401, "AUTH_REQUIRED", "Authentication is required")
    user_id, version = decode_access_token(credentials.credentials)
    user = db.get(User, user_id)
    if user is None or user.status != "active" or user.token_version != version:
        raise AppError(401, "SESSION_INVALID", "Session is no longer valid")
    return user


def admin_user(user: User = Depends(current_user)) -> User:
    if user.role != "admin":
        raise AppError(403, "ADMIN_REQUIRED", "Administrator permission is required")
    return user


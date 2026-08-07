import logging

from redis import Redis
from redis.exceptions import RedisError

from app.core.config import settings

logger = logging.getLogger(__name__)
client = Redis.from_url(settings.redis_url, decode_responses=True, socket_timeout=0.2)


def get(key: str) -> str | None:
    if settings.database_url.startswith("sqlite"):
        return None
    try:
        value = client.get(key)
        return value if isinstance(value, str) else None
    except RedisError:
        logger.warning("cache_read_failed key=%s", key)
        return None


def set_value(key: str, value: str, ttl: int = 300) -> None:
    if settings.database_url.startswith("sqlite"):
        return
    try:
        client.setex(key, ttl, value)
    except RedisError:
        logger.warning("cache_write_failed key=%s", key)


def invalidate_user(user_id: int) -> None:
    if settings.database_url.startswith("sqlite"):
        return
    try:
        keys = list(client.scan_iter(match=f"finance:stats:{user_id}:*", count=100))
        if keys:
            client.delete(*keys)
    except RedisError:
        logger.warning("cache_invalidation_failed user_id=%s", user_id)

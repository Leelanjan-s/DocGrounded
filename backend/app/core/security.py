from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

import jwt
import redis
from app.core.config import settings
from loguru import logger
from pwdlib import PasswordHash

# Argon2 password hasher via pwdlib
pwd_hasher = PasswordHash.recommended()

# Optional Redis connection for token revocation
redis_client: Optional[redis.Redis] = None
_in_memory_blacklist: set[str] = set()
try:
    redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)
    redis_client.ping()
    logger.info("Connected to Redis successfully for token blacklist.")
except Exception as e:
    logger.warning(
        f"Could not connect to Redis for token blacklist ({e}). Using in-memory store fallback."
    )
    redis_client = None


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_hasher.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_hasher.hash(password)


def create_access_token(
    data: Dict[str, Any], expires_delta: Optional[timedelta] = None
) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire, "type": "access"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(
    data: Dict[str, Any], expires_delta: Optional[timedelta] = None
) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    )
    to_encode.update({"exp": expire, "type": "refresh"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> Dict[str, Any]:
    try:
        return jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
    except jwt.PyJWTError as e:
        logger.error(f"JWT Decode error: {e}")
        raise


def blacklist_token(token: str, expires_in_seconds: int) -> None:
    """Add a token to the blacklist to revoke it."""
    if redis_client:
        try:
            redis_client.setex(f"blacklist:{token}", expires_in_seconds, "true")
            return
        except Exception as e:
            logger.error(f"Failed to blacklist token in Redis: {e}")
    _in_memory_blacklist.add(token)


def is_token_blacklisted(token: str) -> bool:
    """Check if token is blacklisted."""
    if redis_client:
        try:
            return redis_client.get(f"blacklist:{token}") is not None
        except Exception as e:
            logger.error(f"Failed to check token blacklist in Redis: {e}")
    return token in _in_memory_blacklist

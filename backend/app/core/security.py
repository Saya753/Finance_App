from datetime import datetime, timedelta, timezone
from typing import Any

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from fastapi import Depends

from app.core.config import get_settings
from app.core.database import get_db
from app.modules.users.repositories import UserRepository
from app.modules.users.models import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")
settings = get_settings()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def _get_jwt_secret_key() -> str:
    return (
        getattr(settings, "jwt_secret_key", None)
        or getattr(settings, "SECRET_KEY", None)
        or "change-this-secret-key"
    )


def _get_jwt_algorithm() -> str:
    return (
        getattr(settings, "jwt_algorithm", None)
        or getattr(settings, "ALGORITHM", None)
        or "HS256"
    )


def _get_access_expire_minutes() -> int:
    return int(getattr(settings, "jwt_access_token_expire_minutes", 30))


def _get_refresh_expire_days() -> int:
    return int(getattr(settings, "jwt_refresh_token_expire_days", 7))


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def _build_token_payload(
    user_id: int | str | dict[str, Any],
    token_type: str,
    expire: datetime,
    extra: dict[str, Any] | None = None,
) -> dict[str, Any]:
    now = datetime.now(timezone.utc)
    payload_extra: dict[str, Any] = {}

    if isinstance(user_id, dict):
        payload_extra.update(user_id)
        subject = payload_extra.pop("sub", None) or payload_extra.pop("user_id", None)
    else:
        subject = user_id

    if subject is None:
        raise ValueError("Token subject is required.")

    payload: dict[str, Any] = {
        "sub": str(subject),
        "type": token_type,
        "iat": int(now.timestamp()),
        "exp": int(expire.timestamp()),
    }

    payload.update(payload_extra)

    if extra:
        payload.update(extra)

    return payload


def create_access_token(
    user_id: int | str | dict[str, Any],
    extra: dict[str, Any] | None = None,
) -> str:
    now = datetime.now(timezone.utc)
    expire = now + timedelta(minutes=_get_access_expire_minutes())

    payload = _build_token_payload(
        user_id=user_id,
        token_type="access",
        expire=expire,
        extra=extra,
    )

    return jwt.encode(payload, _get_jwt_secret_key(), algorithm=_get_jwt_algorithm())


def create_refresh_token(
    user_id: int | str | dict[str, Any],
    extra: dict[str, Any] | None = None,
) -> str:
    now = datetime.now(timezone.utc)
    expire = now + timedelta(days=_get_refresh_expire_days())

    payload = _build_token_payload(
        user_id=user_id,
        token_type="refresh",
        expire=expire,
        extra=extra,
    )

    return jwt.encode(payload, _get_jwt_secret_key(), algorithm=_get_jwt_algorithm())


def decode_token(token: str) -> dict[str, Any]:
    try:
        return jwt.decode(
            token,
            _get_jwt_secret_key(),
            algorithms=[_get_jwt_algorithm()],
            options={"require": ["exp", "sub"]},
        )
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expired",
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
        )
async def get_current_user_id(token: str = Depends(oauth2_scheme)) -> int:
    payload = decode_token(token)

    if payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type",
        )

    sub = payload.get("sub")
    if not sub:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
        )

    try:
        return int(sub)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token subject",
        )


async def get_current_user(
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
) -> User:

    user_repository = UserRepository(db)

    user = user_repository.get_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User is inactive",
        )

    return user
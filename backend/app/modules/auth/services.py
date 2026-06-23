from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import jwt, JWTError
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.modules.auth.repositories import AuthRepository
from app.modules.auth.schemas import RegisterRequest, LoginRequest, UpdateProfileRequest

# همین تنظیمات مرکزی app/core/config.py توسط app/core/security.py هم استفاده می‌شود.
# قبلاً اینجا یک SECRET_KEY هاردکد و جدا تعریف شده بود که باعث می‌شد توکن صادرشده
# توسط لاگین/ثبت‌نام، روی روت‌های دیگر (transactions, budgets, ...) معتبر شناخته نشود.
_settings = get_settings()

SECRET_KEY = _settings.jwt_secret_key
ALGORITHM = _settings.jwt_algorithm
ACCESS_TOKEN_EXPIRE_MINUTES = _settings.jwt_access_token_expire_minutes
REFRESH_TOKEN_EXPIRE_DAYS = _settings.jwt_refresh_token_expire_days


password_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
bearer_scheme = HTTPBearer()


class AuthService:
    def __init__(self, repository: AuthRepository):
        self.repository = repository

    def hash_password(self, password: str):
        if len(password.encode("utf-8")) > 72:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password is too long. Maximum length is 72 bytes.",
            )

        return password_context.hash(password)

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        return password_context.verify(plain_password, hashed_password)

    def create_access_token(self, user_id: int) -> str:
        expires_at = datetime.now(timezone.utc) + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        )

        payload = {
            "sub": str(user_id),
            "type": "access",
            "exp": expires_at,
        }

        return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

    def create_refresh_token(self, user_id: int) -> str:
        expires_at = datetime.now(timezone.utc) + timedelta(
            days=REFRESH_TOKEN_EXPIRE_DAYS
        )

        payload = {
            "sub": str(user_id),
            "type": "refresh",
            "exp": expires_at,
        }

        token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

        self.repository.create_refresh_token(
            user_id=user_id,
            token=token,
            expires_at=expires_at,
        )

        return token

    def decode_token(self, token: str) -> dict:
        try:
            return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        except JWTError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
            )

    def register(self, data: RegisterRequest):
        existing_username = self.repository.get_user_by_username(data.username)

        if existing_username:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already exists",
            )

        existing_email = self.repository.get_user_by_email(str(data.email))

        if existing_email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already exists",
            )

        existing_phone = self.repository.get_user_by_phone_number(data.phone_number)

        if existing_phone:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Phone number already exists",
            )

        hashed_password = self.hash_password(data.password)

        user = self.repository.create_user(
            first_name=data.first_name,
            last_name=data.last_name,
            username=data.username,
            phone_number=data.phone_number,
            email=str(data.email),
            hashed_password=hashed_password,
        )

        access_token = self.create_access_token(user.id)
        refresh_token = self.create_refresh_token(user.id)

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "user": user,
        }

    def login(self, data: LoginRequest):
        user = self.repository.get_user_by_username(data.username)

        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid username or password",
            )

        if not self.verify_password(data.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid username or password",
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is disabled",
            )

        access_token = self.create_access_token(user.id)
        refresh_token = self.create_refresh_token(user.id)

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "user": user,
        }

    def get_user_from_token(self, token: str):
        payload = self.decode_token(token)

        token_type = payload.get("type")

        if token_type != "access":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type",
            )

        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token payload",
            )

        user = self.repository.get_user_by_id(int(user_id))

        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found",
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is disabled",
            )

        return user

    def refresh_access_token(self, refresh_token: str):
        payload = self.decode_token(refresh_token)

        token_type = payload.get("type")

        if token_type != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type",
            )

        db_refresh_token = self.repository.get_refresh_token(refresh_token)

        if not db_refresh_token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token not found",
            )

        if db_refresh_token.is_revoked:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token revoked",
            )

        if db_refresh_token.expires_at < datetime.now(timezone.utc):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token expired",
            )

        user_id = int(payload.get("sub"))

        user = self.repository.get_user_by_id(user_id)

        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found",
            )

        access_token = self.create_access_token(user.id)

        return {
            "accessToken": access_token,
            "tokenType": "bearer",
        }

    def logout(self, refresh_token: Optional[str] = None):
        if refresh_token:
            self.repository.revoke_refresh_token(refresh_token)

        return {"message": "Logged out successfully"}
    
    def update_profile(self, current_user, data: UpdateProfileRequest):
        if data.username and data.username != current_user.username:
            existing_username = self.repository.get_user_by_username(data.username)

            if existing_username:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Username already exists",
                )

        if data.email and str(data.email) != current_user.email:
            existing_email = self.repository.get_user_by_email(str(data.email))

            if existing_email:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Email already exists",
                )

        if data.phone_number and data.phone_number != current_user.phone_number:
            existing_phone = self.repository.get_user_by_phone_number(data.phone_number)

            if existing_phone:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Phone number already exists",
                )

        user = self.repository.update_user_profile(
            user=current_user,
            first_name=data.first_name,
            last_name=data.last_name,
            username=data.username,
            phone_number=data.phone_number,
            email=str(data.email) if data.email else None,
        )

        return user

    def delete_account(self, current_user):
        self.repository.revoke_all_user_refresh_tokens(current_user.id)

        self.repository.deactivate_user(current_user)

        return {
            "message": "Account deleted successfully"
        }


def get_auth_service(db: Session = Depends(get_db)) -> AuthService:
    repository = AuthRepository(db)
    return AuthService(repository)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    auth_service: AuthService = Depends(get_auth_service),
):
    token = credentials.credentials
    return auth_service.get_user_from_token(token)


def get_current_user_id(current_user=Depends(get_current_user)) -> int:
    return current_user.id
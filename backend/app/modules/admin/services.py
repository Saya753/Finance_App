from datetime import datetime, timedelta, timezone
from fastapi import HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from app.modules.admin.repositories import AdminRepository
from app.modules.admin.schemas import (
    AdminLoginRequest,
    AdminLoginResponse,
    AdminUsersListResponse,
    AdminStatsResponse,
)

ADMIN_SECRET_KEY = "CHANGE_THIS_ADMIN_SECRET_KEY"
ADMIN_ALGORITHM = "HS256"
ADMIN_ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 12

ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin12345"


admin_security = HTTPBearer()


class AdminService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = AdminRepository(db)

    def create_admin_access_token(self, data: dict):
        to_encode = data.copy()
        expire = datetime.now(timezone.utc) + timedelta(
            minutes=ADMIN_ACCESS_TOKEN_EXPIRE_MINUTES
        )
        to_encode.update({"exp": expire})
        return jwt.encode(to_encode, ADMIN_SECRET_KEY, algorithm=ADMIN_ALGORITHM)

    def login(self, data: AdminLoginRequest):
        if data.username != ADMIN_USERNAME or data.password != ADMIN_PASSWORD:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid admin username or password",
            )

        token = self.create_admin_access_token(
            {
                "sub": data.username,
                "role": "admin",
            }
        )

        return AdminLoginResponse(
            access_token=token,
            token_type="bearer",
            username=data.username,
        )

    def get_users(self):
        users = self.repository.get_users()

        return AdminUsersListResponse(
            users=users,
            total=len(users),
        )

    def delete_user(self, user_id: int):
        user = self.repository.get_user_by_id(user_id)

        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        self.repository.delete_user(user)

        return {
            "message": "User deleted successfully",
            "user_id": user_id,
        }

    def update_user_status(self, user_id: int, is_active: bool):
        user = self.repository.get_user_by_id(user_id)

        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        updated_user = self.repository.update_user_status(user, is_active)

        return updated_user

    def get_stats(self):
        return AdminStatsResponse(
            total_users=self.repository.count_total_users(),
            active_users=self.repository.count_active_users(),
            inactive_users=self.repository.count_inactive_users(),
            verified_users=self.repository.count_verified_users(),
        )


def verify_admin_token(
    credentials: HTTPAuthorizationCredentials = Depends(admin_security),
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            ADMIN_SECRET_KEY,
            algorithms=[ADMIN_ALGORITHM],
        )

        username = payload.get("sub")
        role = payload.get("role")

        if username is None or role != "admin":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid admin token",
            )

        return {
            "username": username,
            "role": role,
        }

    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired admin token",
        )

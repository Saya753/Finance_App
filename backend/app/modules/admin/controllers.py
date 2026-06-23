from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.modules.admin.services import AdminService, verify_admin_token
from app.modules.admin.schemas import (
    AdminLoginRequest,
    AdminLoginResponse,
    AdminUsersListResponse,
    AdminUserResponse,
    AdminUserStatusUpdateRequest,
    AdminStatsResponse,
)


admin_router = APIRouter(
    prefix="/admin",
    tags=["Admin"],
)


@admin_router.post("/login", response_model=AdminLoginResponse)
def admin_login(
    data: AdminLoginRequest,
    db: Session = Depends(get_db),
):
    service = AdminService(db)
    return service.login(data)


@admin_router.get(
    "/users",
    response_model=AdminUsersListResponse,
    dependencies=[Depends(verify_admin_token)],
)
def get_users(
    db: Session = Depends(get_db),
):
    service = AdminService(db)
    return service.get_users()


@admin_router.get(
    "/stats",
    response_model=AdminStatsResponse,
    dependencies=[Depends(verify_admin_token)],
)
def get_stats(
    db: Session = Depends(get_db),
):
    service = AdminService(db)
    return service.get_stats()


@admin_router.patch(
    "/users/{user_id}/status",
    response_model=AdminUserResponse,
    dependencies=[Depends(verify_admin_token)],
)
def update_user_status(
    user_id: int,
    data: AdminUserStatusUpdateRequest,
    db: Session = Depends(get_db),
):
    service = AdminService(db)
    return service.update_user_status(user_id, data.is_active)


@admin_router.delete(
    "/users/{user_id}",
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(verify_admin_token)],
)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
):
    service = AdminService(db)
    return service.delete_user(user_id)

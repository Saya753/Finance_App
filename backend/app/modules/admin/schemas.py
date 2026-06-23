from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime


class AdminLoginRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=4, max_length=100)


class AdminLoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    username: str


class AdminUserResponse(BaseModel):
    id: int
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    username: str
    phone_number: Optional[str] = None
    email: Optional[EmailStr] = None
    is_active: bool
    is_verified: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AdminUsersListResponse(BaseModel):
    users: List[AdminUserResponse]
    total: int


class AdminUserStatusUpdateRequest(BaseModel):
    is_active: bool


class AdminStatsResponse(BaseModel):
    total_users: int
    active_users: int
    inactive_users: int
    verified_users: int

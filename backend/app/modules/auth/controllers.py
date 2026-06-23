from fastapi import APIRouter, Depends, status
from app.modules.auth.schemas import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    UserResponse,
    RefreshTokenRequest,
    LogoutRequest,
    MessageResponse,
    UpdateProfileRequest,
)
from app.modules.auth.services import (
    AuthService,
    get_auth_service,
    get_current_user,
)


auth_router = APIRouter(
    prefix="/auth",
    tags=["Auth"],
)


@auth_router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register new user",
)
def register(
    data: RegisterRequest,
    auth_service: AuthService = Depends(get_auth_service),
):
    return auth_service.register(data)


@auth_router.post(
    "/login",
    response_model=TokenResponse,
    summary="Login with username and password",
)
def login(
    data: LoginRequest,
    auth_service: AuthService = Depends(get_auth_service),
):
    return auth_service.login(data)


@auth_router.post(
    "/refresh",
    summary="Refresh access token",
)
def refresh_token(
    data: RefreshTokenRequest,
    auth_service: AuthService = Depends(get_auth_service),
):
    return auth_service.refresh_access_token(data.refresh_token)


@auth_router.post(
    "/logout",
    response_model=MessageResponse,
    summary="Logout user",
)
def logout(
    data: LogoutRequest,
    auth_service: AuthService = Depends(get_auth_service),
):
    return auth_service.logout(data.refresh_token)


@auth_router.get(
    "/me",
    response_model=UserResponse,
    summary="Get current authenticated user",
)
def get_me(
    current_user=Depends(get_current_user),
):
    return current_user

@auth_router.put(
    "/update-profile",
    response_model=UserResponse,
    summary="Update current authenticated user's profile",
)
def update_profile(
    data: UpdateProfileRequest,
    current_user=Depends(get_current_user),
    auth_service: AuthService = Depends(get_auth_service),
):
    return auth_service.update_profile(current_user, data)


@auth_router.delete(
    "/delete-account",
    response_model=MessageResponse,
    summary="Delete current authenticated user's account",
)
def delete_account(
    current_user=Depends(get_current_user),
    auth_service: AuthService = Depends(get_auth_service),
):
    return auth_service.delete_account(current_user)

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user_id

from app.modules.category.repositories import CategoryRepository
from app.modules.category.services import CategoryService
from app.modules.category.schemas import (
    CategoryCreate,
    CategoryUpdate,
    CategoryResponse,
    CategoryListResponse,
    CategoryDeleteResponse,
)


category_router = APIRouter(
    prefix="/categories",
    tags=["Categories"],
)


def get_category_service(
    db: Session = Depends(get_db),
) -> CategoryService:
    repository = CategoryRepository(db)
    return CategoryService(repository)


@category_router.post(
    "",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_category(
    payload: CategoryCreate,
    user_id: int = Depends(get_current_user_id),
    service: CategoryService = Depends(get_category_service),
):
    return service.create_category(
        user_id=user_id,
        payload=payload,
    )


@category_router.get(
    "",
    response_model=CategoryListResponse,
)
def get_categories(
    user_id: int = Depends(get_current_user_id),
    service: CategoryService = Depends(get_category_service),
):
    return service.get_categories(user_id)


@category_router.get(
    "/{category_id}",
    response_model=CategoryResponse,
)
def get_category(
    category_id: int,
    user_id: int = Depends(get_current_user_id),
    service: CategoryService = Depends(get_category_service),
):
    return service.get_category(
        user_id=user_id,
        category_id=category_id,
    )


@category_router.patch(
    "/{category_id}",
    response_model=CategoryResponse,
)
def update_category(
    category_id: int,
    payload: CategoryUpdate,
    user_id: int = Depends(get_current_user_id),
    service: CategoryService = Depends(get_category_service),
):
    return service.update_category(
        user_id=user_id,
        category_id=category_id,
        payload=payload,
    )


@category_router.delete(
    "/{category_id}",
    response_model=CategoryDeleteResponse,
)
def delete_category(
    category_id: int,
    user_id: int = Depends(get_current_user_id),
    service: CategoryService = Depends(get_category_service),
):
    return service.delete_category(
        user_id=user_id,
        category_id=category_id,
    )

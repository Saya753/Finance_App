from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError

from app.modules.category.repositories import CategoryRepository
from app.modules.category.schemas import CategoryCreate, CategoryUpdate


class CategoryService:
    def __init__(self, repository: CategoryRepository):
        self.repository = repository

    def create_category(
        self,
        user_id: int,
        payload: CategoryCreate,
    ):
        existing_category = self.repository.get_by_name(
            user_id=user_id,
            name=payload.name,
        )

        if existing_category:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Category with this name already exists",
            )

        data = payload.model_dump()
        data["user_id"] = user_id

        try:
            return self.repository.create(data)

        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Category with this name already exists",
            )

    def get_categories(self, user_id: int):
        categories = self.repository.get_user_categories(user_id)

        return {
            "items": categories,
            "total": len(categories),
        }

    def get_category(
        self,
        user_id: int,
        category_id: int,
    ):
        category = self.repository.get_user_category_by_id(
            user_id=user_id,
            category_id=category_id,
        )

        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found",
            )

        return category

    def update_category(
        self,
        user_id: int,
        category_id: int,
        payload: CategoryUpdate,
    ):
        category = self.get_category(
            user_id=user_id,
            category_id=category_id,
        )

        data = payload.model_dump(exclude_unset=True)

        if not data:
            return category

        if "name" in data:
            existing_category = self.repository.get_by_name(
                user_id=user_id,
                name=data["name"],
            )

            if existing_category and existing_category.id != category.id:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Category with this name already exists",
                )

        try:
            return self.repository.update(category, data)

        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Category with this name already exists",
            )

    def delete_category(
        self,
        user_id: int,
        category_id: int,
    ):
        category = self.get_category(
            user_id=user_id,
            category_id=category_id,
        )

        try:
            self.repository.delete(category)

        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot delete this category because it is used by other records",
            )

        return {
            "success": True,
            "message": "Category deleted successfully",
        }

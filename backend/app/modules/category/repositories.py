from typing import Optional, List

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.modules.category.models import Category


class CategoryRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, data: dict) -> Category:
        category = Category(**data)

        self.db.add(category)
        self.db.commit()
        self.db.refresh(category)

        return category

    def get_by_id(self, category_id: int) -> Optional[Category]:
        return (
            self.db.query(Category)
            .filter(Category.id == category_id)
            .first()
        )

    def get_user_category_by_id(
        self,
        user_id: int,
        category_id: int,
    ) -> Optional[Category]:
        return (
            self.db.query(Category)
            .filter(
                Category.id == category_id,
                Category.user_id == user_id,
            )
            .first()
        )

    def get_user_categories(self, user_id: int) -> List[Category]:
        return (
            self.db.query(Category)
            .filter(Category.user_id == user_id)
            .order_by(Category.name.asc())
            .all()
        )

    def get_by_name(
        self,
        user_id: int,
        name: str,
    ) -> Optional[Category]:
        normalized_name = name.strip().lower()

        return (
            self.db.query(Category)
            .filter(
                Category.user_id == user_id,
                func.lower(Category.name) == normalized_name,
            )
            .first()
        )

    def update(
        self,
        category: Category,
        data: dict,
    ) -> Category:
        for key, value in data.items():
            setattr(category, key, value)

        self.db.commit()
        self.db.refresh(category)

        return category

    def delete(self, category: Category) -> None:
        self.db.delete(category)
        self.db.commit()

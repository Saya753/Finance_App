from typing import Optional, List

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.modules.tag.models import Tag


class TagRepository:

    def __init__(self, db: Session):
        self.db = db

    def create(self, data: dict) -> Tag:

        tag = Tag(**data)

        self.db.add(tag)
        self.db.commit()
        self.db.refresh(tag)

        return tag

    def get_by_id(self, tag_id: int) -> Optional[Tag]:

        return (
            self.db.query(Tag)
            .filter(Tag.id == tag_id)
            .first()
        )

    def get_user_tag_by_id(
        self,
        user_id: int,
        tag_id: int,
    ) -> Optional[Tag]:

        return (
            self.db.query(Tag)
            .filter(
                Tag.id == tag_id,
                Tag.user_id == user_id,
            )
            .first()
        )

    def get_user_tags(self, user_id: int) -> List[Tag]:

        return (
            self.db.query(Tag)
            .filter(Tag.user_id == user_id)
            .order_by(Tag.name.asc())
            .all()
        )

    def get_by_name(
        self,
        user_id: int,
        name: str,
    ) -> Optional[Tag]:

        normalized_name = name.strip().lower()

        return (
            self.db.query(Tag)
            .filter(
                Tag.user_id == user_id,
                func.lower(Tag.name) == normalized_name,
            )
            .first()
        )

    def update(
        self,
        tag: Tag,
        data: dict,
    ) -> Tag:

        for key, value in data.items():
            setattr(tag, key, value)

        self.db.commit()
        self.db.refresh(tag)

        return tag

    def delete(self, tag: Tag) -> None:

        self.db.delete(tag)
        self.db.commit()

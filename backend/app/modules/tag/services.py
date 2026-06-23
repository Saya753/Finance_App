from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError

from app.modules.tag.repositories import TagRepository
from app.modules.tag.schemas import TagCreate, TagUpdate


class TagService:

    def __init__(self, repository: TagRepository):
        self.repository = repository

    def create_tag(
        self,
        user_id: int,
        payload: TagCreate,
    ):

        existing_tag = self.repository.get_by_name(
            user_id=user_id,
            name=payload.name,
        )

        if existing_tag:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Tag with this name already exists",
            )

        data = payload.model_dump()
        data["user_id"] = user_id

        try:
            return self.repository.create(data)

        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Tag with this name already exists",
            )

    def get_tags(self, user_id: int):

        tags = self.repository.get_user_tags(user_id)

        return {
            "items": tags,
            "total": len(tags),
        }

    def get_tag(
        self,
        user_id: int,
        tag_id: int,
    ):

        tag = self.repository.get_user_tag_by_id(
            user_id=user_id,
            tag_id=tag_id,
        )

        if not tag:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Tag not found",
            )

        return tag

    def update_tag(
        self,
        user_id: int,
        tag_id: int,
        payload: TagUpdate,
    ):

        tag = self.get_tag(
            user_id=user_id,
            tag_id=tag_id,
        )

        data = payload.model_dump(exclude_unset=True)

        if not data:
            return tag

        if "name" in data:

            existing_tag = self.repository.get_by_name(
                user_id=user_id,
                name=data["name"],
            )

            if existing_tag and existing_tag.id != tag.id:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Tag with this name already exists",
                )

        try:
            return self.repository.update(tag, data)

        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Tag with this name already exists",
            )

    def delete_tag(
        self,
        user_id: int,
        tag_id: int,
    ):

        tag = self.get_tag(
            user_id=user_id,
            tag_id=tag_id,
        )

        try:
            self.repository.delete(tag)

        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot delete this tag because it is used by transactions",
            )

        return {
            "success": True,
            "message": "Tag deleted successfully",
        }

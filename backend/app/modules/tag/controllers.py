from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user_id

from app.modules.tag.repositories import TagRepository
from app.modules.tag.services import TagService
from app.modules.tag.schemas import (
    TagCreate,
    TagUpdate,
    TagResponse,
    TagListResponse,
    TagDeleteResponse,
)


tag_router = APIRouter(
    prefix="/tags",
    tags=["Tags"],
)


def get_tag_service(
    db: Session = Depends(get_db),
) -> TagService:

    repository = TagRepository(db)

    return TagService(repository)


@tag_router.post(
    "",
    response_model=TagResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_tag(
    payload: TagCreate,
    user_id: int = Depends(get_current_user_id),
    service: TagService = Depends(get_tag_service),
):

    return service.create_tag(
        user_id=user_id,
        payload=payload,
    )


@tag_router.get(
    "",
    response_model=TagListResponse,
)
def get_tags(
    user_id: int = Depends(get_current_user_id),
    service: TagService = Depends(get_tag_service),
):

    return service.get_tags(user_id)


@tag_router.get(
    "/{tag_id}",
    response_model=TagResponse,
)
def get_tag(
    tag_id: int,
    user_id: int = Depends(get_current_user_id),
    service: TagService = Depends(get_tag_service),
):

    return service.get_tag(
        user_id=user_id,
        tag_id=tag_id,
    )


@tag_router.patch(
    "/{tag_id}",
    response_model=TagResponse,
)
def update_tag(
    tag_id: int,
    payload: TagUpdate,
    user_id: int = Depends(get_current_user_id),
    service: TagService = Depends(get_tag_service),
):

    return service.update_tag(
        user_id=user_id,
        tag_id=tag_id,
        payload=payload,
    )


@tag_router.delete(
    "/{tag_id}",
    response_model=TagDeleteResponse,
)
def delete_tag(
    tag_id: int,
    user_id: int = Depends(get_current_user_id),
    service: TagService = Depends(get_tag_service),
):

    return service.delete_tag(
        user_id=user_id,
        tag_id=tag_id,
    )

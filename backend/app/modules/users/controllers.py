import os
from uuid import uuid4

from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.exceptions import BadRequestError

from app.core.security import get_current_user

from app.modules.users.models import User
from app.modules.users.repositories import UserRepository
from app.modules.users.schemas import UserUpdate
from app.modules.users.services import UserService


user_router = APIRouter(
    prefix="/users",
    tags=["Users"],
)


def get_user_repository(
    db: Session = Depends(get_db),
):
    return UserRepository(db)


def get_user_service(
    repository: UserRepository = Depends(get_user_repository),
):
    return UserService(repository)


@user_router.get("/me")
def get_me(
    current_user: User = Depends(get_current_user),
    service: UserService = Depends(get_user_service),
):
    return service.get_current_user(current_user.id)


@user_router.patch("/me")
def update_me(
    payload: UserUpdate,
    current_user: User = Depends(get_current_user),
    service: UserService = Depends(get_user_service),
):
    return service.update_current_user(
        current_user.id,
        payload,
    )


@user_router.post("/me/profile-image")
async def upload_profile_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    service: UserService = Depends(get_user_service),
):

    settings = get_settings()

    if not file.filename:
        raise BadRequestError("Invalid file.")

    ext = os.path.splitext(file.filename)[1].lower()

    if ext not in settings.allowed_image_extensions:
        raise BadRequestError("Unsupported image format.")

    contents = await file.read()

    if len(contents) > settings.max_upload_size_bytes:
        raise BadRequestError("Image file is too large.")

    directory = os.path.join(settings.media_root, "profiles")

    os.makedirs(directory, exist_ok=True)

    filename = f"{current_user.id}-{uuid4().hex}{ext}"

    file_path = os.path.join(directory, filename)

    with open(file_path, "wb") as image_file:
        image_file.write(contents)

    public_path = f"/media/profiles/{filename}"

    return service.update_profile_image(
        current_user.id,
        public_path,
    )

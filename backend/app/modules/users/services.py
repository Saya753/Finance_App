from app.core.exceptions import BadRequestError, NotFoundError
from app.modules.users.schemas import UserUpdate, UserResponse
from app.modules.users.repositories import UserRepository


class UserService:

    def __init__(self, user_repository: UserRepository):
        self.user_repository = user_repository

    def get_current_user(self, user_id: int) -> dict:

        user = self.user_repository.get_by_id(user_id)

        if not user:
            raise NotFoundError("User not found.")

        return {
            "success": True,
            "message": "User loaded.",
            "data": {"user": self._serialize(user)},
        }

    def update_current_user(self, user_id: int, data: UserUpdate) -> dict:

        user = self.user_repository.get_by_id(user_id)

        if not user:
            raise NotFoundError("User not found.")

        update_data = data.model_dump(
            exclude_unset=True,
            exclude_none=True,
        )

        if "username" in update_data:

            existing_user = self.user_repository.get_by_username(
                update_data["username"]
            )

            if existing_user and existing_user.id != user_id:
                raise BadRequestError("This username is already taken.")

        updated_user = self.user_repository.update(user, update_data)

        return {
            "success": True,
            "message": "Profile updated successfully.",
            "data": {"user": self._serialize(updated_user)},
        }

    def update_profile_image(self, user_id: int, profile_image: str) -> dict:

        user = self.user_repository.get_by_id(user_id)

        if not user:
            raise NotFoundError("User not found.")

        updated_user = self.user_repository.update(
            user,
            {"avatar_url": profile_image},
        )

        return {
            "success": True,
            "message": "Profile image updated successfully.",
            "data": {"user": self._serialize(updated_user)},
        }

    def _serialize(self, user) -> dict:
        return UserResponse.model_validate(user).model_dump(by_alias=True)
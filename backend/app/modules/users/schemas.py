from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, AliasChoices


class CamelModel(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
    )


class UserResponse(CamelModel):
    id: int

    first_name: str = Field(serialization_alias="firstName")
    last_name: str = Field(serialization_alias="lastName")

    username: str
    phone_number: str = Field(serialization_alias="phoneNumber")
    email: EmailStr

    is_active: bool = Field(serialization_alias="isActive")
    is_verified: bool = Field(serialization_alias="isVerified")

    avatar_url: Optional[str] = Field(default=None, serialization_alias="avatarUrl")


class UserUpdate(CamelModel):

    first_name: Optional[str] = Field(
        default=None,
        validation_alias=AliasChoices("first_name", "firstName"),
        min_length=2,
        max_length=100,
    )

    last_name: Optional[str] = Field(
        default=None,
        validation_alias=AliasChoices("last_name", "lastName"),
        min_length=2,
        max_length=100,
    )

    username: Optional[str] = Field(
        default=None,
        min_length=3,
        max_length=100,
    )

    avatar_url: Optional[str] = Field(
        default=None,
        validation_alias=AliasChoices(
            "avatar_url",
            "avatarUrl",
            "profile_image",
            "profileImage",
        ),
        max_length=500,
    )

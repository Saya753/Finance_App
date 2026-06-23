from typing import Optional

from pydantic import BaseModel, EmailStr, Field, ConfigDict, field_validator


def normalize_digits(value: str) -> str:
    if not isinstance(value, str):
        return value

    persian_digits = "۰۱۲۳۴۵۶۷۸۹"
    arabic_digits = "٠١٢٣٤٥٦٧٨٩"
    english_digits = "0123456789"

    translation_table = {}

    for p, e in zip(persian_digits, english_digits):
        translation_table[ord(p)] = e

    for a, e in zip(arabic_digits, english_digits):
        translation_table[ord(a)] = e

    return value.translate(translation_table)


def normalize_phone_number(value: str) -> str:
    if not value:
        return value

    value = normalize_digits(value)
    value = value.strip()
    value = value.replace(" ", "")
    value = value.replace("-", "")

    if value.startswith("+98"):
        value = "0" + value[3:]

    elif value.startswith("0098"):
        value = "0" + value[4:]

    elif value.startswith("98"):
        value = "0" + value[2:]

    return value


class CamelModel(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        from_attributes=True,
    )


class RegisterRequest(CamelModel):
    first_name: str = Field(..., min_length=2, max_length=100, alias="firstName")
    last_name: str = Field(..., min_length=2, max_length=100, alias="lastName")
    username: str = Field(..., min_length=3, max_length=100)
    phone_number: str = Field(..., min_length=10, max_length=20, alias="phoneNumber")
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)

    @field_validator("first_name", "last_name", "username", mode="before")
    @classmethod
    def strip_text(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str):
        return value.strip().lower()

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value):
        if isinstance(value, str):
            return value.strip().lower()
        return value

    @field_validator("phone_number", mode="before")
    @classmethod
    def normalize_phone(cls, value):
        return normalize_phone_number(value)

    @field_validator("phone_number")
    @classmethod
    def validate_iranian_phone(cls, value: str):
        if not value.startswith("09"):
            raise ValueError("Phone number must start with 09")

        if len(value) != 11:
            raise ValueError("Phone number must be 11 digits")

        if not value.isdigit():
            raise ValueError("Phone number must contain only digits")

        return value


class LoginRequest(CamelModel):
    username: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=6, max_length=100)

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str):
        return value.strip().lower()

class UpdateProfileRequest(CamelModel):
    first_name: Optional[str] = Field(default=None, min_length=2, max_length=100, alias="firstName")
    last_name: Optional[str] = Field(default=None, min_length=2, max_length=100, alias="lastName")
    username: Optional[str] = Field(default=None, min_length=3, max_length=100)
    phone_number: Optional[str] = Field(default=None, min_length=10, max_length=20, alias="phoneNumber")
    email: Optional[EmailStr] = None

    @field_validator("first_name", "last_name", "username", mode="before")
    @classmethod
    def strip_text(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value):
        if isinstance(value, str):
            return value.strip().lower()
        return value

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value):
        if isinstance(value, str):
            return value.strip().lower()
        return value

    @field_validator("phone_number", mode="before")
    @classmethod
    def normalize_phone(cls, value):
        if value is None:
            return value
        return normalize_phone_number(value)

    @field_validator("phone_number")
    @classmethod
    def validate_iranian_phone(cls, value):
        if value is None:
            return value

        if not value.startswith("09"):
            raise ValueError("Phone number must start with 09")

        if len(value) != 11:
            raise ValueError("Phone number must be 11 digits")

        if not value.isdigit():
            raise ValueError("Phone number must contain only digits")

        return value

class UserResponse(CamelModel):
    id: int
    first_name: str = Field(alias="firstName")
    last_name: str = Field(alias="lastName")
    username: str
    phone_number: str = Field(alias="phoneNumber")
    email: EmailStr
    is_active: bool = Field(alias="isActive")
    is_verified: bool = Field(alias="isVerified")


class TokenResponse(CamelModel):
    access_token: str = Field(alias="accessToken")
    refresh_token: str = Field(alias="refreshToken")
    token_type: str = Field(default="bearer", alias="tokenType")
    user: UserResponse


class RefreshTokenRequest(CamelModel):
    refresh_token: str = Field(..., alias="refreshToken")


class LogoutRequest(CamelModel):
    refresh_token: Optional[str] = Field(default=None, alias="refreshToken")


class MessageResponse(CamelModel):
    message: str


class APIResponse(CamelModel):
    success: bool = True
    message: str
    data: Optional[dict] = None
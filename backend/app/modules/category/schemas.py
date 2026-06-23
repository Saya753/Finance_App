from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, Field, ConfigDict, field_validator


class CategoryCreate(BaseModel):
    name: str = Field(
        ...,
        min_length=1,
        max_length=80,
        examples=["Food"],
    )

    color: Optional[str] = Field(
        None,
        max_length=20,
        examples=["#22c55e"],
    )

    @field_validator("name")
    @classmethod
    def normalize_name(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Category name cannot be empty")

        return value

    @field_validator("color")
    @classmethod
    def normalize_color(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return value

        value = value.strip()

        if not value:
            return None

        return value


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(
        None,
        min_length=1,
        max_length=80,
        examples=["Transport"],
    )

    color: Optional[str] = Field(
        None,
        max_length=20,
        examples=["#3b82f6"],
    )

    @field_validator("name")
    @classmethod
    def normalize_name(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("Category name cannot be empty")

        return value

    @field_validator("color")
    @classmethod
    def normalize_color(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return value

        value = value.strip()

        if not value:
            return None

        return value


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    color: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None


class CategoryListResponse(BaseModel):
    items: List[CategoryResponse]
    total: int


class CategoryDeleteResponse(BaseModel):
    success: bool
    message: str

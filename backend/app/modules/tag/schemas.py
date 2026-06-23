from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, Field, ConfigDict, field_validator


class TagCreate(BaseModel):

    name: str = Field(
        ...,
        min_length=1,
        max_length=50,
        examples=["Important"],
    )

    @field_validator("name")
    @classmethod
    def normalize_name(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Tag name cannot be empty")

        return value


class TagUpdate(BaseModel):

    name: Optional[str] = Field(
        None,
        min_length=1,
        max_length=50,
        examples=["Urgent"],
    )

    @field_validator("name")
    @classmethod
    def normalize_name(cls, value: Optional[str]) -> Optional[str]:

        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("Tag name cannot be empty")

        return value


class TagResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    created_at: datetime
    updated_at: Optional[datetime] = None


class TagListResponse(BaseModel):

    items: List[TagResponse]

    total: int


class TagDeleteResponse(BaseModel):

    success: bool
    message: str

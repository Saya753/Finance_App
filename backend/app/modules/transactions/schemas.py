from datetime import datetime
from datetime import date as Date

from decimal import Decimal
from typing import Optional, List

from pydantic import BaseModel, Field, ConfigDict, field_validator

from app.modules.transactions.models import TransactionType


class TransactionCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    amount: Decimal = Field(..., gt=0)
    type: TransactionType
    category_id: Optional[int] = None
    date: Date
    description: Optional[str] = None
    tag_ids: Optional[List[int]] = []

    @field_validator("description")
    @classmethod
    def normalize_description(cls, v):

        if v is None:
            return v

        v = v.strip()

        return v if v else None


class TransactionUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    amount: Optional[Decimal] = Field(None, gt=0)
    category_id: Optional[int] = None
    date: Optional[Date] = None
    description: Optional[str] = None
    tag_ids: Optional[List[int]] = None
    @field_validator("date", mode="before")
    @classmethod
    def empty_str_to_none(cls, v):
        if v == "" or v == "null":
            return None
        return v

class TransactionTagMini(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class TransactionResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    amount: Decimal
    type: TransactionType
    category_id: Optional[int]
    date: Date
    description: Optional[str]
    tags: List[TransactionTagMini] = []
    created_at: datetime
    updated_at: Optional[datetime]


class TransactionListResponse(BaseModel):

    items: List[TransactionResponse]

    total: int


class TransactionDeleteResponse(BaseModel):

    success: bool
    message: str


class TransactionSummary(BaseModel):

    income: Decimal
    expense: Decimal
    balance: Decimal
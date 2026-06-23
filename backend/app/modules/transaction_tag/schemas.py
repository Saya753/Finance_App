from pydantic import BaseModel
from typing import List


class TransactionTagCreate(BaseModel):

    transaction_id: int
    tag_id: int


class TransactionTagBulkCreate(BaseModel):

    transaction_id: int
    tag_ids: List[int]


class TransactionTagResponse(BaseModel):

    id: int
    transaction_id: int
    tag_id: int

    class Config:
        from_attributes = True


class TransactionTagDeleteResponse(BaseModel):

    success: bool
    message: str

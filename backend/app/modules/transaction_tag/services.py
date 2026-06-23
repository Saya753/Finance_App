from fastapi import HTTPException, status

from app.modules.transaction_tag.repositories import TransactionTagRepository
from app.modules.transaction_tag.schemas import (
    TransactionTagCreate,
    TransactionTagBulkCreate,
)


class TransactionTagService:

    def __init__(self, repository: TransactionTagRepository):
        self.repository = repository

    def add_tag(self, payload: TransactionTagCreate):

        return self.repository.create(payload.model_dump())

    def add_tags_bulk(self, payload: TransactionTagBulkCreate):

        return self.repository.bulk_create(
            transaction_id=payload.transaction_id,
            tag_ids=payload.tag_ids,
        )

    def get_transaction_tags(self, transaction_id: int):

        return self.repository.get_transaction_tags(transaction_id)

    def delete_tag(self, tag_link_id: int):

        tags = self.repository.get_transaction_tags(tag_link_id)

        if not tags:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transaction tag not found",
            )

        self.repository.delete(tags)

        return {
            "success": True,
            "message": "Tag removed from transaction",
        }

    def clear_transaction_tags(self, transaction_id: int):

        self.repository.delete_by_transaction(transaction_id)

        return {
            "success": True,
            "message": "All tags removed from transaction",
        }

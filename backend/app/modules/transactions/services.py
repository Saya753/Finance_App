from fastapi import HTTPException, status

from app.modules.transactions.repositories import TransactionRepository
from app.modules.transactions.schemas import (
    TransactionCreate,
    TransactionUpdate,
)


class TransactionService:

    def __init__(self, repository: TransactionRepository):
        self.repository = repository

    def create_transaction(
        self,
        user_id: int,
        payload: TransactionCreate,
    ):

        data = payload.model_dump(exclude={"tag_ids"})

        data["user_id"] = user_id

        return self.repository.create(data, tag_ids=payload.tag_ids)

    def get_transactions(
        self,
        user_id: int,
        skip: int,
        limit: int,
    ):

        items, total = self.repository.get_user_transactions(
            user_id,
            skip,
            limit,
        )

        return {
            "items": items,
            "total": total,
        }

    def get_transaction(
        self,
        user_id: int,
        transaction_id: int,
    ):

        transaction = self.repository.get_by_id(transaction_id)

        if not transaction or transaction.user_id != user_id:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transaction not found",
            )

        return transaction

    def update_transaction(
        self,
        user_id: int,
        transaction_id: int,
        payload: TransactionUpdate,
    ):

        transaction = self.get_transaction(user_id, transaction_id)

        raw = payload.model_dump(exclude_unset=True)
        tag_ids_provided = "tag_ids" in raw
        tag_ids = raw.pop("tag_ids", None)

        return self.repository.update(
            transaction,
            raw,
            tag_ids=tag_ids,
            tag_ids_provided=tag_ids_provided,
        )

    def delete_transaction(
        self,
        user_id: int,
        transaction_id: int,
    ):

        transaction = self.get_transaction(user_id, transaction_id)

        self.repository.delete(transaction)

        return {
            "success": True,
            "message": "Transaction deleted successfully",
        }

    def get_summary(self, user_id: int):

        return self.repository.get_summary(user_id)
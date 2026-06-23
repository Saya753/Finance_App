from typing import List

from sqlalchemy.orm import Session

from app.modules.transaction_tag.models import TransactionTag


class TransactionTagRepository:

    def __init__(self, db: Session):
        self.db = db

    def create(self, data: dict) -> TransactionTag:

        obj = TransactionTag(**data)

        self.db.add(obj)
        self.db.commit()
        self.db.refresh(obj)

        return obj

    def bulk_create(
        self,
        transaction_id: int,
        tag_ids: List[int],
    ):

        items = [
            TransactionTag(
                transaction_id=transaction_id,
                tag_id=tag_id,
            )
            for tag_id in tag_ids
        ]

        self.db.add_all(items)
        self.db.commit()

        return items

    def get_transaction_tags(
        self,
        transaction_id: int,
    ):

        return (
            self.db.query(TransactionTag)
            .filter(TransactionTag.transaction_id == transaction_id)
            .all()
        )

    def delete(self, obj: TransactionTag):

        self.db.delete(obj)
        self.db.commit()

    def delete_by_transaction(
        self,
        transaction_id: int,
    ):

        (
            self.db.query(TransactionTag)
            .filter(TransactionTag.transaction_id == transaction_id)
            .delete()
        )

        self.db.commit()

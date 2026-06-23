from typing import Optional, List

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.modules.transactions.models import Transaction, TransactionType
from app.modules.tag.models import Tag


class TransactionRepository:

    def __init__(self, db: Session):
        self.db = db

    def _resolve_tags(self, user_id: int, tag_ids: Optional[List[int]]) -> List[Tag]:
        if not tag_ids:
            return []

        return (
            self.db.query(Tag)
            .filter(Tag.id.in_(tag_ids), Tag.user_id == user_id)
            .all()
        )

    def create(self, data: dict, tag_ids: Optional[List[int]] = None) -> Transaction:

        user_id = data.get("user_id")

        transaction = Transaction(**data)
        transaction.tags = self._resolve_tags(user_id, tag_ids)

        self.db.add(transaction)
        self.db.commit()
        self.db.refresh(transaction)

        return transaction

    def get_by_id(self, transaction_id: int) -> Optional[Transaction]:

        return (
            self.db.query(Transaction)
            .filter(Transaction.id == transaction_id)
            .first()
        )

    def get_user_transactions(
        self,
        user_id: int,
        skip: int = 0,
        limit: int = 20,
    ):

        query = (
            self.db.query(Transaction)
            .filter(Transaction.user_id == user_id)
        )

        total = query.count()

        items = (
            query.order_by(Transaction.date.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

        return items, total

    def update(
        self,
        transaction: Transaction,
        data: dict,
        tag_ids: Optional[List[int]] = None,
        tag_ids_provided: bool = False,
    ) -> Transaction:

        for key, value in data.items():
            setattr(transaction, key, value)

        if tag_ids_provided:
            transaction.tags = self._resolve_tags(transaction.user_id, tag_ids)

        self.db.commit()
        self.db.refresh(transaction)

        return transaction

    def delete(self, transaction: Transaction) -> None:

        self.db.delete(transaction)
        self.db.commit()

    def get_summary(self, user_id: int):

        income = (
            self.db.query(func.sum(Transaction.amount))
            .filter(
                Transaction.user_id == user_id,
                Transaction.type == TransactionType.income,
            )
            .scalar()
            or 0
        )

        expense = (
            self.db.query(func.sum(Transaction.amount))
            .filter(
                Transaction.user_id == user_id,
                Transaction.type == TransactionType.expense,
            )
            .scalar()
            or 0
        )

        return {
            "income": income,
            "expense": expense,
            "balance": income - expense,
        }
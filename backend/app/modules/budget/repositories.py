from datetime import date
from decimal import Decimal

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.modules.budget.models import Budget
from app.modules.transactions.models import Transaction, TransactionType


class BudgetRepository:

    def __init__(self, db: Session):
        self.db = db

    def create(self, data: dict) -> Budget:

        budget = Budget(**data)

        self.db.add(budget)
        self.db.commit()
        self.db.refresh(budget)

        return budget

    def get_by_id(self, budget_id: int) -> Budget | None:

        return (
            self.db.query(Budget)
            .filter(Budget.id == budget_id)
            .first()
        )

    def get_user_budget_by_id(
        self,
        user_id: int,
        budget_id: int,
    ) -> Budget | None:

        return (
            self.db.query(Budget)
            .filter(
                Budget.id == budget_id,
                Budget.user_id == user_id,
            )
            .first()
        )

    def get_user_budgets(
        self,
        user_id: int,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Budget], int]:

        query = self.db.query(Budget).filter(
            Budget.user_id == user_id
        )

        total = query.count()

        budgets = (
            query.order_by(Budget.period_start.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

        return budgets, total

    def get_duplicate_budget(
        self,
        user_id: int,
        category_id: int,
        period_start: date,
        period_end: date,
        exclude_budget_id: int | None = None,
    ) -> Budget | None:

        query = self.db.query(Budget).filter(
            Budget.user_id == user_id,
            Budget.category_id == category_id,
            Budget.period_start == period_start,
            Budget.period_end == period_end,
        )

        if exclude_budget_id:
            query = query.filter(Budget.id != exclude_budget_id)

        return query.first()

    def update(
        self,
        budget: Budget,
        data: dict,
    ) -> Budget:

        for key, value in data.items():
            setattr(budget, key, value)

        self.db.commit()
        self.db.refresh(budget)

        return budget

    def delete(self, budget: Budget) -> None:

        self.db.delete(budget)
        self.db.commit()

    def get_spent_amount(
        self,
        user_id: int,
        category_id: int,
        period_start: date,
        period_end: date,
    ) -> Decimal:

        amount = (
            self.db.query(
                func.coalesce(func.sum(Transaction.amount), 0)
            )
            .filter(
                Transaction.user_id == user_id,
                Transaction.category_id == category_id,
                Transaction.type == TransactionType.expense,
                Transaction.date >= period_start,
                Transaction.date <= period_end,
            )
            .scalar()
        )

        return Decimal(amount or 0)

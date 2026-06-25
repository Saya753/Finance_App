from datetime import date
from sqlalchemy import func, case
from sqlalchemy.orm import Session

from app.modules.transactions.models import Transaction, TransactionType
from app.modules.budget.models import MonthlyBudget, BudgetAllocation


class DashboardRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_summary(self, user_id: int):

        income = (
            self.db.query(func.coalesce(func.sum(Transaction.amount), 0))
            .filter(
                Transaction.user_id == user_id,
                Transaction.type == TransactionType.income,
            )
            .scalar()
        )

        expense = (
            self.db.query(func.coalesce(func.sum(Transaction.amount), 0))
            .filter(
                Transaction.user_id == user_id,
                Transaction.type == TransactionType.expense,
            )
            .scalar()
        )

        return {
            "income": income,
            "expense": expense,
            "balance": income - expense,
        }

    def get_last_transactions(self, user_id: int, limit: int = 5):

        return (
            self.db.query(Transaction)
            .filter(Transaction.user_id == user_id)
            .order_by(Transaction.date.desc())
            .limit(limit)
            .all()
        )

    def get_monthly_trend(self, user_id: int):
        result = (
            self.db.query(
                func.strftime("%Y-%m", Transaction.date).label("month"),
                func.sum(
                    case(
                        (Transaction.type == TransactionType.income, Transaction.amount),
                        else_=0,
                    )
                ).label("income"),
                func.sum(
                    case(
                        (Transaction.type == TransactionType.expense, Transaction.amount),
                        else_=0,
                    )
                ).label("expense"),
            )
            .filter(Transaction.user_id == user_id)
            .group_by("month")
            .order_by("month")
            .all()
        )
        return result

    def get_category_spending(self, user_id: int):

        result = (
            self.db.query(
                Transaction.category_id,
                func.sum(Transaction.amount).label("total"),
            )
            .filter(
                Transaction.user_id == user_id,
                Transaction.type == TransactionType.expense,
            )
            .group_by(Transaction.category_id)
            .all()
        )

        return result

    def get_budgets(self, user_id):
        return (
            self.db.query(MonthlyBudget)
            .filter(MonthlyBudget.user_id == user_id)
            .all()
        )

from sqlalchemy import case, extract, func
from sqlalchemy.orm import Session, joinedload

from app.modules.budget.models import BudgetAllocation, MonthlyBudget
from app.modules.transactions.models import Transaction, TransactionType
from decimal import Decimal
from types import SimpleNamespace
import jdatetime


class DashboardRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_monthly_summary(self, user_id: int, month: int, year: int):
        return (
            self.db.query(
                func.coalesce(
                    func.sum(
                        case(
                            (Transaction.type == TransactionType.income, Transaction.amount),
                            else_=0,
                        )
                    ),
                    0,
                ).label("income"),
                func.coalesce(
                    func.sum(
                        case(
                            (Transaction.type == TransactionType.expense, Transaction.amount),
                            else_=0,
                        )
                    ),
                    0,
                ).label("expense"),
            )
            .filter(
                Transaction.user_id == user_id,
                extract("month", Transaction.date) == month,
                extract("year", Transaction.date) == year,
            )
            .first()
        )

    def get_last_transactions(self, user_id: int, limit: int = 10):
        return (
            self.db.query(Transaction)
            .options(joinedload(Transaction.category))
            .filter(Transaction.user_id == user_id)
            .order_by(Transaction.date.desc(), Transaction.id.desc())
            .limit(limit)
            .all()
        )

    def get_monthly_trend(self, user_id: int, start_year: int, start_month: int):
        """
        جمع تراکنش‌های ماهانه از بازه‌ی مشخص‌شده تا اکنون
        """
        return (
            self.db.query(
                extract("year", Transaction.date).label("year"),
                extract("month", Transaction.date).label("month"),
                func.coalesce(
                    func.sum(
                        case(
                            (Transaction.type == TransactionType.income, Transaction.amount),
                            else_=0,
                        )
                    ),
                    0,
                ).label("income"),
                func.coalesce(
                    func.sum(
                        case(
                            (Transaction.type == TransactionType.expense, Transaction.amount),
                            else_=0,
                        )
                    ),
                    0,
                ).label("expense"),
            )
            .filter(
                Transaction.user_id == user_id,
                (
                    (extract("year", Transaction.date) > start_year)
                    | (
                        (extract("year", Transaction.date) == start_year)
                        & (extract("month", Transaction.date) >= start_month)
                    )
                ),
            )
            .group_by(
                extract("year", Transaction.date),
                extract("month", Transaction.date),
            )
            .order_by(
                extract("year", Transaction.date),
                extract("month", Transaction.date),
            )
            .all()
        )

    def get_current_month_budget_allocations(self, user_id: int, month_key: str):
        """
        month_key format => YYYY-MM
        """
        return (
            self.db.query(BudgetAllocation, MonthlyBudget.id)
            .join(MonthlyBudget, BudgetAllocation.budget_id == MonthlyBudget.id)
            .options(joinedload(BudgetAllocation.category))
            .filter(
                MonthlyBudget.user_id == user_id,
                MonthlyBudget.month == month_key,
            )
            .all()
        )

    def get_category_spending_in_month(self, user_id: int, month: int, year: int):
        return (
            self.db.query(
                Transaction.category_id.label("category_id"),
                func.coalesce(func.sum(Transaction.amount), 0).label("total"),
            )
            .filter(
                Transaction.user_id == user_id,
                Transaction.type == TransactionType.expense,
                extract("month", Transaction.date) == month,
                extract("year", Transaction.date) == year,
            )
            .group_by(Transaction.category_id)
            .all()
        )

    def get_budget_totals_for_month_keys(self, user_id: int, month_keys: list[str]):
        if not month_keys:
            return []

        requested_months = set(month_keys)
        totals_by_iso_month = {}

        rows = (
            self.db.query(MonthlyBudget.month, MonthlyBudget.total_amount)
            .filter(MonthlyBudget.user_id == user_id)
            .all()
        )

        for row in rows:
            try:
                year, month = map(int, row.month.split("-"))
                gregorian_date = jdatetime.date(year, month, 1).togregorian()
                iso_month = f"{gregorian_date.year:04d}-{gregorian_date.month:02d}"
            except Exception:
                iso_month = row.month

            if iso_month in requested_months:
                totals_by_iso_month[iso_month] = (
                    totals_by_iso_month.get(iso_month, Decimal("0"))
                    + (row.total_amount or Decimal("0"))
                )

        return [
            SimpleNamespace(month=month, total_budget=totals_by_iso_month[month])
            for month in month_keys
            if month in totals_by_iso_month
        ]

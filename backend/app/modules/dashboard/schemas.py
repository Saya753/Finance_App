from decimal import Decimal
from datetime import date
from typing import List

from pydantic import BaseModel


class DashboardSummary(BaseModel):

    income: Decimal
    expense: Decimal
    balance: Decimal


class MonthlyTrendItem(BaseModel):

    month: date
    income: Decimal
    expense: Decimal


class CategorySpendingItem(BaseModel):

    category_id: int
    total: Decimal


class BudgetAlert(BaseModel):

    budget_id: int
    category_id: int
    limit_amount: Decimal
    spent_amount: Decimal
    usage_percent: Decimal


class LastTransaction(BaseModel):

    id: int
    amount: Decimal
    category_id: int | None
    date: date
    type: str


class LastTransactionsResponse(BaseModel):

    items: List[LastTransaction]

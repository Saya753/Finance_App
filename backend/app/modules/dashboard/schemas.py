from datetime import date
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict


class DashboardSummary(BaseModel):
    total_budget: Decimal
    total_spent: Decimal
    remaining_balance: Decimal


class MonthlyTrendItem(BaseModel):
    month: str
    income: Decimal
    expense: Decimal


class BudgetComparisonItem(BaseModel):
    month: str
    budget: Decimal
    spent: Decimal
    remaining: Decimal


class CategoryBudgetStatus(BaseModel):
    category_name: str
    category_id: Optional[int]
    budgeted_amount: Decimal
    spent_amount: Decimal
    usage_percent: Decimal
    is_exceeded: bool


class BudgetAlert(BaseModel):
    budget_id: int
    category_id: Optional[int]
    category_name: str
    limit_amount: Decimal
    spent_amount: Decimal
    usage_percent: Decimal
    message: str


class LastTransaction(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    amount: Decimal
    category_id: Optional[int]
    category_name: Optional[str]
    date: date
    type: str


class DashboardResponse(BaseModel):
    summary: DashboardSummary
    monthly_trends: list[MonthlyTrendItem]
    budget_comparison: list[BudgetComparisonItem]
    category_status: list[CategoryBudgetStatus]
    recent_transactions: list[LastTransaction]
    alerts: list[BudgetAlert]

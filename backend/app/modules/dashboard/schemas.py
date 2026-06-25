from decimal import Decimal
from datetime import date
from typing import List, Optional
from pydantic import BaseModel

# --- مدل‌های پایه برای داشبورد ---

class DashboardSummary(BaseModel):
    total_budget: Decimal
    total_spent: Decimal
    remaining_balance: Decimal

class MonthlyTrendItem(BaseModel):
    month: str  # مثال: "تیر"
    income: Decimal # اگر نیاز داشتید
    expense: Decimal

class BudgetComparisonItem(BaseModel):
    month: str
    budget: Decimal
    spent: Decimal
    remaining: Decimal

class CategoryBudgetStatus(BaseModel):
    category_name: str
    category_id: int
    budgeted_amount: Decimal
    spent_amount: Decimal
    usage_percent: Decimal
    is_exceeded: bool

class BudgetAlert(BaseModel):
    budget_id: int
    category_id: int
    category_name: str
    limit_amount: Decimal
    spent_amount: Decimal
    usage_percent: Decimal
    message: str

class LastTransaction(BaseModel):
    id: int
    title: str  # نام تراکنش اضافه شد
    amount: Decimal
    category_id: Optional[int]
    category_name: Optional[str] # افزودن نام دسته‌بندی برای نمایش در لیست
    date: date
    type: str  # 'expense' or 'income'

# --- مدل اصلی و نهایی داشبورد ---

class DashboardResponse(BaseModel):
    summary: DashboardSummary
    monthly_trends: List[MonthlyTrendItem]       # نمودار خطی 6 ماهه
    budget_comparison: List[BudgetComparisonItem] # نمودار مقایسه بودجه 6 ماهه
    category_status: List[CategoryBudgetStatus]   # نمودار دایره‌ای دسته‌بندی‌ها
    recent_transactions: List[LastTransaction]   # ده تراکنش اخیر
    alerts: List[BudgetAlert]                    # لیست هشدارهای فعال در بالای داشبورد

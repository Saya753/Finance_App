from datetime import datetime, date
from sqlalchemy import func, case, and_
from sqlalchemy.orm import Session

from app.modules.transactions.models import Transaction, TransactionType
from app.modules.budget.models import MonthlyBudget, BudgetAllocation

class DashboardRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_monthly_summary(self, user_id: int, month: int, year: int):
        # مجموع تراکنش‌ها در ماه جاری
        return self.db.query(
            func.coalesce(func.sum(case((Transaction.type == TransactionType.income, Transaction.amount), else_=0)), 0).label("income"),
            func.coalesce(func.sum(case((Transaction.type == TransactionType.expense, Transaction.amount), else_=0)), 0).label("expense")
        ).filter(
            Transaction.user_id == user_id,
            func.extract('month', Transaction.date) == month,
            func.extract('year', Transaction.date) == year
        ).first()

    def get_last_transactions(self, user_id: int, limit: int = 10):
        return self.db.query(Transaction).filter(
            Transaction.user_id == user_id
        ).order_by(Transaction.date.desc()).limit(limit).all()

    def get_monthly_trend(self, user_id: int, months_back: int = 6):
        # فیلتر کردن برای ۶ ماه اخیر
        start_date = datetime.now().replace(day=1) # ساده‌سازی برای مثال
        return self.db.query(
            func.strftime("%Y-%m", Transaction.date).label("month"),
            func.sum(case((Transaction.type == TransactionType.income, Transaction.amount), else_=0)).label("income"),
            func.sum(case((Transaction.type == TransactionType.expense, Transaction.amount), else_=0)).label("expense")
        ).filter(
            Transaction.user_id == user_id,
            Transaction.date >= func.date('now', f'-{months_back} months')
        ).group_by("month").order_by("month").all()

    def get_current_month_budget_allocations(self, user_id: int, month: int, year: int):
        # گرفتن بودجه‌بندی‌های اختصاص یافته برای ماه جاری
        return self.db.query(BudgetAllocation, MonthlyBudget.id).join(
            MonthlyBudget, BudgetAllocation.budget_id == MonthlyBudget.id
        ).filter(
            MonthlyBudget.user_id == user_id,
            MonthlyBudget.month == month,
            MonthlyBudget.year == year
        ).all()

    def get_category_spending_in_month(self, user_id: int, month: int, year: int):
        # خرج‌کرد هر دسته در ماه جاری برای مقایسه با بودجه
        return self.db.query(
            Transaction.category_id,
            func.sum(Transaction.amount).label("total")
        ).filter(
            Transaction.user_id == user_id,
            Transaction.type == TransactionType.expense,
            func.extract('month', Transaction.date) == month,
            func.extract('year', Transaction.date) == year
        ).group_by(Transaction.category_id).all()

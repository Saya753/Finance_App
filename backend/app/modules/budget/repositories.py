from sqlalchemy.orm import Session
from app.modules.budget.models import MonthlyBudget, BudgetAllocation
from app.modules.transactions.models import Transaction, TransactionType
from sqlalchemy import func

class BudgetRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_monthly_budget(self, user_id: int, month: str, total_amount: Decimal, items_data: list) -> MonthlyBudget:
        budget = MonthlyBudget(user_id=user_id, month=month, total_amount=total_amount)
        self.db.add(budget)
        self.db.flush() # دریافت ID برای آیتم‌ها
        
        for item in items_data:
            allocation = BudgetAllocation(budget_id=budget.id, **item.model_dump())
            self.db.add(allocation)
            
        self.db.commit()
        self.db.refresh(budget)
        return budget

    def get_user_monthly_budget(self, user_id: int, month: str) -> MonthlyBudget | None:
        return self.db.query(MonthlyBudget).filter_by(user_id=user_id, month=month).first()

    def delete(self, budget: MonthlyBudget):
        self.db.delete(budget)
        self.db.commit()

    def get_spent_by_category(self, user_id: int, month: str):
        # این متد مجموع تراکنش‌ها را برای یک ماه خاص دسته‌بندی می‌کند
        # ماه باید به صورت YYYY-MM به تاریخ‌های میلادی تبدیل شود
        return self.db.query(
            Transaction.category_id,
            func.sum(Transaction.amount).label("spent")
        ).filter(
            Transaction.user_id == user_id,
            Transaction.type == TransactionType.expense,
            func.strftime("%Y-%m", Transaction.date) == month
        ).group_by(Transaction.category_id).all()

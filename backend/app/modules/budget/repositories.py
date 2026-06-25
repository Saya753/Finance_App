from sqlalchemy.orm import Session
from app.modules.budget.models import MonthlyBudget, BudgetAllocation
from sqlalchemy import func
from decimal import Decimal

class BudgetRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_monthly_budget(self, user_id: int, month: str, total_amount: Decimal, allocations_data: list) -> MonthlyBudget:
        budget = MonthlyBudget(user_id=user_id, month=month, total_amount=total_amount)
        self.db.add(budget)
        self.db.flush()
        
        for item in allocations_data:
            new_alloc = BudgetAllocation(budget_id=budget.id, category_id=item.category_id, amount=item.amount)
            self.db.add(new_alloc)
            
        self.db.commit()
        self.db.refresh(budget)
        return budget

    def get_user_monthly_budget(self, user_id: int, month: str) -> MonthlyBudget | None:
        return self.db.query(MonthlyBudget).filter_by(user_id=user_id, month=month).first()

    def get_budget_by_id(self, budget_id: int, user_id: int) -> MonthlyBudget | None:
        return self.db.query(MonthlyBudget).filter_by(id=budget_id, user_id=user_id).first()

    def update_budget(self, budget: MonthlyBudget, total_amount: Decimal, allocations_data: list = None) -> MonthlyBudget:
        budget.total_amount = total_amount
        
        if allocations_data is not None:
            # حذف تخصیص‌های قبلی و جایگزینی با جدید
            self.db.query(BudgetAllocation).filter_by(budget_id=budget.id).delete()
            for item in allocations_data:
                new_alloc = BudgetAllocation(budget_id=budget.id, category_id=item.category_id, amount=item.amount)
                self.db.add(new_alloc)
        
        self.db.commit()
        self.db.refresh(budget)
        return budget

    def delete_budget(self, budget: MonthlyBudget):
        self.db.delete(budget)
        self.db.commit()
        
    def get_user_budgets(self, user_id: int) -> list[MonthlyBudget]:
        return (
            self.db.query(MonthlyBudget)
            .filter_by(user_id=user_id)
            .order_by(MonthlyBudget.month.desc())
            .all()
        )

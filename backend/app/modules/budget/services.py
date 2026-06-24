from fastapi import HTTPException, status
from app.modules.budget.repositories import BudgetRepository
from app.modules.budget.schemas import MonthlyBudgetCreate

class BudgetService:
    def __init__(self, repository: BudgetRepository):
        self.repository = repository

    def create_budget(self, user_id: int, payload: MonthlyBudgetCreate):
        existing = self.repository.get_user_monthly_budget(user_id, payload.month)
        if existing:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Budget already exists for this month")
        
        return self.repository.create_monthly_budget(user_id, payload.month, payload.total_amount, payload.items)

    def get_budget(self, user_id: int, month: str):
        budget = self.repository.get_user_monthly_budget(user_id, month)
        if not budget:
            raise HTTPException(status_code=404, detail="Budget not found")
        return budget

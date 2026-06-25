from fastapi import HTTPException, status
from app.modules.budget.repositories import BudgetRepository
from app.modules.budget.schemas import MonthlyBudgetCreate, MonthlyBudgetUpdate

class BudgetService:
    def __init__(self, repository: BudgetRepository):
        self.repository = repository

    def create_budget(self, user_id: int, payload: MonthlyBudgetCreate):
        existing = self.repository.get_user_monthly_budget(user_id, payload.month)
        if existing:
            raise HTTPException(status_code=409, detail="Budget already exists for this month")
        return self.repository.create_monthly_budget(user_id, payload.month, payload.total_amount, payload.allocations)

    def get_budget(self, user_id: int, month: str):
        budget = self.repository.get_user_monthly_budget(user_id, month)
        if not budget:
            raise HTTPException(status_code=404, detail="Budget not found")
        return budget

    def update_budget(self, user_id: int, budget_id: int, payload: MonthlyBudgetUpdate):
        budget = self.repository.get_budget_by_id(budget_id, user_id)
        if not budget:
            raise HTTPException(status_code=404, detail="Budget not found")
        
        return self.repository.update_budget(
            budget, 
            payload.total_amount or budget.total_amount, 
            payload.allocations
        )

    def delete_budget(self, user_id: int, budget_id: int):
        budget = self.repository.get_budget_by_id(budget_id, user_id)
        if not budget:
            raise HTTPException(status_code=404, detail="Budget not found")
        self.repository.delete_budget(budget)
        return {"detail": "Budget deleted successfully"}
    
    def get_budgets(self, user_id: int):
        return self.repository.get_user_budgets(user_id)


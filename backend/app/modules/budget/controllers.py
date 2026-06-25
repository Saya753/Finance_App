from fastapi import APIRouter, Depends, status
from typing import List
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user_id
from app.modules.budget.repositories import BudgetRepository
from app.modules.budget.schemas import MonthlyBudgetCreate, MonthlyBudgetUpdate, MonthlyBudgetResponse
from app.modules.budget.services import BudgetService

budget_router = APIRouter(prefix="/monthly-budgets", tags=["Budgets"])

def get_budget_service(db: Session = Depends(get_db)):
    return BudgetService(BudgetRepository(db))

@budget_router.post("", response_model=MonthlyBudgetResponse, status_code=201)
def create_monthly_budget(payload: MonthlyBudgetCreate, user_id: int = Depends(get_current_user_id), service: BudgetService = Depends(get_budget_service)):
    return service.create_budget(user_id, payload)

@budget_router.get("", response_model=List[MonthlyBudgetResponse])
def get_monthly_budgets(
    user_id: int = Depends(get_current_user_id),
    service: BudgetService = Depends(get_budget_service),
):
    return service.get_budgets(user_id)

@budget_router.get("/{month}", response_model=MonthlyBudgetResponse)
def get_monthly_budget(month: str, user_id: int = Depends(get_current_user_id), service: BudgetService = Depends(get_budget_service)):
    return service.get_budget(user_id, month)

@budget_router.put("/{budget_id}", response_model=MonthlyBudgetResponse)
def update_monthly_budget(budget_id: int, payload: MonthlyBudgetUpdate, user_id: int = Depends(get_current_user_id), service: BudgetService = Depends(get_budget_service)):
    return service.update_budget(user_id, budget_id, payload)

@budget_router.delete("/{budget_id}", status_code=204)
def delete_monthly_budget(budget_id: int, user_id: int = Depends(get_current_user_id), service: BudgetService = Depends(get_budget_service)):
    return service.delete_budget(user_id, budget_id)

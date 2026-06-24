from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user_id
from app.modules.budget.repositories import BudgetRepository
from app.modules.budget.schemas import MonthlyBudgetCreate, MonthlyBudgetResponse
from app.modules.budget.services import BudgetService

budget_router = APIRouter(prefix="/monthly-budgets", tags=["Budgets"])

def get_budget_service(db: Session = Depends(get_db)):
    return BudgetService(BudgetRepository(db))

@budget_router.post("", response_model=MonthlyBudgetResponse, status_code=201)
def create_monthly_budget(
    payload: MonthlyBudgetCreate,
    user_id: int = Depends(get_current_user_id),
    service: BudgetService = Depends(get_budget_service)
):
    return service.create_budget(user_id, payload)

@budget_router.get("/{month}", response_model=MonthlyBudgetResponse)
def get_monthly_budget(
    month: str,
    user_id: int = Depends(get_current_user_id),
    service: BudgetService = Depends(get_budget_service)
):
    return service.get_budget(user_id, month)

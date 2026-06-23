from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user_id

from app.modules.budget.repositories import BudgetRepository
from app.modules.budget.schemas import (
    BudgetCreate,
    BudgetListResponse,
    BudgetResponse,
    BudgetUpdate,
    BudgetUsageResponse,
)
from app.modules.budget.services import BudgetService


budget_router = APIRouter(
    prefix="/budgets",
    tags=["Budgets"],
)


def get_budget_service(
    db: Session = Depends(get_db),
):

    repository = BudgetRepository(db)

    return BudgetService(repository)


@budget_router.post(
    "",
    response_model=BudgetResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_budget(
    payload: BudgetCreate,
    user_id: int = Depends(get_current_user_id),
    service: BudgetService = Depends(get_budget_service),
):

    return service.create_budget(user_id, payload)


@budget_router.get(
    "",
    response_model=BudgetListResponse,
)
def get_budgets(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    user_id: int = Depends(get_current_user_id),
    service: BudgetService = Depends(get_budget_service),
):

    return service.get_budgets(user_id, skip, limit)


@budget_router.get(
    "/{budget_id}",
    response_model=BudgetResponse,
)
def get_budget(
    budget_id: int,
    user_id: int = Depends(get_current_user_id),
    service: BudgetService = Depends(get_budget_service),
):

    return service.get_budget(user_id, budget_id)


@budget_router.patch(
    "/{budget_id}",
    response_model=BudgetResponse,
)
def update_budget(
    budget_id: int,
    payload: BudgetUpdate,
    user_id: int = Depends(get_current_user_id),
    service: BudgetService = Depends(get_budget_service),
):

    return service.update_budget(user_id, budget_id, payload)


@budget_router.delete(
    "/{budget_id}",
)
def delete_budget(
    budget_id: int,
    user_id: int = Depends(get_current_user_id),
    service: BudgetService = Depends(get_budget_service),
):

    return service.delete_budget(user_id, budget_id)


@budget_router.get(
    "/{budget_id}/usage",
    response_model=BudgetUsageResponse,
)
def get_budget_usage(
    budget_id: int,
    user_id: int = Depends(get_current_user_id),
    service: BudgetService = Depends(get_budget_service),
):

    return service.get_budget_usage(user_id, budget_id)

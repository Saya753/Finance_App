from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user_id

from app.modules.dashboard.repositories import DashboardRepository
from app.modules.dashboard.services import DashboardService
from app.modules.dashboard.schemas import (
    DashboardSummary,
    MonthlyTrendItem,
    CategorySpendingItem,
    BudgetAlert,
    LastTransactionsResponse,
)

from app.modules.budget.repositories import BudgetRepository


dashboard_router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


def get_service(db: Session = Depends(get_db)):

    dashboard_repo = DashboardRepository(db)
    budget_repo = BudgetRepository(db)

    return DashboardService(dashboard_repo, budget_repo)


@dashboard_router.get("/summary", response_model=DashboardSummary)
def get_summary(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):

    return service.get_summary(user_id)


@dashboard_router.get("/monthly-trend", response_model=list[MonthlyTrendItem])
def get_monthly_trend(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):

    return service.get_monthly_trend(user_id)


@dashboard_router.get("/category-spending", response_model=list[CategorySpendingItem])
def get_category_spending(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):

    return service.get_category_spending(user_id)


@dashboard_router.get("/budget-alerts", response_model=list[BudgetAlert])
def get_budget_alerts(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):

    return service.get_budget_alerts(user_id)


@dashboard_router.get("/last-transactions", response_model=LastTransactionsResponse)
def get_last_transactions(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):

    return service.get_last_transactions(user_id)

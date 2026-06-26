from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.modules.budget.repositories import BudgetRepository
from app.modules.dashboard.repositories import DashboardRepository
from app.modules.dashboard.schemas import (
    BudgetAlert,
    DashboardResponse,
    DashboardSummary,
    LastTransaction,
)
from app.modules.dashboard.services import DashboardService

dashboard_router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


def get_service(db: Session = Depends(get_db)) -> DashboardService:
    dashboard_repo = DashboardRepository(db)
    budget_repo = BudgetRepository(db)
    return DashboardService(dashboard_repo, budget_repo)


@dashboard_router.get("/", response_model=DashboardResponse)
def get_full_dashboard(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):
    """
    دریافت تمام داده‌های داشبورد در یک درخواست:
    summary, trends, budget comparison, category status, alerts, recent transactions
    """
    return service.get_dashboard_data(user_id)


@dashboard_router.get("/summary", response_model=DashboardSummary)
def get_summary(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):
    return service.get_dashboard_summary(user_id)


@dashboard_router.get("/alerts", response_model=list[BudgetAlert])
def get_alerts(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):
    return service.get_dashboard_alerts(user_id)


@dashboard_router.get("/recent-transactions", response_model=list[LastTransaction])
def get_recent_transactions(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):
    return service.get_recent_transactions(user_id, limit=10)

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user_id

from app.modules.dashboard.repositories import DashboardRepository
from app.modules.dashboard.services import DashboardService
from app.modules.dashboard.schemas import (
    DashboardResponse,  # اضافه شده
    DashboardSummary,
    MonthlyTrendItem,
    CategoryBudgetStatus, # اصلاح شده از CategorySpendingItem
    BudgetAlert,
    LastTransaction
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

# --- نقطه اتصال اصلی برای دریافت کل دیتای داشبورد ---
@dashboard_router.get("/", response_model=DashboardResponse)
def get_full_dashboard(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):
    """
    این متد تمام داده‌های مورد نیاز داشبورد (سامری، نمودارها، آلارم‌ها و تراکنش‌ها)
    را در یک درخواست واحد برمی‌گرداند.
    """
    return service.get_dashboard_data(user_id)

# --- نقاط اتصال قدیمی (در صورت نیاز برای آپدیت‌های جزئی) ---
@dashboard_router.get("/summary", response_model=DashboardSummary)
def get_summary(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):
    # این متد را می‌توانید در سرویس اضافه کنید یا از متد get_dashboard_data استخراج کنید
    data = service.get_dashboard_data(user_id)
    return data.summary

@dashboard_router.get("/alerts", response_model=list[BudgetAlert])
def get_alerts(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):
    data = service.get_dashboard_data(user_id)
    return data.alerts

@dashboard_router.get("/recent-transactions", response_model=list[LastTransaction])
def get_recent_transactions(
    user_id: int = Depends(get_current_user_id),
    service: DashboardService = Depends(get_service),
):
    data = service.get_dashboard_data(user_id)
    return data.recent_transactions

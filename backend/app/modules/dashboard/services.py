from datetime import datetime
from decimal import Decimal

from app.modules.budget.repositories import BudgetRepository
from app.modules.dashboard.repositories import DashboardRepository
from app.modules.dashboard.schemas import (
    BudgetAlert,
    BudgetComparisonItem,
    CategoryBudgetStatus,
    DashboardResponse,
    DashboardSummary,
    LastTransaction,
    MonthlyTrendItem,
)


class DashboardService:
    def __init__(
        self,
        dashboard_repo: DashboardRepository,
        budget_repo: BudgetRepository,
    ):
        self.dashboard_repo = dashboard_repo
        self.budget_repo = budget_repo

    def _get_last_n_months(self, n: int = 6) -> list[tuple[int, int]]:
        now = datetime.now()
        year = now.year
        month = now.month

        months = []
        for _ in range(n):
            months.append((year, month))
            month -= 1
            if month == 0:
                month = 12
                year -= 1

        months.reverse()
        return months

    def _format_month_key(self, year: int, month: int) -> str:
        return f"{year}-{month:02d}"

    def get_dashboard_summary(self, user_id: int) -> DashboardSummary:
        now = datetime.now()
        current_month = now.month
        current_year = now.year
        current_month_key = self._format_month_key(current_year, current_month)

        monthly_summary_data = self.dashboard_repo.get_monthly_summary(
            user_id=user_id,
            month=current_month,
            year=current_year,
        )

        total_spent = Decimal(monthly_summary_data.expense or 0)

        current_budget_allocations = self.dashboard_repo.get_current_month_budget_allocations(
            user_id=user_id,
            month_key=current_month_key,
        )

        total_budget = sum(
            (Decimal(allocation.amount or 0) for allocation, _ in current_budget_allocations),
            Decimal("0"),
        )

        return DashboardSummary(
            total_budget=total_budget,
            total_spent=total_spent,
            remaining_balance=total_budget - total_spent,
        )

    def get_dashboard_alerts(self, user_id: int) -> list[BudgetAlert]:
        now = datetime.now()
        current_month = now.month
        current_year = now.year
        current_month_key = self._format_month_key(current_year, current_month)

        current_budget_allocations = self.dashboard_repo.get_current_month_budget_allocations(
            user_id=user_id,
            month_key=current_month_key,
        )
        category_spending_month = self.dashboard_repo.get_category_spending_in_month(
            user_id=user_id,
            month=current_month,
            year=current_year,
        )

        category_spending_map = {
            item.category_id: Decimal(item.total or 0)
            for item in category_spending_month
        }

        alerts: list[BudgetAlert] = []

        for allocation, monthly_budget_id in current_budget_allocations:
            spent_amount = category_spending_map.get(allocation.category_id, Decimal("0"))
            budgeted_amount = Decimal(allocation.amount or 0)

            usage_percent = Decimal("0")
            if budgeted_amount > 0:
                usage_percent = (spent_amount / budgeted_amount) * Decimal("100")

            if spent_amount > budgeted_amount:
                category_name = (
                    allocation.category.name
                    if getattr(allocation, "category", None)
                    else "بدون دسته"
                )

                alerts.append(
                    BudgetAlert(
                        budget_id=monthly_budget_id,
                        category_id=allocation.category_id,
                        category_name=category_name,
                        limit_amount=budgeted_amount,
                        spent_amount=spent_amount,
                        usage_percent=usage_percent,
                        message=f"هشدار: در دسته «{category_name}» از بودجه فراتر رفته‌اید.",
                    )
                )

        return alerts

    def get_recent_transactions(self, user_id: int, limit: int = 10) -> list[LastTransaction]:
        rows = self.dashboard_repo.get_last_transactions(user_id, limit=limit)

        result: list[LastTransaction] = []
        for tx in rows:
            category_name = tx.category.name if tx.category else None
            tx_type = tx.type.value if hasattr(tx.type, "value") else str(tx.type)

            result.append(
                LastTransaction(
                    id=tx.id,
                    title=tx.title,
                    amount=Decimal(tx.amount or 0),
                    category_id=tx.category_id,
                    category_name=category_name,
                    date=tx.date,
                    type=tx_type,
                )
            )

        return result

    def get_dashboard_data(self, user_id: int) -> DashboardResponse:
        now = datetime.now()
        current_month = now.month
        current_year = now.year
        current_month_key = self._format_month_key(current_year, current_month)

        # 1) Summary
        summary = self.get_dashboard_summary(user_id)

        # 2) Category status + Alerts
        current_budget_allocations = self.dashboard_repo.get_current_month_budget_allocations(
            user_id=user_id,
            month_key=current_month_key,
        )
        category_spending_month = self.dashboard_repo.get_category_spending_in_month(
            user_id=user_id,
            month=current_month,
            year=current_year,
        )

        category_spending_map = {
            item.category_id: Decimal(item.total or 0)
            for item in category_spending_month
        }

        category_status: list[CategoryBudgetStatus] = []
        alerts: list[BudgetAlert] = []

        for allocation, monthly_budget_id in current_budget_allocations:
            spent_amount = category_spending_map.get(allocation.category_id, Decimal("0"))
            budgeted_amount = Decimal(allocation.amount or 0)

            usage_percent = Decimal("0")
            if budgeted_amount > 0:
                usage_percent = (spent_amount / budgeted_amount) * Decimal("100")

            is_exceeded = spent_amount > budgeted_amount
            category_name = (
                allocation.category.name
                if getattr(allocation, "category", None)
                else "بدون دسته"
            )

            category_status.append(
                CategoryBudgetStatus(
                    category_name=category_name,
                    category_id=allocation.category_id,
                    budgeted_amount=budgeted_amount,
                    spent_amount=spent_amount,
                    usage_percent=usage_percent,
                    is_exceeded=is_exceeded,
                )
            )

            if is_exceeded:
                alerts.append(
                    BudgetAlert(
                        budget_id=monthly_budget_id,
                        category_id=allocation.category_id,
                        category_name=category_name,
                        limit_amount=budgeted_amount,
                        spent_amount=spent_amount,
                        usage_percent=usage_percent,
                        message=f"هشدار: در دسته «{category_name}» از بودجه فراتر رفته‌اید.",
                    )
                )

        # 3) Last 6 months trends and budget comparison
        last_6_months = self._get_last_n_months(6)
        month_keys = [self._format_month_key(year, month) for year, month in last_6_months]

        start_year, start_month = last_6_months[0]

        trend_rows = self.dashboard_repo.get_monthly_trend(
            user_id=user_id,
            start_year=start_year,
            start_month=start_month,
        )
        budget_rows = self.dashboard_repo.get_budget_totals_for_month_keys(
            user_id=user_id,
            month_keys=month_keys,
        )

        trend_map = {
            self._format_month_key(int(row.year), int(row.month)): {
                "income": Decimal(row.income or 0),
                "expense": Decimal(row.expense or 0),
            }
            for row in trend_rows
        }

        budget_map = {
            row.month: Decimal(row.total_budget or 0)
            for row in budget_rows
        }

        monthly_trends: list[MonthlyTrendItem] = []
        budget_comparison: list[BudgetComparisonItem] = []

        for month_key in month_keys:
            trend_data = trend_map.get(
                month_key,
                {"income": Decimal("0"), "expense": Decimal("0")},
            )
            budget_amount = budget_map.get(month_key, Decimal("0"))
            spent_amount = Decimal(trend_data["expense"])

            monthly_trends.append(
                MonthlyTrendItem(
                    month=month_key,
                    income=Decimal(trend_data["income"]),
                    expense=spent_amount,
                )
            )

            budget_comparison.append(
                BudgetComparisonItem(
                    month=month_key,
                    budget=budget_amount,
                    spent=spent_amount,
                    remaining=budget_amount - spent_amount,
                )
            )

        # 4) Recent transactions
        recent_transactions = self.get_recent_transactions(user_id, limit=10)

        return DashboardResponse(
            summary=summary,
            monthly_trends=monthly_trends,
            budget_comparison=budget_comparison,
            category_status=category_status,
            recent_transactions=recent_transactions,
            alerts=alerts,
        )

from decimal import Decimal

from app.modules.dashboard.repositories import DashboardRepository
from app.modules.budget.repositories import BudgetRepository


class DashboardService:

    def __init__(
        self,
        dashboard_repo: DashboardRepository,
        budget_repo: BudgetRepository,
    ):
        self.dashboard_repo = dashboard_repo
        self.budget_repo = budget_repo

    def get_summary(self, user_id: int):

        return self.dashboard_repo.get_summary(user_id)

    def get_last_transactions(self, user_id: int):

        items = self.dashboard_repo.get_last_transactions(user_id)

        return {"items": items}

    def get_monthly_trend(self, user_id: int):

        rows = self.dashboard_repo.get_monthly_trend(user_id)

        result = []

        for row in rows:

            result.append(
                {
                    "month": row.month,
                    "income": row.income,
                    "expense": row.expense,
                }
            )

        return result

    def get_category_spending(self, user_id: int):

        rows = self.dashboard_repo.get_category_spending(user_id)

        return [
            {
                "category_id": r.category_id,
                "total": r.total,
            }
            for r in rows
        ]

    def get_budget_alerts(self, user_id: int):

        budgets = self.dashboard_repo.get_budgets(user_id)

        alerts = []

        for budget in budgets:

            spent = self.budget_repo.get_spent_amount(
                user_id=user_id,
                category_id=budget.category_id,
                period_start=budget.period_start,
                period_end=budget.period_end,
            )

            if budget.amount_limit == 0:
                continue

            percent = (spent / budget.amount_limit) * Decimal("100")

            if percent >= Decimal("80"):

                alerts.append(
                    {
                        "budget_id": budget.id,
                        "category_id": budget.category_id,
                        "limit_amount": budget.amount_limit,
                        "spent_amount": spent,
                        "usage_percent": percent,
                    }
                )

        return alerts

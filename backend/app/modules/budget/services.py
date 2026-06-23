from decimal import Decimal

from fastapi import HTTPException, status

from app.modules.budget.models import Budget
from app.modules.budget.repositories import BudgetRepository
from app.modules.budget.schemas import BudgetCreate, BudgetUpdate


class BudgetService:

    def __init__(self, repository: BudgetRepository):
        self.repository = repository

    def create_budget(
        self,
        user_id: int,
        payload: BudgetCreate,
    ) -> Budget:

        duplicate = self.repository.get_duplicate_budget(
            user_id=user_id,
            category_id=payload.category_id,
            period_start=payload.period_start,
            period_end=payload.period_end,
        )

        if duplicate:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Budget already exists for this category and period",
            )

        data = payload.model_dump()
        data["user_id"] = user_id

        return self.repository.create(data)

    def get_budgets(
        self,
        user_id: int,
        skip: int,
        limit: int,
    ):

        limit = min(limit, 100)

        items, total = self.repository.get_user_budgets(
            user_id=user_id,
            skip=skip,
            limit=limit,
        )

        return {
            "items": items,
            "total": total,
        }

    def get_budget(
        self,
        user_id: int,
        budget_id: int,
    ) -> Budget:

        budget = self.repository.get_user_budget_by_id(
            user_id=user_id,
            budget_id=budget_id,
        )

        if not budget:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Budget not found",
            )

        return budget

    def update_budget(
        self,
        user_id: int,
        budget_id: int,
        payload: BudgetUpdate,
    ) -> Budget:

        budget = self.get_budget(user_id, budget_id)

        data = payload.model_dump(exclude_unset=True)

        new_category = data.get("category_id", budget.category_id)

        new_start = data.get("period_start", budget.period_start)
        new_end = data.get("period_end", budget.period_end)

        if new_end < new_start:

            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="period_end must be greater than or equal to period_start",
            )

        duplicate = self.repository.get_duplicate_budget(
            user_id=user_id,
            category_id=new_category,
            period_start=new_start,
            period_end=new_end,
            exclude_budget_id=budget.id,
        )

        if duplicate:

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Budget already exists for this category and period",
            )

        return self.repository.update(budget, data)

    def delete_budget(
        self,
        user_id: int,
        budget_id: int,
    ):

        budget = self.get_budget(user_id, budget_id)

        self.repository.delete(budget)

        return {
            "success": True,
            "message": "Budget deleted successfully",
        }

    def get_budget_usage(
        self,
        user_id: int,
        budget_id: int,
    ):

        budget = self.get_budget(user_id, budget_id)

        spent = self.repository.get_spent_amount(
            user_id=user_id,
            category_id=budget.category_id,
            period_start=budget.period_start,
            period_end=budget.period_end,
        )

        remaining = budget.amount_limit - spent

        if remaining < 0:
            remaining = Decimal("0")

        if budget.amount_limit > 0:
            usage = (spent / budget.amount_limit) * Decimal("100")
        else:
            usage = Decimal("0")

        return {
            "budget_id": budget.id,
            "category_id": budget.category_id,
            "amount_limit": budget.amount_limit,
            "spent_amount": spent,
            "remaining_amount": remaining,
            "usage_percent": usage,
            "period_start": budget.period_start,
            "period_end": budget.period_end,
        }

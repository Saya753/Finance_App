from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator


class BudgetBase(BaseModel):

    category_id: int = Field(..., gt=0)
    amount_limit: Decimal = Field(..., gt=0)

    period_start: date
    period_end: date

    @model_validator(mode="after")
    def validate_period(self):

        if self.period_end < self.period_start:
            raise ValueError(
                "period_end must be greater than or equal to period_start"
            )

        return self


class BudgetCreate(BudgetBase):
    pass


class BudgetUpdate(BaseModel):

    category_id: Optional[int] = Field(None, gt=0)
    amount_limit: Optional[Decimal] = Field(None, gt=0)

    period_start: Optional[date] = None
    period_end: Optional[date] = None

    @model_validator(mode="after")
    def validate_period(self):

        if (
            self.period_start is not None
            and self.period_end is not None
            and self.period_end < self.period_start
        ):
            raise ValueError(
                "period_end must be greater than or equal to period_start"
            )

        return self


class BudgetResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    category_id: int
    amount_limit: Decimal
    period_start: date
    period_end: date
    created_at: datetime
    updated_at: Optional[datetime]


class BudgetListResponse(BaseModel):

    items: list[BudgetResponse]

    total: int


class BudgetUsageResponse(BaseModel):

    budget_id: int
    category_id: int

    amount_limit: Decimal

    spent_amount: Decimal

    remaining_amount: Decimal

    usage_percent: Decimal

    period_start: date
    period_end: date

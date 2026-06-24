from decimal import Decimal
from typing import List
from pydantic import BaseModel, Field, model_validator, ConfigDict

class AllocationSchema(BaseModel):
    category_id: int
    amount: Decimal = Field(..., gt=0)

class MonthlyBudgetCreate(BaseModel):
    month: str = Field(..., pattern=r"^\d{4}-(0[1-9]|1[0-2])$") # YYYY-MM
    total_amount: Decimal = Field(..., gt=0)
    items: List[AllocationSchema]

    @model_validator(mode="after")
    def validate_total(self):
        total_items = sum(item.amount for item in self.items)
        if total_items > self.total_amount:
            raise ValueError("Sum of allocations cannot exceed total monthly budget")
        return self

class BudgetAllocationResponse(AllocationSchema):
    id: int
    category_id: int
    amount: Decimal
    model_config = ConfigDict(from_attributes=True)

class MonthlyBudgetResponse(BaseModel):
    id: int
    month: str
    total_amount: Decimal
    items: List[BudgetAllocationResponse]
    model_config = ConfigDict(from_attributes=True)

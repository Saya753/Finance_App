from decimal import Decimal
from typing import List, Optional
from pydantic import BaseModel, Field, model_validator, ConfigDict

class AllocationSchema(BaseModel):
    category_id: int
    amount: Decimal = Field(..., gt=0)

class MonthlyBudgetCreate(BaseModel):
    month: str = Field(..., pattern=r"^\d{4}-(0[1-9]|1[0-2])$") # Format: YYYY-MM
    total_amount: Decimal = Field(..., gt=0)
    allocations: List[AllocationSchema] # تغییر نام از items به allocations

    @model_validator(mode="after")
    def validate_total(self):
        total_allocations = sum(item.amount for item in self.allocations)
        if total_allocations > self.total_amount:
            raise ValueError("Sum of allocations cannot exceed total monthly budget")
        return self

class MonthlyBudgetUpdate(BaseModel):
    total_amount: Optional[Decimal] = Field(None, gt=0)
    allocations: Optional[List[AllocationSchema]] = None

class BudgetAllocationResponse(BaseModel):
    id: int
    category_id: int
    amount: Decimal
    model_config = ConfigDict(from_attributes=True)

class MonthlyBudgetResponse(BaseModel):
    id: int
    user_id: int
    month: str
    total_amount: Decimal
    allocations: List[BudgetAllocationResponse] # هماهنگ با مدل
    model_config = ConfigDict(from_attributes=True)

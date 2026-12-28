
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from src.budget_assessment import assess_budget

app = FastAPI(
    title="UnitGuard PK",
    description="Electricity Consumption and Budget Optimization API",
    version="1.0.0"
)


class BudgetRequest(BaseModel):
    target_units: float = Field(gt=0, strict=True)
    consumed_units: float = Field(ge=0, strict=True)
    days_passed: int = Field(ge=0, strict=True)
    billing_days: int = Field(default=30, gt=0, strict=True)


@app.get("/")
def home():
    return {
        "name": "UnitGuard PK",
        "message": "Welcome to UnitGuard PK API"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/budget/assess")
def budget_assessment(data: BudgetRequest):
    try:
        return assess_budget(
            data.target_units,
            data.consumed_units,
            data.days_passed,
            data.billing_days
        )

    except ValueError as e:
        raise HTTPException(
            status_code=422,
            detail=str(e)
        )

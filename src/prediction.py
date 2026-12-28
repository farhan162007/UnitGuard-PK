from pathlib import Path
import pandas as pd
import joblib
from src.budget_assessment import assess_budget

MODEL_PATH = Path(__file__).resolve().parents[1] / "models/billing_model.joblib"


def predict_consumption(consumed_units, days_passed, billing_days=30):
    budget = assess_budget(1, consumed_units, days_passed, billing_days)

    if budget["days_passed"] == 0:
        return None

    if budget["remaining_days"] == 0:
        return budget["consumed_units"]

    if budget["billing_days"] not in [28, 30, 31]:
        return None

    data = pd.DataFrame([{
        "consumed_units": budget["consumed_units"],
        "days_passed": budget["days_passed"],
        "billing_days": budget["billing_days"],
        "remaining_days": budget["remaining_days"],
        "average_daily_units": budget["average_daily_units"],
        "baseline_estimate": (
            budget["average_daily_units"] * budget["remaining_days"]
        )
    }])

    model = joblib.load(MODEL_PATH)
    remaining = max(0, model.predict(data)[0])

    return float(budget["consumed_units"] + remaining)
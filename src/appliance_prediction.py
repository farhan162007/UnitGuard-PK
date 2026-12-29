
from pathlib import Path
import pandas as pd
import joblib
import math

MODEL_PATH = Path(__file__).resolve().parents[1] / "models/ac_consumption_model.joblib"


def predict_ac(month, day_of_week, previous_day_kwh,
               previous_week_avg, previous_day_temp):

    if month not in range(1, 13):
        raise ValueError("Invalid month.")

    if day_of_week not in range(7):
        raise ValueError("Invalid day of week.")

    values = [previous_day_kwh, previous_week_avg,
              previous_day_temp]

    for value in values:
        if not math.isfinite(value):
            raise ValueError("Invalid numerical input.")

    if previous_day_kwh < 0 or previous_week_avg < 0:
        raise ValueError("Consumption cannot be negative.")

    data = pd.DataFrame([{
        "month": month,
        "day_of_week": day_of_week,
        "previous_day_kwh": previous_day_kwh,
        "previous_week_avg": previous_week_avg,
        "previous_day_temp": previous_day_temp
    }])

    prediction = None

    if MODEL_PATH.exists():
        model = joblib.load(MODEL_PATH)
        prediction = float(max(0, model.predict(data)[0]))

    return {
        "baseline_prediction": float(previous_day_kwh),
        "ml_prediction": prediction
    }

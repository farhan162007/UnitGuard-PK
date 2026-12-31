"""Create local charts from notebook outputs without exporting household rows."""
import json
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "frontend/src/data/localResearch.json"
MIN_HOMES = 5
FACTORS = ["daily_kwh", "avg_temperature", "avg_humidity", "ac_count",
           "residents", "rooms", "property_area_marla", "refrigerator_count",
           "ceiling_fan_count"]


def summarize(frame, groups, value, statistic="mean"):
    rows = []
    for label, sample in frame.groupby(groups, observed=True):
        valid = sample.dropna(subset=[value])
        if valid.household.nunique() >= MIN_HOMES:
            rows.append([str(label), round(float(valid[value].agg(statistic)), 4)])
    return rows


def export(folder):
    days = pd.read_csv(folder / "ml_candidate_dataset.csv")
    if len(days) != 18578 or days.household.nunique() != 57:
        raise ValueError("Expected notebook 03's 18,578 days and 57 homes.")
    output = {}

    def add(title, rows, unit, note):
        if rows:
            output[title] = dict(rows=rows, unit=unit, note=note)

    for column, width, label in [("avg_temperature", 5, "Temperature (°C)"),
                                 ("avg_humidity", 10, "Humidity (%)"),
                                 ("ac_count", 1, "Installed AC count")]:
        band = np.floor(days[column] / width) * width
        add(label, summarize(days, band, "daily_kwh"), "kWh / day",
            f"Mean use by group. Labels start intervals of width {width}, excluding the upper end. Association cannot prove cause.")

    homes = days.groupby("household", as_index=False).daily_kwh.mean()
    for title, data, unit in [("Daily distribution", days, "Days"),
                              ("Distribution of home means", homes, "Homes")]:
        band = np.floor(data.daily_kwh / 5) * 5
        add(title, summarize(data, band, "daily_kwh", "count"), unit,
            "Counts in 5 kWh bands labelled by lower bound. Omitted bands need not be empty.")

    for factor in FACTORS:
        rows = []
        for other in FACTORS:
            if other == factor:
                continue
            pair = days[["household", factor, other]].dropna()
            if pair.household.nunique() >= MIN_HOMES:
                coefficient = pair[factor].corr(pair[other])
                if np.isfinite(coefficient):
                    rows.append([other.replace("_", " "), round(float(coefficient), 4)])
        add("Links with " + factor.replace("_", " "), rows, "Correlation",
            "Pearson coefficients use available pairs. Near zero means little linear association. No causal inference.")

    billing = folder / "billing_cycle_features.csv"
    if billing.exists():
        cycles = pd.read_csv(billing)
        cycles["error"] = (cycles.average_daily_units * cycles.remaining_days
                           - cycles.remaining_units_actual).abs()
        add("Baseline by elapsed day", summarize(cycles, cycles.days_passed, "error"),
            "MAE (kWh)", "Average absolute miss by completed day across all examples, including training data.")
    return output


if __name__ == "__main__":
    OUTPUT.write_text(json.dumps(export(ROOT / "data/processed"), allow_nan=False, indent=2),
                      encoding="utf-8")
    print(f"Local use only. Rebuild the frontend to read {OUTPUT.name}.")

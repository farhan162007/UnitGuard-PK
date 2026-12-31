"""Build aggregate-only charts from the processed files of notebooks 02, 04 and 05."""
import json
import math
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "frontend/src/data/localResearch.json"
MIN_HOMES = 5
# Notebook 03, cell 39. Display names also identify the rows of the heatmap.
LABELS = {
    "daily_kwh": "Daily use", "avg_temperature": "Temperature",
    "avg_humidity": "Humidity", "ac_count": "AC count", "residents": "Residents",
    "rooms": "Room count", "property_area_marla": "House area",
    "refrigerator_count": "Refrigerator count", "ceiling_fan_count": "Fan count",
}
FACTORS = list(LABELS)
BANDS = {"avg_temperature": (5, "°C"), "avg_humidity": (10, "%"),
         "property_area_marla": (5, "marla")}


def summarize(frame, groups, value, statistic="mean"):
    rows = []
    for label, sample in frame.groupby(groups, observed=True):
        valid = sample.dropna(subset=[value])
        if valid.household.nunique() >= MIN_HOMES:
            rows.append([str(label), round(float(valid[value].agg(statistic)), 4)])
    return rows


def numeric(frame, columns):
    for col in columns:
        frame[col] = pd.to_numeric(frame[col], errors="raise")
        if np.isinf(frame[col]).any():
            raise ValueError(f"Non-finite values in {col}")
    if frame.household.isna().any():
        raise ValueError("Missing household identifier.")


def distribution(frame, title, unit, charts):
    values = frame.daily_kwh
    if values.isna().any() or (values < 0).any() or frame.household.nunique() < MIN_HOMES:
        raise ValueError(f"Invalid readings or insufficient homes in {title}")
    # Notebook 03 uses 40 bins. A coarser view protects the 57 home means.
    bins = 6 if unit == "Homes" else 40
    counts, edges = np.histogram(values, bins=bins)
    groups = np.searchsorted(edges[1:-1], values, side="right")
    homes = frame.groupby(groups).household.nunique()
    rows = []
    for i, count in enumerate(counts):
        label = f"{edges[i]:.2f}–{edges[i + 1]:.2f}"
        rows.append([label, int(count) if not count or homes[i] >= MIN_HOMES else None])
    if sum(counts) != len(frame):
        raise ValueError("Histogram count mismatch.")
    q1, median, q3 = values.quantile([.25, .5, .75])
    reach = 1.5 * (q3 - q1)
    inside = values[values.between(q1 - reach, q3 + reach)]
    charts[title] = dict(rows=rows, unit=unit, kind="histogram",
                         box=[round(float(x), 4) for x in (inside.min(), q1, median, q3, inside.max())],
                         note=f"{bins} equal bands of daily kWh. Blank counts are withheld. Endpoints are rounded.")


def household_charts(days, charts):
    if len(days) != 18578 or days.household.nunique() != 57:
        raise ValueError("Expected notebook 03's 18,578 days and 57 homes.")
    numeric(days, FACTORS)
    if "date" in days and days.duplicated(["household", "date"]).any():
        raise ValueError("Duplicate household-days.")
    for col, expected in [("complete_day", True), ("zero_day", False), ("negative_minutes", 0)]:
        if col in days and not days[col].eq(expected).all():
            raise ValueError(f"Unexpected {col}. Regenerate candidates in notebook 02.")
    if "zero_day" in days and days.daily_kwh.eq(0).any():
        raise ValueError("Zero household consumption in eligible records.")
    distribution(days, "Daily distribution", "Household-days", charts)
    homes = days.groupby("household", as_index=False).daily_kwh.mean()
    distribution(homes, "Distribution of home means", "Homes", charts)
    for col in FACTORS[1:]:
        width, unit = BANDS.get(col, (1, ""))
        groups = np.floor(days[col] / width) * width
        rows = []
        for start, sample in days.groupby(groups):
            size = sample.household.nunique()
            if size < MIN_HOMES:
                continue
            label = f"{start:g}–<{start+width:g} {unit}" if unit else f"{start:g}"
            rows.append([label, round(float(sample.daily_kwh.mean()), 4),
                         round(float(sample.daily_kwh.median()), 4), size])
        if rows:
            charts[LABELS[col]] = dict(rows=rows, kind="groups", unit="kWh/day",
                                       note="Daily readings grouped by characteristic. Missing values and groups below five homes are omitted.")
    corr = days[FACTORS].corr()
    for col in FACTORS:
        rows = []
        for other in FACTORS:
            pair = days.dropna(subset=[col, other])
            value = corr.loc[col, other]
            if pair.household.nunique() >= MIN_HOMES and math.isfinite(value):
                rows.append([LABELS[other], round(float(value), 4)])
        if rows:
            charts["Links with " + LABELS[col]] = dict(rows=rows, unit="Correlation")
    if "city" in days:
        rows = []
        for city, group in days.groupby("city"):
            name = str(city).strip().title()
            if name not in {"Lahore", "Karachi", "Peshawar", "Multan", "Skardu", "Islamabad"}:
                raise ValueError("Unexpected city in sample.")
            if group.household.nunique() >= MIN_HOMES:
                rows.append([name, len(group), group.household.nunique()])
        if rows:
            charts["City coverage"] = dict(rows=rows, unit="Days")


def billing_charts(cycles, charts):
    numeric(cycles, ["days_passed", "remaining_days", "average_daily_units", "remaining_units_actual"])
    if len(cycles) != 45950 or cycles.household.nunique() != 54:
        raise ValueError("Expected 45,950 examples and 54 homes from notebook 04.")
    if cycles.isna().any().any() or not cycles.days_passed.between(1, 30).all():
        raise ValueError("Invalid billing features.")
    cycles["error"] = (cycles.average_daily_units * cycles.remaining_days
                       - cycles.remaining_units_actual).abs()
    charts["Baseline by elapsed day"] = dict(
        rows=summarize(cycles, cycles.days_passed, "error"), unit="MAE (kWh)")


def ac_charts(ac, charts):
    numeric(ac, ["daily_kwh"])
    if len(ac) != 31241 or ac.household.nunique() != 42 or not ac.complete_day.eq(True).all():
        raise ValueError("Expected 31,241 complete AC days from 42 homes in notebook 05.")
    if ac.duplicated(["household", "ac_channel", "date"]).any():
        raise ValueError("Duplicate AC days.")
    distribution(ac, "AC distribution", "Channel-days", charts)


def export(folder):
    charts = {}
    for filename, prepare in [("ml_candidate_dataset.csv", household_charts),
                              ("billing_cycle_features.csv", billing_charts),
                              ("ac_ml_candidate_dataset.csv", ac_charts)]:
        path = folder / filename
        if not path.exists():
            print(f"Skipped missing input: {path}")
            continue
        try:
            prepare(pd.read_csv(path), charts)
        except (KeyError, ValueError) as exc:
            raise ValueError(f"{filename}: {exc}") from exc
    if not charts:
        raise ValueError("No charts available. Run notebooks 02, 04 or 05 first.")
    for name, chart in charts.items():
        if not chart["rows"] or any(not isinstance(r[0], str) for r in chart["rows"]):
            raise ValueError(f"Empty or invalid chart: {name}")
    json.dumps(charts, allow_nan=False)
    return charts


if __name__ == "__main__":
    try:
        data = export(ROOT / "data/processed")
        pending = OUTPUT.with_suffix(".tmp")
        pending.write_text(json.dumps(data, allow_nan=False, indent=2), encoding="utf-8")
        pending.replace(OUTPUT)
        print(f"Validated {len(data)} local summaries. Restart Vite or rebuild locally.")
    except (ValueError, OSError) as error:
        raise SystemExit(f"Export failed. Previous output unchanged. {error}")

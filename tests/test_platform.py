import json
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from app import app
from scripts.export_insights import export, summarize, FACTORS


def test_extreme_plan_rejected_before_nonfinite_json():
    response = TestClient(app).post("/plan/optimize", json={
        "target_units": 200, "consumed_units": 150, "days_passed": 20,
        "billing_days": 10000, "strategy": "balanced",
        "selected_appliances": [{"appliance_id": "APP001", "hours": 1,
                                 "custom_watts": 1e308}]
    })
    assert response.status_code == 422


def test_no_export_for_small_groups():
    data = pd.DataFrame({"household": ["a"] * 10, "daily_kwh": [5] * 10})
    assert summarize(data, data.daily_kwh, "daily_kwh") == []


def test_wrong_sample_size(tmp_path):
    pd.DataFrame({"household": ["a"]}).to_csv(tmp_path / "ml_candidate_dataset.csv")
    with pytest.raises(ValueError):
        export(tmp_path)


def test_local_export_omits_identifiers(tmp_path):
    fixture = pd.DataFrame({name: [i % 7 for i in range(18578)] for name in FACTORS})
    fixture["household"] = ["private" + str(i % 57) for i in range(len(fixture))]
    fixture.to_csv(tmp_path / "ml_candidate_dataset.csv", index=False)
    charts = export(tmp_path)
    assert "private" not in json.dumps(charts, allow_nan=False)
    assert sum(row[1] for row in charts["Daily distribution"]["rows"]) == len(fixture)


def test_power_overflow_even_when_daily_hours_zero():
    from src.plan_optimizer import optimize_appliances
    with pytest.raises(ValueError, match="power"):
        optimize_appliances([dict(power_watts=1e308, quantity=10, essential=False,
                                  hours_per_day=0)], 1, "balanced")

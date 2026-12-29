import pytest
from fastapi.testclient import TestClient
from app import app

client = TestClient(app)

budget = {
    "target_units": 200,
    "consumed_units": 150,
    "days_passed": 20,
    "billing_days": 30
}

ac = {
    "month": 6,
    "day_of_week": 2,
    "previous_day_kwh": 5,
    "previous_week_avg": 4,
    "previous_day_temp": 35
}


def test_billing_prediction():
    response = client.post("/predict/billing", json=budget)
    assert response.status_code == 200
    result = response.json()
    assert result["baseline_prediction"] == 225
    assert result["signal"] == "Red"


def test_billing_ml(monkeypatch):
    monkeypatch.setattr(
        "app.predict_consumption",
        lambda *args: 231.38
    )
    result = client.post("/predict/billing", json=budget).json()
    assert result["ml_prediction"] == 231.38


def test_billing_fallback(monkeypatch):
    def missing_model(*args):
        raise FileNotFoundError()

    monkeypatch.setattr("app.predict_consumption", missing_model)

    response = client.post("/predict/billing", json=budget)
    assert response.status_code == 200
    assert response.json()["ml_prediction"] is None
    assert response.json()["baseline_prediction"] == 225


def test_invalid_budget():
    response = client.post(
        "/predict/billing",
        json={**budget, "target_units": -200}
    )
    assert response.status_code == 422


def test_ac_prediction():
    response = client.post("/predict/ac", json=ac)
    assert response.status_code == 200
    assert response.json()["baseline_prediction"] == 5


def test_ac_ml(monkeypatch):
    monkeypatch.setattr(
        "app.predict_ac",
        lambda *args: {
            "baseline_prediction": 5,
            "ml_prediction": 4.56
        }
    )
    result = client.post("/predict/ac", json=ac).json()
    assert result["ml_prediction"] == 4.56


def test_ac_fallback(monkeypatch, tmp_path):
    monkeypatch.setattr(
        "src.appliance_prediction.MODEL_PATH",
        tmp_path / "missing.joblib"
    )
    response = client.post("/predict/ac", json=ac)
    assert response.status_code == 200
    assert response.json()["ml_prediction"] is None


@pytest.mark.parametrize("field,value", [
    ("month", 13),
    ("day_of_week", 7),
    ("previous_day_kwh", -5),
    ("previous_week_avg", -4)
])
def test_invalid_ac(field, value):
    response = client.post(
        "/predict/ac",
        json={**ac, field: value}
    )
    assert response.status_code == 422
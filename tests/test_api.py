
from typing import Any

import pytest
from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


# Reusable budget data
def budget_data() -> dict[str, Any]:
    return {
        "target_units": 200,
        "consumed_units": 150,
        "days_passed": 20,
        "billing_days": 30
    }


# Reusable optimization data
def plan_data() -> dict[str, Any]:
    data = budget_data()

    data["selected_appliances"] = [
        {
            "appliance_id": "APP004",
            "hours": 5,
            "min_hours": 2
        },
        {
            "appliance_id": "APP017",
            "hours": 10,
            "essential": True,
            "custom_watts": 100
        }
    ]

    return data


# 1. Basic endpoints

def test_home():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["name"] == "UnitGuard PK"


def test_health():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


# 2. Budget assessment

def test_green_budget():
    data = budget_data()
    data["consumed_units"] = 100

    response = client.post("/budget/assess", json=data)
    result = response.json()

    assert response.status_code == 200
    assert result["signal"] == "Green"
    assert result["projected_units"] == 150
    assert result["show_plan_maker"] is False


def test_red_budget():
    response = client.post("/budget/assess", json=budget_data())
    result = response.json()

    assert response.status_code == 200
    assert result["signal"] == "Red"
    assert result["projected_units"] == 225
    assert result["show_plan_maker"] is True


def test_pending_budget():
    data = budget_data()
    data["consumed_units"] = 0
    data["days_passed"] = 0

    response = client.post("/budget/assess", json=data)
    result = response.json()

    assert response.status_code == 200
    assert result["signal"] == "Pending"
    assert result["projected_units"] is None


def test_invalid_target():
    data = budget_data()
    data["target_units"] = -200

    response = client.post("/budget/assess", json=data)

    assert response.status_code == 422


def test_invalid_days():
    data = budget_data()
    data["days_passed"] = 35

    response = client.post("/budget/assess", json=data)

    assert response.status_code == 422


# 3. Appliance selection

def test_categories():
    response = client.get("/appliances/categories")

    assert response.status_code == 200
    assert len(response.json()["categories"]) == 16


def test_all_appliances():
    response = client.get("/appliances")

    assert response.status_code == 200
    assert response.json()["count"] == 130


def test_ac_category():
    response = client.get("/appliances?category=AC")

    assert response.status_code == 200
    assert response.json()["count"] == 6


def test_fan_category():
    response = client.get("/appliances?category=Fan")

    assert response.status_code == 200
    assert response.json()["count"] == 13


def test_invalid_category():
    response = client.get("/appliances?category=Invalid")

    assert response.status_code == 200
    assert response.json()["count"] == 0


# 4. Appliance optimization

def test_feasible_plan():
    response = client.post("/plan/optimize", json=plan_data())
    result = response.json()

    assert response.status_code == 200
    assert result["target_met"] is True
    assert result["revised_final_units"] == pytest.approx(200)
    assert result["total_daily_savings"] == pytest.approx(2.5)

    ac = result["appliances"][0]
    fan = result["appliances"][1]

    assert ac["recommended_hours"] == pytest.approx(2.9167, abs=0.001)
    assert fan["recommended_hours"] == 10
    assert fan["power_watts"] == 100


def test_infeasible_plan():
    data = plan_data()
    data["selected_appliances"][0]["min_hours"] = 4

    response = client.post("/plan/optimize", json=data)
    result = response.json()

    assert response.status_code == 200
    assert result["target_met"] is False
    assert result["revised_final_units"] == pytest.approx(213)
    assert result["appliances"][0]["recommended_hours"] == 4


def test_essential_appliances():
    data = plan_data()
    data["selected_appliances"][0]["essential"] = True

    response = client.post("/plan/optimize", json=data)
    result = response.json()

    assert response.status_code == 200
    assert result["total_daily_savings"] == 0
    assert result["revised_final_units"] == pytest.approx(225)
    assert result["target_met"] is False


def test_plan_not_required():
    data = plan_data()
    data["consumed_units"] = 100

    response = client.post("/plan/optimize", json=data)

    assert response.status_code == 200
    assert response.json()["plan_required"] is False


def test_invalid_minimum_hours():
    data = plan_data()
    data["selected_appliances"][0]["min_hours"] = 6

    response = client.post("/plan/optimize", json=data)

    assert response.status_code == 422


def test_already_exceeded():
    data = plan_data()
    data["consumed_units"] = 220
    data["days_passed"] = 25

    response = client.post("/plan/optimize", json=data)
    result = response.json()

    assert response.status_code == 200
    assert result["target_met"] is False
    assert result["budget_assessment"]["target_achievable"] is False
    assert result["revised_final_units"] == pytest.approx(246)


def test_invalid_appliance():
    data = plan_data()
    data["selected_appliances"][0]["appliance_id"] = "INVALID"

    response = client.post("/plan/optimize", json=data)

    assert response.status_code == 422


def test_empty_appliances():
    data = plan_data()
    data["selected_appliances"] = []

    response = client.post("/plan/optimize", json=data)

    assert response.status_code == 422

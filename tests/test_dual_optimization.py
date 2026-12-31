import pytest
from fastapi.testclient import TestClient

from app import app
from src.plan_optimizer import optimize_appliances

client = TestClient(app)


@pytest.fixture
def appliances():
    return [
        {
            "appliance_name": "AC",
            "power_watts": 1200,
            "quantity": 1,
            "hours_per_day": 5,
            "min_hours": 4,
            "essential": False
        },
        {
            "appliance_name": "Fan",
            "power_watts": 100,
            "quantity": 1,
            "hours_per_day": 10,
            "min_hours": 2,
            "essential": False
        },
        {
            "appliance_name": "TV",
            "power_watts": 200,
            "quantity": 1,
            "hours_per_day": 5,
            "min_hours": 1,
            "essential": False
        }
    ]


# 1. Compare both strategies

def test_both_strategies(appliances):
    balanced = optimize_appliances(appliances, 2.5, "balanced")
    minimum = optimize_appliances(appliances, 2.5, "minimum_hours")

    assert balanced["total_daily_savings"] == pytest.approx(2.5)
    assert minimum["total_daily_savings"] == pytest.approx(2.5)

    assert balanced["practically_feasible"] is True
    assert minimum["practically_feasible"] is True

    assert balanced["strategy"] == "balanced"
    assert minimum["strategy"] == "minimum_hours"

    for item in balanced["appliances"]:
        assert item["reduction_hours"] > 0
        assert item["recommended_hours"] >= item["min_hours"]

    balanced_hours = sum(
        a["reduction_hours"] for a in balanced["appliances"]
    )

    minimum_hours = sum(
        a["reduction_hours"] for a in minimum["appliances"]
    )

    assert minimum_hours <= balanced_hours


# 2. Verify proportional reductions

def test_balanced_ratio(appliances):
    result = optimize_appliances(appliances, 2.5, "balanced")

    for item in result["appliances"]:
        flexibility = item["original_hours"] - item["min_hours"]
        ratio = item["reduction_hours"] / flexibility

        assert ratio == pytest.approx(2.5 / 2.8)


# 3. Essential appliance protection

def test_essential_protection(appliances):
    appliances[0]["essential"] = True

    result = optimize_appliances(appliances, 1, "balanced")

    assert result["appliances"][0]["reduction_hours"] == 0
    assert result["total_daily_savings"] == pytest.approx(1)


# 4. Impossible target

@pytest.mark.parametrize("strategy", ["balanced", "minimum_hours"])
def test_infeasible_target(appliances, strategy):
    result = optimize_appliances(appliances, 4, strategy)

    assert result["total_daily_savings"] == pytest.approx(2.8)
    assert result["daily_shortfall"] == pytest.approx(1.2)
    assert result["practically_feasible"] is False

    for item in result["appliances"]:
        assert item["recommended_hours"] == pytest.approx(
            item["min_hours"]
        )


# 5. Zero required savings

def test_zero_savings(appliances):
    result = optimize_appliances(appliances, 0, "balanced")

    assert result["total_daily_savings"] == 0


# 6. No available flexibility

def test_all_essential(appliances):
    for item in appliances:
        item["essential"] = True

    result = optimize_appliances(appliances, 2, "balanced")

    assert result["total_daily_savings"] == 0
    assert result["practically_feasible"] is False


# 7. Multiple appliance quantities

def test_quantity(appliances):
    appliances[0]["quantity"] = 2

    result = optimize_appliances(appliances, 2, "balanced")

    assert result["maximum_daily_savings"] == pytest.approx(4)
    assert result["total_daily_savings"] == pytest.approx(2)


# 8. Invalid strategy

def test_invalid_strategy(appliances):
    with pytest.raises(ValueError):
        optimize_appliances(appliances, 2, "invalid")


# 9. API request data

def plan_data():
    return {
        "target_units": 200,
        "consumed_units": 150,
        "days_passed": 20,
        "billing_days": 30,
        "selected_appliances": [
            {
                "appliance_id": "APP004",
                "hours": 5,
                "min_hours": 2,
                "custom_watts": 1200
            },
            {
                "appliance_id": "APP017",
                "hours": 10,
                "min_hours": 2,
                "custom_watts": 100
            }
        ]
    }


# 10. API supports both strategies

@pytest.mark.parametrize("strategy", ["balanced", "minimum_hours"])
def test_api_strategies(strategy):
    data = plan_data()
    data["strategy"] = strategy

    response = client.post("/plan/optimize", json=data)
    result = response.json()

    assert response.status_code == 200
    assert result["strategy"] == strategy
    assert result["target_met"] is True
    assert result["revised_final_units"] == pytest.approx(200)


# 11. Backward compatibility

def test_api_default_strategy():
    response = client.post("/plan/optimize", json=plan_data())

    assert response.status_code == 200
    assert response.json()["strategy"] == "minimum_hours"


# 12. Invalid API strategy

def test_api_invalid_strategy():
    data = plan_data()
    data["strategy"] = "invalid"

    response = client.post("/plan/optimize", json=data)

    assert response.status_code == 422
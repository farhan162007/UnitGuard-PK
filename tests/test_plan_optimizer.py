
import pytest

from src.plan_optimizer import (
    optimize_appliances,
    generate_optimized_plan
)
from src.appliance_manager import load_appliances


@pytest.fixture
def appliances():
    return [
        {
            "appliance_name": "AC",
            "power_watts": 1200,
            "quantity": 1,
            "hours_per_day": 5,
            "min_hours": 3,
            "essential": False
        },
        {
            "appliance_name": "Fan",
            "power_watts": 100,
            "quantity": 1,
            "hours_per_day": 10,
            "essential": True
        }
    ]


@pytest.fixture
def selected():
    df = load_appliances()

    ac_id = df[df["category"] == "AC"].iloc[0]["appliance_id"]
    fan_id = df[df["category"] == "Fan"].iloc[0]["appliance_id"]

    return [
        {
            "appliance_id": ac_id,
            "hours": 5,
            "custom_watts": 1200,
            "min_hours": 2
        },
        {
            "appliance_id": fan_id,
            "hours": 10,
            "custom_watts": 100,
            "essential": True
        }
    ]


def test_achievable_savings(appliances):
    result = optimize_appliances(appliances, 1.2)

    assert result["total_daily_savings"] == pytest.approx(1.2)
    assert result["practically_feasible"] is True


def test_impossible_savings(appliances):
    result = optimize_appliances(appliances, 4)

    assert result["total_daily_savings"] == pytest.approx(2.4)
    assert result["daily_shortfall"] == pytest.approx(1.6)
    assert result["practically_feasible"] is False


def test_essential_protection(appliances):
    result = optimize_appliances(appliances, 2)

    assert result["appliances"][1]["reduction_hours"] == 0


def test_minimum_hours(appliances):
    result = optimize_appliances(appliances, 10)

    assert result["appliances"][0]["recommended_hours"] == pytest.approx(3)


def test_zero_savings(appliances):
    result = optimize_appliances(appliances, 0)

    assert result["total_daily_savings"] == 0


def test_all_essential(appliances):
    appliances[0]["essential"] = True
    result = optimize_appliances(appliances, 2)

    assert result["total_daily_savings"] == 0
    assert result["daily_shortfall"] == 2


def test_multiple_quantities(appliances):
    appliances[0]["quantity"] = 2
    result = optimize_appliances(appliances, 2.4)

    assert result["appliances"][0]["reduction_hours"] == pytest.approx(1)


@pytest.mark.parametrize("value", [-1, None, "abc", float("inf")])
def test_invalid_savings(appliances, value):
    with pytest.raises(ValueError):
        optimize_appliances(appliances, value)


def test_invalid_minimum_hours(appliances):
    appliances[0]["min_hours"] = 7

    with pytest.raises(ValueError):
        optimize_appliances(appliances, 2)


def test_empty_appliances():
    with pytest.raises(ValueError):
        optimize_appliances([], 2)


def test_complete_plan(selected):
    result = generate_optimized_plan(200, 150, 20, selected)

    assert result["revised_final_units"] == pytest.approx(200)
    assert result["total_remaining_savings"] == pytest.approx(25)
    assert result["target_met"] is True


def test_impossible_plan(selected):
    selected[0]["min_hours"] = 4
    result = generate_optimized_plan(200, 150, 20, selected)

    assert result["revised_final_units"] == pytest.approx(213)
    assert result["final_excess_units"] == pytest.approx(13)
    assert result["target_met"] is False


def test_already_exceeded(selected):
    result = generate_optimized_plan(200, 220, 25, selected)

    assert result["revised_final_units"] == pytest.approx(246)
    assert result["target_met"] is False


@pytest.mark.parametrize("target, consumed, days", [
    (300, 100, 20),
    (200, 0, 0),
    (200, 250, 30)
])
def test_plan_not_required(target, consumed, days):
    result = generate_optimized_plan(target, consumed, days, [])

    assert result["plan_required"] is False

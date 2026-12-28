
import pytest

from src.budget_assessment import (
    validate_units,
    validate_days,
    assess_budget
)


# Test unit validation

def test_valid_units():
    assert validate_units(200, "Units") == 200.0


def test_numeric_string():
    assert validate_units("150.5", "Units") == 150.5


def test_zero_units():
    assert validate_units(0, "Units") == 0


def test_zero_not_allowed():
    with pytest.raises(ValueError):
        validate_units(0, "Units", False)


@pytest.mark.parametrize("value", [
    -10,
    "hello",
    None,
    True,
    False,
    float("inf"),
    float("-inf"),
    float("nan")
])
def test_invalid_units(value):
    with pytest.raises(ValueError):
        validate_units(value, "Units")


# Test day validation

def test_valid_days():
    assert validate_days(20, "Days") == 20


def test_days_string():
    assert validate_days("20", "Days") == 20


@pytest.mark.parametrize("value", [
    -5,
    20.5,
    "hello",
    None,
    True,
    float("inf"),
    float("nan")
])
def test_invalid_days(value):
    with pytest.raises(ValueError):
        validate_days(value, "Days")


# Test budget calculations

def test_budget_calculations():

    result = assess_budget(200, 150, 20, 30)

    assert result["remaining_days"] == 10
    assert result["remaining_units"] == 50

    assert result["average_daily_units"] == pytest.approx(7.5)
    assert result["projected_units"] == pytest.approx(225)
    assert result["allowed_daily_units"] == pytest.approx(5)
    assert result["projected_excess"] == pytest.approx(25)
    assert result["required_daily_reduction"] == pytest.approx(2.5)


def test_green_signal():

    result = assess_budget(200, 100, 20)

    assert result["signal"] == "Green"
    assert result["show_plan_maker"] is False
    assert result["target_achievable"] is True


def test_red_signal():

    result = assess_budget(200, 150, 20)

    assert result["signal"] == "Red"
    assert result["show_plan_maker"] is True
    assert result["target_achievable"] is True


def test_exact_target():

    result = assess_budget(300, 200, 20)

    assert result["projected_units"] == pytest.approx(300)
    assert result["signal"] == "Green"
    assert result["projected_excess"] == 0
    assert result["show_plan_maker"] is False


def test_target_already_exceeded():

    result = assess_budget(200, 220, 25)

    assert result["signal"] == "Red"
    assert result["remaining_units"] == -20
    assert result["allowed_daily_units"] == 0
    assert result["target_achievable"] is False
    assert result["show_plan_maker"] is True


def test_target_already_reached():

    result = assess_budget(200, 200, 20)

    assert result["remaining_units"] == 0
    assert result["allowed_daily_units"] == 0
    assert result["target_achievable"] is True
    assert result["signal"] == "Red"


def test_zero_elapsed_days():

    result = assess_budget(200, 0, 0)

    assert result["signal"] == "Pending"
    assert result["average_daily_units"] is None
    assert result["projected_units"] is None
    assert result["projected_excess"] is None
    assert result["required_daily_reduction"] is None
    assert result["show_plan_maker"] is False


def test_zero_consumption():

    result = assess_budget(200, 0, 10)

    assert result["projected_units"] == 0
    assert result["signal"] == "Green"


def test_completed_cycle_green():

    result = assess_budget(200, 180, 30)

    assert result["signal"] == "Green"
    assert result["projected_units"] == 180
    assert result["remaining_days"] == 0
    assert result["show_plan_maker"] is False
    assert result["prediction_method"] == "Actual Consumption"


def test_completed_cycle_red():

    result = assess_budget(200, 230, 30)

    assert result["signal"] == "Red"
    assert result["projected_units"] == 230
    assert result["projected_excess"] == 30
    assert result["show_plan_maker"] is False
    assert result["required_daily_reduction"] == 0


def test_custom_billing_cycle():

    result = assess_budget(200, 100, 14, 28)

    assert result["projected_units"] == pytest.approx(200)
    assert result["remaining_days"] == 14
    assert result["signal"] == "Green"


def test_numeric_string_inputs():

    result = assess_budget("200", "150", "20", "30")

    assert result["projected_units"] == pytest.approx(225)
    assert result["signal"] == "Red"


def test_prediction_method():

    result = assess_budget(200, 150, 20)

    assert result["prediction_method"] == "Daily Average Baseline"


# Test invalid combinations

@pytest.mark.parametrize(
    "target, consumed, elapsed, billing",
    [
        (0, 100, 20, 30),
        (-200, 100, 20, 30),
        (200, -100, 20, 30),
        (200, 100, -5, 30),
        (200, 100, 35, 30),
        (200, 100, 20, 0),
        (200, 100, 20.5, 30),
        (200, 100, 20, 30.5),
        (200, 100, 0, 30),
        ("hello", 100, 20, 30),
        (200, float("inf"), 20, 30),
        (200, float("nan"), 20, 30),
        (200, True, 20, 30),
        (200, 100, 20, -30)
    ]
)
def test_invalid_budget_inputs(
    target, consumed, elapsed, billing
):

    with pytest.raises(ValueError):
        assess_budget(target, consumed, elapsed, billing)

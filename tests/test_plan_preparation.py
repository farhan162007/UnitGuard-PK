
import pytest

from src.plan_preparation import prepare_plan
from src.appliance_manager import load_appliances


# Prepare sample appliances

@pytest.fixture
def selected_appliances():

    df = load_appliances()

    ac_id = df[df["category"] == "AC"].iloc[0]["appliance_id"]

    fan_id = df[df["category"] == "Fan"].iloc[0]["appliance_id"]

    return [
        {
            "appliance_id": ac_id,
            "hours": 5,
            "quantity": 1,
            "custom_watts": 1200,
            "essential": False
        },
        {
            "appliance_id": fan_id,
            "hours": 10,
            "quantity": 1,
            "custom_watts": 100,
            "essential": True
        }
    ]


# Test plan activation

def test_green_signal_no_plan():

    result = prepare_plan(200, 100, 20, [])

    assert result["plan_required"] is False
    assert result["budget_assessment"]["signal"] == "Green"


def test_pending_signal_no_plan():

    result = prepare_plan(200, 0, 0, [])

    assert result["plan_required"] is False
    assert result["budget_assessment"]["signal"] == "Pending"


def test_completed_cycle_no_plan():

    result = prepare_plan(200, 250, 30, [])

    assert result["plan_required"] is False
    assert result["budget_assessment"]["signal"] == "Red"


def test_red_signal_plan_required(selected_appliances):

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    assert result["plan_required"] is True
    assert result["budget_assessment"]["signal"] == "Red"


# Test consumption calculations

def test_selected_consumption(selected_appliances):

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    assert result["selected_daily_units"] == pytest.approx(7)
    assert result["essential_daily_units"] == pytest.approx(1)
    assert result["flexible_daily_units"] == pytest.approx(6)


def test_unaccounted_consumption(selected_appliances):

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    assert result["unaccounted_daily_units"] == pytest.approx(0.5)
    assert result["planning_daily_units"] == pytest.approx(7.5)


def test_protected_consumption(selected_appliances):

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    assert result["protected_daily_units"] == pytest.approx(1.5)
    assert result["allowed_flexible_units"] == pytest.approx(3.5)


def test_required_savings(selected_appliances):

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    assert result["required_daily_savings"] == pytest.approx(2.5)
    assert result["maximum_daily_savings"] == pytest.approx(6)


def test_theoretically_feasible(selected_appliances):

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    assert result["theoretically_feasible"] is True
    assert result["minimum_final_excess"] == 0


def test_minimum_final_consumption(selected_appliances):

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    assert result["minimum_final_units"] == pytest.approx(165)
    assert result["planning_projected_units"] == pytest.approx(225)


# Test essential appliance protection

def test_all_appliances_essential(selected_appliances):

    selected_appliances[0]["essential"] = True

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    assert result["protected_daily_units"] == pytest.approx(7.5)
    assert result["maximum_daily_savings"] == 0
    assert result["theoretically_feasible"] is False
    assert result["minimum_final_excess"] == pytest.approx(25)


def test_no_essential_appliances(selected_appliances):

    selected_appliances[1]["essential"] = False

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    assert result["essential_daily_units"] == 0
    assert result["protected_daily_units"] == pytest.approx(0.5)
    assert result["flexible_daily_units"] == pytest.approx(7)


def test_protected_equals_allowance(selected_appliances):

    selected_appliances[0]["hours"] = 2.5

    result = prepare_plan(
        195, 150, 20, selected_appliances
    )

    assert result["protected_daily_units"] == pytest.approx(4.5)
    assert result["allowed_daily_units"] == pytest.approx(4.5)
    assert result["allowed_flexible_units"] == 0
    assert result["theoretically_feasible"] is True


# Test special cases

def test_target_already_exceeded(selected_appliances):

    result = prepare_plan(
        200, 220, 25, selected_appliances
    )

    assert result["theoretically_feasible"] is False
    assert result["minimum_final_units"] == pytest.approx(234)
    assert result["minimum_final_excess"] == pytest.approx(34)


def test_selection_exceeds_average(selected_appliances):

    selected_appliances[0]["hours"] = 10

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    assert result["selected_daily_units"] == pytest.approx(13)
    assert result["unaccounted_daily_units"] == 0
    assert result["planning_daily_units"] == pytest.approx(13)
    assert result["selection_exceeds_average"] is True
    assert result["required_daily_savings"] == pytest.approx(8)


def test_selection_below_average(selected_appliances):

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    assert result["selection_exceeds_average"] is False


def test_empty_appliance_selection():

    with pytest.raises(ValueError):
        prepare_plan(200, 150, 20, [])


@pytest.mark.parametrize("selection", [
    None,
    "AC",
    100,
    {}
])
def test_invalid_selection_type(selection):

    with pytest.raises(ValueError):
        prepare_plan(200, 150, 20, selection)


def test_invalid_appliance_id(selected_appliances):

    selected_appliances[0]["appliance_id"] = "INVALID_ID"

    with pytest.raises(ValueError):
        prepare_plan(200, 150, 20, selected_appliances)


def test_invalid_appliance_hours(selected_appliances):

    selected_appliances[0]["hours"] = 25

    with pytest.raises(ValueError):
        prepare_plan(200, 150, 20, selected_appliances)


def test_invalid_budget(selected_appliances):

    with pytest.raises(ValueError):
        prepare_plan(-200, 150, 20, selected_appliances)


def test_consumption_consistency(selected_appliances):

    result = prepare_plan(
        200, 150, 20, selected_appliances
    )

    protected = result["protected_daily_units"]
    flexible = result["flexible_daily_units"]
    planning = result["planning_daily_units"]

    assert protected + flexible == pytest.approx(planning)

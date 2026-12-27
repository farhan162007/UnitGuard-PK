
import pytest

from src.appliance_manager import (
    load_appliances,
    get_categories,
    get_appliances_by_category,
    get_display_names,
    get_appliance_by_id,
    validate_power,
    validate_hours,
    validate_quantity,
    validate_essential,
    get_power_watts,
    calculate_daily_units,
    estimate_appliance_usage,
    estimate_multiple_appliances
)


# Load dataset once for all tests
@pytest.fixture(scope="module")
def appliances():

    return load_appliances()


# Select an AC for testing
@pytest.fixture(scope="module")
def ac_id(appliances):

    acs = get_appliances_by_category(
        appliances, "AC"
    )

    return acs.iloc[0]["appliance_id"]


# 1. Dataset loading
def test_load_appliances(appliances):

    assert appliances.shape == (130, 9)


# 2. Appliance categories
def test_categories(appliances):

    categories = get_categories(appliances)

    assert len(categories) == 16

    assert "AC" in categories


# 3. Category filtering
def test_category_filter(appliances):

    acs = get_appliances_by_category(
        appliances, "AC"
    )

    assert len(acs) == 6

    assert (acs["category"] == "AC").all()


# 4. Unknown category
def test_unknown_category(appliances):

    result = get_appliances_by_category(
        appliances, "INVALID"
    )

    assert result.empty


# 5. Unique display names
def test_display_names(appliances):

    names = get_display_names(appliances)

    assert len(names) == 130

    assert len(set(names)) == 130


# 6. Valid appliance ID
def test_valid_appliance_id(appliances, ac_id):

    result = get_appliance_by_id(
        appliances, ac_id
    )

    assert result is not None

    assert result["appliance_id"] == ac_id


# 7. Invalid appliance ID
def test_invalid_appliance_id(appliances):

    result = get_appliance_by_id(
        appliances, "INVALID"
    )

    assert result is None


# 8. Valid wattage
def test_valid_power():

    assert validate_power(1200) == 1200


# 9. Invalid wattage
@pytest.mark.parametrize(
    "value",
    [-100, 0, "abc", None, True,
     float("inf"), float("nan")]
)
def test_invalid_power(value):

    with pytest.raises(ValueError):

        validate_power(value)


# 10. Valid usage hours
@pytest.mark.parametrize(
    "value",
    [0, 5, 12.5, 24]
)
def test_valid_hours(value):

    assert validate_hours(value) == value


# 11. Invalid usage hours
@pytest.mark.parametrize(
    "value",
    [-1, 25, "abc", None, True,
     float("inf"), float("nan")]
)
def test_invalid_hours(value):

    with pytest.raises(ValueError):

        validate_hours(value)


# 12. Valid quantity
@pytest.mark.parametrize(
    "value",
    [1, 2, 5]
)
def test_valid_quantity(value):

    assert validate_quantity(value) == value


# 13. Invalid quantity
@pytest.mark.parametrize(
    "value",
    [0, -1, 2.5, "abc", None, True,
     float("inf"), float("nan")]
)
def test_invalid_quantity(value):

    with pytest.raises(ValueError):

        validate_quantity(value)


# 14. Valid essential status
def test_valid_essential():

    assert validate_essential(True) is True

    assert validate_essential(False) is False


# 15. Invalid essential status
@pytest.mark.parametrize(
    "value",
    ["yes", "False", 1, 0, None]
)
def test_invalid_essential(value):

    with pytest.raises(ValueError):

        validate_essential(value)


# 16. Reference wattage selection
def test_reference_power(appliances, ac_id):

    appliance = get_appliance_by_id(
        appliances, ac_id
    )

    assert appliance is not None

    power = get_power_watts(
        appliances, ac_id
    )

    assert power == appliance["power_watts"]

# 17. Custom wattage priority
def test_custom_power(appliances, ac_id):

    power = get_power_watts(
        appliances, ac_id, 1100
    )

    assert power == 1100


# 18. Invalid custom wattage
def test_invalid_custom_power(appliances, ac_id):

    with pytest.raises(ValueError):

        get_power_watts(
            appliances, ac_id, -100
        )


# 19. Invalid appliance selection
def test_invalid_appliance_selection(appliances):

    with pytest.raises(ValueError):

        get_power_watts(
            appliances, "INVALID"
        )


# 20. Daily consumption calculations
@pytest.mark.parametrize(
    "power, hours, quantity, expected",
    [
        (1200, 5, 1, 6.0),
        (100, 8, 3, 2.4),
        (1500, 0, 1, 0.0),
        (150, 24, 1, 3.6),
        (100, 2.5, 2, 0.5)
    ]
)
def test_daily_units(
    power, hours, quantity, expected
):

    result = calculate_daily_units(
        power, hours, quantity
    )

    assert result == pytest.approx(expected)


# 21. Individual appliance estimation
def test_appliance_estimation(appliances, ac_id):

    result = estimate_appliance_usage(
        appliances,
        ac_id,
        hours=5,
        quantity=1,
        custom_watts=1200
    )

    assert result["daily_units"] == pytest.approx(6.0)

    assert result["power_source"] == "Custom"

    assert result["essential"] is False


# 22. Essential appliance classification
def test_essential_appliance(appliances, ac_id):

    result = estimate_appliance_usage(
        appliances,
        ac_id,
        hours=5,
        custom_watts=1200,
        essential=True
    )

    assert result["essential"] is True

    assert result["hours_per_day"] == 5


# 23. Multiple-appliance estimation
def test_multiple_appliances(appliances, ac_id):

    selected = [
        {
            "appliance_id": ac_id,
            "hours": 5,
            "custom_watts": 1200,
            "essential": False
        },
        {
            "appliance_id": ac_id,
            "hours": 3,
            "custom_watts": 1000,
            "essential": True
        }
    ]

    report = estimate_multiple_appliances(
        appliances, selected
    )

    assert len(report["appliances"]) == 2

    assert report["total_daily_units"] == pytest.approx(9.0)

    assert report["essential_daily_units"] == pytest.approx(3.0)

    assert report["flexible_daily_units"] == pytest.approx(6.0)


# 24. Empty appliance selection
def test_empty_selection(appliances):

    report = estimate_multiple_appliances(
        appliances, []
    )

    assert report["appliances"] == []

    assert report["total_daily_units"] == 0

    assert report["essential_daily_units"] == 0

    assert report["flexible_daily_units"] == 0


# 25. All appliances are essential
def test_all_essential(appliances, ac_id):

    selected = [
        {
            "appliance_id": ac_id,
            "hours": 5,
            "custom_watts": 1200,
            "essential": True
        }
    ]

    report = estimate_multiple_appliances(
        appliances, selected
    )

    assert report["total_daily_units"] == pytest.approx(6.0)

    assert report["essential_daily_units"] == pytest.approx(6.0)

    assert report["flexible_daily_units"] == 0


# 26. No essential appliances
def test_no_essential(appliances, ac_id):

    selected = [
        {
            "appliance_id": ac_id,
            "hours": 5,
            "custom_watts": 1200,
            "essential": False
        }
    ]

    report = estimate_multiple_appliances(
        appliances, selected
    )

    assert report["total_daily_units"] == pytest.approx(6.0)

    assert report["essential_daily_units"] == 0

    assert report["flexible_daily_units"] == pytest.approx(6.0)

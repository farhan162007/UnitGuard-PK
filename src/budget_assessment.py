
import math


def validate_units(value, name, allow_zero=True):

    if isinstance(value, bool):
        raise ValueError(f"{name} must be numerical.")

    try:
        value = float(value)
    except (ValueError, TypeError, OverflowError):
        raise ValueError(f"{name} must be numerical.")

    if not math.isfinite(value):
        raise ValueError(f"{name} must be finite.")

    if value < 0:
        raise ValueError(f"{name} cannot be negative.")

    if not allow_zero and value == 0:
        raise ValueError(f"{name} must be greater than zero.")

    return value


def validate_days(value, name, allow_zero=True):

    value = validate_units(value, name, allow_zero)

    if not value.is_integer():
        raise ValueError(f"{name} must be a whole number.")

    return int(value)


def assess_budget(target_units, consumed_units, days_passed,
                  billing_days:int | float | str =30):

    # Validate user inputs
    target_units = validate_units(
        target_units, "Target units", False
    )

    consumed_units = validate_units(
        consumed_units, "Consumed units"
    )

    days_passed = validate_days(
        days_passed, "Days passed"
    )

    billing_days = validate_days(
        billing_days, "Billing days", False
    )

    if days_passed > billing_days:
        raise ValueError(
            "Days passed cannot exceed billing days."
        )

    if days_passed == 0 and consumed_units > 0:
        raise ValueError(
            "Consumed units must be zero when no days have passed."
        )

    # Calculate remaining days and budget
    remaining_days = billing_days - days_passed
    remaining_units = target_units - consumed_units

    # Calculate maximum allowed daily consumption
    if remaining_days > 0:
        allowed_daily_units = max(
            0, remaining_units
        ) / remaining_days
    else:
        allowed_daily_units = 0

    # Check mathematical achievability
    target_achievable = consumed_units <= target_units

    # Handle zero elapsed days
    if days_passed == 0:

        average_daily_units = None
        projected_units = None
        projected_excess = None
        required_daily_reduction = None

        signal = "Pending"
        message = "Insufficient consumption history."
        show_plan_maker = False
        prediction_method = "Not Available"

    else:

        # Calculate average daily consumption
        average_daily_units = consumed_units / days_passed

        # Predict final consumption
        if remaining_days == 0:
            projected_units = consumed_units
        else:
            projected_units = average_daily_units * billing_days

        if not math.isfinite(projected_units):
            raise ValueError("Projected consumption is too large.")

        # Avoid insignificant floating-point differences
        if math.isclose(
            projected_units, target_units,
            rel_tol=0, abs_tol=0.000000001
        ):
            projected_units = target_units

        projected_excess = max(
            0, projected_units - target_units
        )

        # Calculate required daily reduction
        if remaining_days > 0:
            required_daily_reduction = max(
                0, average_daily_units - allowed_daily_units
            )
        else:
            required_daily_reduction = 0

        # Determine green or red signal
        if projected_units <= target_units and target_achievable:
            signal = "Green"
        else:
            signal = "Red"

        # Determine appropriate message
        if remaining_days == 0:

            if signal == "Green":
                message = "Billing cycle completed within target."
            else:
                message = "Billing cycle completed above target."

            prediction_method = "Actual Consumption"

        elif not target_achievable:

            message = (
                "Target already exceeded. "
                "Further reductions can limit additional consumption."
            )

            prediction_method = "Daily Average Baseline"

        elif signal == "Green":

            message = (
                "Your consumption is within the projected target."
            )

            prediction_method = "Daily Average Baseline"

        else:

            message = (
                "Your consumption is projected to exceed the target."
            )

            prediction_method = "Daily Average Baseline"

        # Determine plan maker availability
        show_plan_maker = signal == "Red" and remaining_days > 0

    # Return complete assessment
    return {
        "target_units": target_units,
        "consumed_units": consumed_units,
        "days_passed": days_passed,
        "billing_days": billing_days,
        "remaining_days": remaining_days,
        "remaining_units": remaining_units,
        "average_daily_units": average_daily_units,
        "projected_units": projected_units,
        "allowed_daily_units": allowed_daily_units,
        "projected_excess": projected_excess,
        "required_daily_reduction": required_daily_reduction,
        "signal": signal,
        "message": message,
        "target_achievable": target_achievable,
        "show_plan_maker": show_plan_maker,
        "prediction_method": prediction_method
    }

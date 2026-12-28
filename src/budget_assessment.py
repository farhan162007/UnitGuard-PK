
def assess_budget(target_units, consumed_units, days_passed,
                  billing_days=30):

    # Calculate remaining days and unit budget
    remaining_days = billing_days - days_passed
    remaining_units = target_units - consumed_units

    # Calculate average daily consumption
    average_daily_units = consumed_units / days_passed

    # Predict total consumption at the end of the cycle
    projected_units = average_daily_units * billing_days

    # Calculate maximum allowed daily consumption
    if remaining_days > 0:
        allowed_daily_units = max(0, remaining_units) / remaining_days
    else:
        allowed_daily_units = 0

    # Calculate expected excess consumption
    projected_excess = max(0, projected_units - target_units)

    # Calculate required daily reduction
    if remaining_days > 0:
        required_daily_reduction = max(
            0, average_daily_units - allowed_daily_units
        )
    else:
        required_daily_reduction = 0

    # Determine budget status
    if projected_units <= target_units:
        signal = "Green"
        message = "Your consumption is within the projected target."
    else:
        signal = "Red"
        message = "Your consumption is projected to exceed the target."

    # Check whether the target is still achievable mathematically
    target_achievable = consumed_units <= target_units

    # Determine whether the plan maker should appear
    show_plan_maker = signal == "Red" and remaining_days > 0

    # Return the complete assessment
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
        "prediction_method": "Daily Average Baseline"
    }

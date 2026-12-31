import math

from src.budget_assessment import assess_budget

from src.appliance_manager import (
    load_appliances,
    estimate_multiple_appliances
)


def prepare_plan(target_units, consumed_units, days_passed,
                 selected_appliances, billing_days=30):

    # Perform budget assessment
    budget = assess_budget(
        target_units,
        consumed_units,
        days_passed,
        billing_days
    )

    # Check whether a plan is required
    if not budget["show_plan_maker"]:

        return {
            "budget_assessment": budget,
            "plan_required": False,
            "message": "Consumption reduction plan is not required."
        }

    # Validate appliance selection
    if not isinstance(selected_appliances, list):
        raise ValueError("Selected appliances must be a list.")

    if len(selected_appliances) == 0:
        raise ValueError("Select at least one appliance.")

    # Load appliance reference dataset
    appliances_df = load_appliances()

    # Calculate selected appliance consumption
    appliance_report = estimate_multiple_appliances(
        appliances_df,
        selected_appliances
    )

    selected_daily_units = appliance_report[
        "total_daily_units"
    ]

    essential_daily_units = appliance_report[
        "essential_daily_units"
    ]

    flexible_daily_units = appliance_report[
        "flexible_daily_units"
    ]

    # Obtain budget assessment values
    average_daily_units = budget["average_daily_units"]
    allowed_daily_units = budget["allowed_daily_units"]
    remaining_days = budget["remaining_days"]

    # Estimate consumption not covered by selected appliances
    unaccounted_daily_units = max(
        0, average_daily_units - selected_daily_units
    )

    # Use a conservative planning baseline
    planning_daily_units = (
        selected_daily_units + unaccounted_daily_units
    )

    # Protect essential and unaccounted consumption
    protected_daily_units = (
        essential_daily_units + unaccounted_daily_units
    )

    # Calculate allowable flexible consumption
    allowed_flexible_units = max(
        0, allowed_daily_units - protected_daily_units
    )

    # Calculate required reduction
    required_daily_savings = max(
        0, planning_daily_units - allowed_daily_units
    )

    # Maximum theoretical savings from flexible appliances
    maximum_daily_savings = flexible_daily_units

    # Calculate unavoidable excess consumption
    minimum_daily_excess = max(
        0, protected_daily_units - allowed_daily_units
    )

    # Check theoretical feasibility
    theoretically_feasible = (
        budget["target_achievable"]
        and protected_daily_units <= allowed_daily_units
    )

    # Calculate projected consumption under planning baseline
    planning_projected_units = (
        budget["consumed_units"]
        + planning_daily_units * remaining_days
    )

    if not math.isfinite(planning_projected_units):
        raise ValueError("Planning projection is too large.")

    # Calculate minimum theoretical final consumption
    minimum_final_units = (
        budget["consumed_units"]
        + protected_daily_units * remaining_days
    )

    # Calculate minimum unavoidable final excess
    minimum_final_excess = max(
        0, minimum_final_units - budget["target_units"]
    )

    # Check whether selected estimates exceed historical average
    selection_exceeds_average = (
        selected_daily_units > average_daily_units
    )

    # Generate appropriate message
    if not budget["target_achievable"]:

        message = (
            "Target already exceeded. "
            "Only further consumption can be reduced."
        )

    elif not theoretically_feasible:

        message = (
            "Target cannot be achieved while protecting "
            "essential and unaccounted consumption "
            "under current estimates."
        )

    else:

        message = (
            "Target is theoretically achievable. "
            "Optimization is required to check practical feasibility."
        )

    # Return information required by the optimizer
    return {
        "budget_assessment": budget,
        "plan_required": True,
        "appliances": appliance_report["appliances"],
        "selected_daily_units": selected_daily_units,
        "essential_daily_units": essential_daily_units,
        "flexible_daily_units": flexible_daily_units,
        "unaccounted_daily_units": unaccounted_daily_units,
        "protected_daily_units": protected_daily_units,
        "planning_daily_units": planning_daily_units,
        "allowed_daily_units": allowed_daily_units,
        "allowed_flexible_units": allowed_flexible_units,
        "required_daily_savings": required_daily_savings,
        "maximum_daily_savings": maximum_daily_savings,
        "minimum_daily_excess": minimum_daily_excess,
        "planning_projected_units": planning_projected_units,
        "minimum_final_units": minimum_final_units,
        "minimum_final_excess": minimum_final_excess,
        "theoretically_feasible": theoretically_feasible,
        "selection_exceeds_average": selection_exceeds_average,
        "message": message
    }

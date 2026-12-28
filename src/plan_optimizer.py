
from scipy.optimize import linprog
from src.appliance_manager import (
    validate_power,
    validate_hours,
    validate_quantity,
    validate_essential
)
from src.budget_assessment import validate_units


def optimize_appliances(appliances, required_savings):
    required_savings = validate_units(
        required_savings, "Required savings"
    )

    if not isinstance(appliances, list) or not appliances:
        raise ValueError("Select at least one appliance.")

    powers = []
    bounds = []

    for appliance in appliances:
        power = validate_power(appliance["power_watts"])
        quantity = validate_quantity(appliance["quantity"])
        hours = validate_hours(appliance["hours_per_day"])
        essential = validate_essential(appliance["essential"])

        minimum = validate_hours(
            appliance.get("min_hours", 0)
        )

        if minimum > hours:
            raise ValueError(
                "Minimum hours cannot exceed current hours."
            )

        powers.append(power * quantity / 1000)

        max_reduction = 0 if essential else hours - minimum
        bounds.append((0, max_reduction))

    result = linprog(
        c=[1] * len(appliances),
        A_ub=[[-power for power in powers]],
        b_ub=[-required_savings],
        bounds=bounds,
        method="highs"
    )

    if not result.success:
        return None

    plan = []

    for i, appliance in enumerate(appliances):
        hours = float(appliance["hours_per_day"])
        reduction = float(result.x[i])

        plan.append({
            "appliance_name": appliance["appliance_name"],
            "original_hours": hours,
            "reduction_hours": reduction,
            "recommended_hours": hours - reduction,
            "daily_savings": powers[i] * reduction,
            "essential": appliance["essential"]
        })

    return plan

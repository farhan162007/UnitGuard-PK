import math
from scipy.optimize import linprog
from src.appliance_manager import (
    validate_power,
    validate_hours,
    validate_quantity,
    validate_essential
)
from src.budget_assessment import validate_units
from src.plan_preparation import prepare_plan


def optimize_appliances(
    appliances, required_savings, strategy="minimum_hours"
):
    required_savings = validate_units(
        required_savings, "Required savings"
    )

    if strategy not in ("balanced", "minimum_hours"):
        raise ValueError("Invalid optimization strategy.")

    if not isinstance(appliances, list) or not appliances:
        raise ValueError("Select at least one appliance.")

    powers = []
    bounds = []

    for appliance in appliances:
        power = validate_power(appliance["power_watts"])
        quantity = validate_quantity(appliance["quantity"])
        hours = validate_hours(appliance["hours_per_day"])
        essential = validate_essential(appliance["essential"])
        minimum = validate_hours(appliance.get("min_hours", 0))

        if minimum > hours:
            raise ValueError(
                "Minimum hours cannot exceed current hours."
            )

        total_kw = power * quantity / 1000
        if not math.isfinite(total_kw):
            raise ValueError("Combined power is too large.")
        powers.append(total_kw)

        max_reduction = 0 if essential else hours - minimum
        bounds.append((0, max_reduction))

    max_savings = sum(
        power * bound[1]
        for power, bound in zip(powers, bounds)
    )

    achievable_savings = min(required_savings, max_savings)

    # Balanced reduction strategy
    if strategy == "balanced":

        ratio = (
            achievable_savings / max_savings
            if max_savings > 0 else 0
        )

        reductions = [
            bound[1] * ratio for bound in bounds
        ]

    # Minimum hours reduction strategy
    else:

        result = linprog(
            c=[1] * len(appliances),
            A_ub=[[-power for power in powers]],
            b_ub=[-achievable_savings],
            bounds=bounds,
            method="highs"
        )

        if not result.success:
            raise RuntimeError("Optimization failed.")

        reductions = result.x

    plan = []

    for i, appliance in enumerate(appliances):
        hours = float(appliance["hours_per_day"])
        reduction = max(0.0, float(reductions[i]))

        plan.append({
            **appliance,
            "original_hours": hours,
            "reduction_hours": reduction,
            "recommended_hours": max(0.0, hours - reduction),
            "daily_savings": powers[i] * reduction
        })

    total_savings = sum(a["daily_savings"] for a in plan)
    shortfall = max(0.0, required_savings - total_savings)

    return {
        "strategy": strategy,
        "appliances": plan,
        "required_daily_savings": required_savings,
        "maximum_daily_savings": max_savings,
        "total_daily_savings": total_savings,
        "daily_shortfall": shortfall,
        "practically_feasible": shortfall <= 1e-6
    }


def generate_optimized_plan(
    target_units, consumed_units, days_passed,
    selected_appliances, billing_days=30,
    strategy="minimum_hours"
):
    if strategy not in ("balanced", "minimum_hours"):
        raise ValueError("Invalid optimization strategy.")

    prepared = prepare_plan(
        target_units, consumed_units, days_passed,
        selected_appliances, billing_days
    )

    if not prepared["plan_required"]:
        return prepared

    for appliance, selected in zip(
        prepared["appliances"], selected_appliances
    ):
        appliance["min_hours"] = selected.get("min_hours", 0)

    optimized = optimize_appliances(
        prepared["appliances"],
        prepared["required_daily_savings"],
        strategy
    )

    budget = prepared["budget_assessment"]
    savings = optimized["total_daily_savings"]

    revised_daily = max(
        0.0, prepared["planning_daily_units"] - savings
    )

    revised_final = (
        budget["consumed_units"]
        + revised_daily * budget["remaining_days"]
    )

    final_excess = max(
        0.0, revised_final - budget["target_units"]
    )

    target_met = (
        budget["target_achievable"] and final_excess <= 1e-6
    )

    return {
        **prepared,
        **optimized,
        "practically_feasible": target_met,
        "revised_daily_units": revised_daily,
        "revised_final_units": revised_final,
        "total_remaining_savings": savings * budget["remaining_days"],
        "final_excess_units": final_excess,
        "target_met": target_met,
        "message": (
            "Target achievable with the recommended plan."
            if target_met else
            "Target cannot be achieved within current constraints."
        )
    }
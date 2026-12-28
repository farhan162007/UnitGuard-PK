
from scipy.optimize import linprog


def optimize_appliances(appliances, required_savings):
    powers = []
    bounds = []

    for appliance in appliances:
        power = appliance["power_watts"] * appliance["quantity"] / 1000
        powers.append(power)

        if appliance["essential"]:
            bounds.append((0, 0))
        else:
            bounds.append((0, appliance["hours_per_day"]))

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
        reduction = float(result.x[i])

        plan.append({
            "appliance_name": appliance["appliance_name"],
            "original_hours": appliance["hours_per_day"],
            "reduction_hours": reduction,
            "recommended_hours": appliance["hours_per_day"] - reduction,
            "daily_savings": powers[i] * reduction,
            "essential": appliance["essential"]
        })

    return plan

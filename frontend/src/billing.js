export const blank = { target_units: "", consumed_units: "", days_passed: "", billing_days: "30" };

export function toBudget(values) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Number(value)]));
}

export const format = (value) =>
  value == null ? "—" : value.toLocaleString("en-US", { maximumFractionDigits: 2 });

// The API decides the signal, including its exact-target tolerance.
export function budgetStatus(result) {
  if (result?.projected_units == null || !["Green", "Red"].includes(result.signal)) {
    return {
      tone: "neutral",
      title: result?.signal === "Pending" ? "Pending" : "No active forecast",
      badge: "Awaiting readings",
    };
  }
  const red = result.signal === "Red";
  const difference = red ? result.projected_excess : result.target_units - result.projected_units;
  const direction = red ? "over" : "under";
  const percentage = format((100 * difference) / result.target_units);
  return {
    tone: red ? "over" : "safe",
    title:
      difference === 0 ? "Exactly on target" : format(difference) + " kWh " + direction + " target",
    badge:
      difference === 0
        ? "Within target"
        : (red ? "Over" : "Under") + " target (" + percentage + "%)",
    description:
      !result.remaining_days || !result.target_achievable
        ? result.message
        : "Your forecast is " +
          format(result.projected_units) +
          " kWh" +
          (difference === 0
            ? ", matching your target."
            : ", which is " +
              format(difference) +
              " kWh (" +
              percentage +
              "%) " +
              (red ? "above" : "below") +
              " your target of " +
              format(result.target_units) +
              " kWh."),
  };
}

export function planStatus(assessment, estimate, plan) {
  if (!estimate) return "neutral";
  const met =
    plan?.target_met ??
    (assessment.target_achievable && estimate.after <= assessment.target_units + 1e-6);
  return met ? "safe" : "over";
}

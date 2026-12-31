// A catalogue ID identifies a specification. A row ID identifies one user's entry.
export function validQuantity(value) {
  return Number.isSafeInteger(Number(value)) && Number(value) > 0;
}

export function dailyUnits(row, key = "hours") {
  return (row.power_watts * row[key] * row.quantity) / 1000;
}

export function requestRow(row) {
  const { appliance_id, hours, quantity, custom_watts, essential, min_hours } = row;
  return {
    appliance_id,
    hours,
    quantity: Number(quantity),
    custom_watts,
    essential,
    min_hours: essential ? hours : min_hours,
  };
}

export function preview(rows, budget) {
  if (!rows.length || rows.some((a) => !validQuantity(a.quantity))) return null;
  const total = rows.reduce((sum, a) => sum + dailyUnits(a), 0);
  const planned = rows.reduce((sum, a) => sum + dailyUnits(a, "planned"), 0);
  const protectedUse = Math.max(0, budget.average_daily_units - total);
  const before = budget.consumed_units + (protectedUse + total) * budget.remaining_days;
  const after = budget.consumed_units + (protectedUse + planned) * budget.remaining_days;
  if (!Number.isFinite(before) || !Number.isFinite(after)) return null;
  return { total, before, after, savings: (total - planned) * budget.remaining_days };
}

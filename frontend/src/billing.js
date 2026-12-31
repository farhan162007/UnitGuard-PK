export const example = {
  target_units: "200",
  consumed_units: "160",
  days_passed: "20",
  billing_days: "30",
};
export const blank = { target_units: "", consumed_units: "", days_passed: "", billing_days: "30" };

export function toBudget(values) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Number(value)]));
}

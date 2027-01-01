import test from "node:test";
import assert from "node:assert/strict";
import { blank, budgetStatus, format, planStatus } from "../src/billing.js";

const green = {
  signal: "Green",
  target_units: 200,
  projected_units: 180,
  projected_excess: 0,
  remaining_days: 10,
  target_achievable: true,
};
const red = { ...green, signal: "Red", projected_units: 240, projected_excess: 40 };

test("initial and pending readings have no invented forecast", () => {
  assert.deepEqual(blank, {
    target_units: "",
    consumed_units: "",
    days_passed: "",
    billing_days: "30",
  });
  assert.equal(format(null), "—");
  assert.equal(format(0), "0");
  const pending = budgetStatus({ signal: "Pending", projected_units: null });
  assert.equal(pending.tone, "neutral");
  assert.equal(pending.title, "Pending");
});

test("replacing or clearing an assessment leaves no previous budget status", () => {
  const sequence = [null, green, red, green, null, red, null];
  assert.deepEqual(
    sequence.map((r) => budgetStatus(r).tone),
    ["neutral", "safe", "over", "safe", "neutral", "over", "neutral"],
  );
  assert.equal(budgetStatus(green).title, "20 kWh under target");
  assert.equal(budgetStatus(red).badge, "Over target (20%)");
  assert.equal(budgetStatus(null).description, undefined);
});

test("exactly matching the target remains within budget", () => {
  const result = budgetStatus({ ...green, projected_units: 200 });
  assert.equal(result.tone, "safe");
  assert.equal(result.title, "Exactly on target");
  assert.equal(result.badge, "Within target");
});

test("completed and already exceeded cycles keep the API explanation", () => {
  const completed = { ...green, remaining_days: 0, message: "Cycle complete" };
  const exceeded = { ...red, target_achievable: false, message: "Already exceeded" };
  for (const result of [completed, exceeded]) {
    assert.equal(budgetStatus(result).description, result.message);
  }
});

test("the optimizer determines the outcome independently of the original forecast", () => {
  assert.equal(planStatus(red, null, null), "neutral");
  assert.equal(planStatus(red, { after: 220 }, null), "over");
  assert.equal(planStatus(red, { after: 200 }, null), "safe");
  assert.equal(planStatus(red, { after: 220 }, { target_met: true }), "safe");
  assert.equal(planStatus(red, { after: 200 }, { target_met: false }), "over");
  assert.equal(budgetStatus(red).tone, "over");
});

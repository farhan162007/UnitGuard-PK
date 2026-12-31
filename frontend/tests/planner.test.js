import test from "node:test";
import assert from "node:assert/strict";
import { dailyUnits, preview, requestRow, validQuantity } from "../src/planner.js";

const fan = {
  rowId: 1,
  appliance_id: "APP014",
  quantity: "3",
  hours: 10,
  planned: 5,
  min_hours: 2,
  power_watts: 80,
  custom_watts: null,
  essential: false,
};
const budget = { consumed_units: 160, average_daily_units: 8, remaining_days: 10 };

test("empty or invalid selections have no savings estimate", () => {
  assert.equal(preview([], budget), null);
  for (const quantity of ["", "0", "-1", "1.5", "1e999", Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(validQuantity(quantity), false);
    assert.equal(preview([{ ...fan, quantity }], budget), null);
  }
});

test("per-device watts and current hours use the latest quantity", () => {
  assert.equal(dailyUnits(fan), 2.4);
  assert.equal(dailyUnits({ ...fan, quantity: 2 }), 1.6);
  assert.deepEqual(preview([fan], budget), { total: 2.4, before: 240, after: 228, savings: 12 });
});

test("repeated specifications keep independent overrides and current hours in the request", () => {
  const locked = {
    ...fan,
    rowId: 2,
    essential: true,
    quantity: 1,
    custom_watts: 500,
    power_watts: 500,
    hours: 1,
    planned: 1,
  };
  assert.deepEqual([fan, locked].map(requestRow), [
    {
      appliance_id: "APP014",
      quantity: 3,
      hours: 10,
      min_hours: 2,
      essential: false,
      custom_watts: null,
    },
    {
      appliance_id: "APP014",
      quantity: 1,
      hours: 1,
      min_hours: 1,
      essential: true,
      custom_watts: 500,
    },
  ]);
  assert.equal(preview([locked], budget).savings, 0);
});

test("preview respects a selection larger than the historical daily average", () => {
  const estimate = preview([{ ...fan, quantity: 15 }], budget);
  assert.deepEqual(estimate, { total: 12, before: 280, after: 220, savings: 60 });
});

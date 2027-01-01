import BudgetSummary from "./BudgetSummary";
import { budgetStatus, planStatus } from "./billing";
import { useEffect, useState, useRef } from "react";
import PlanReport from "./PlanReport";

import { Minus, Plus, Trash2, CircleCheck, TriangleAlert } from "lucide-react";
import ApplianceIcon from "./ApplianceIcon";
import ApplianceEditor from "./ApplianceEditor";
import { validQuantity, requestRow, preview, dailyUnits } from "./planner";
import { postAPI } from "./api";
const fmt = (n) => Number(n.toFixed(2));
export default function Planner({ result, active, openPage }) {
  return (
    <>
      <section className="page-intro">
        <h2>Make a savings plan</h2>
        <p>Keep essentials running. Reduce flexible usage.</p>
      </section>
      <BudgetSummary planner result={result} />
      {result?.projected_units != null && result.remaining_days > 0 ? (
        <PlanMaker result={result} active={active} />
      ) : (
        <div className="planner" data-budget="neutral">
          <section className="card">
            <h3>Appliance usage plan</h3>
            <div className="empty-plan">
              <h4>{result?.remaining_days === 0 ? "Cycle complete" : "No active forecast"}</h4>
              <p>
                {result?.message} The optimizer is available during an active cycle with a forecast
                above target.
              </p>
            </div>
            <button onClick={() => openPage("Dashboard")}>Enter readings on Dashboard</button>
          </section>
          <section className="card savings">
            <h3>Plan &amp; savings</h3>
            <div className="totals">
              <div>
                Revised forecast<strong>— kWh</strong>
              </div>
              <div>
                Estimated savings<strong>— kWh</strong>
              </div>
            </div>
            <p className="no-estimate">
              Enter your usage and billing details before adding appliances.
            </p>
            <button disabled>Generate plan</button>
          </section>
        </div>
      )}
    </>
  );
}
function PlanMaker({ result, active }) {
  const nextId = useRef(1);
  const [editing, setEditing] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const { target_units, consumed_units, billing_days, days_passed, projected_units } = result;
  const [appliances, setAppliances] = useState(null);
  const [selected, setSelected] = useState([]);
  const [plan, setPlan] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState("balanced");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/appliances", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load appliances.");
        }
        return response.json();
      })
      .then((data) => {
        setAppliances(data.appliances);
      })
      .catch(() => {
        if (!controller.signal.aborted) setAppliances([]);
      });
    return () => controller.abort();
  }, [attempt]);

  function update(rows) {
    setSelected(rows);
    setPlan(null);
    setMessage("");
  }
  function save(item) {
    const row = { ...item, rowId: editing === "new" ? nextId.current : editing };
    const rows =
      editing === "new" ? [...selected, row] : selected.map((a) => (a.rowId === editing ? row : a));
    if (!preview(rows, result))
      return "Check quantities and power. The estimate is outside the supported range.";
    if (editing === "new") nextId.current++;
    update(rows);
    setEditing(null);
  }
  function change(rowId, patch) {
    // A manual adjustment to a recommendation should keep the other displayed hours.
    const rows =
      plan && patch.planned != null && patch.essential == null
        ? selected.map((row, index) => ({
            ...row,
            planned: plan.appliances[index].recommended_hours,
          }))
        : selected;
    update(rows.map((a) => (a.rowId === rowId ? { ...a, ...patch } : a)));
  }
  function editor(item) {
    return (
      <ApplianceEditor
        appliances={appliances}
        item={item}
        onSave={save}
        cancel={() => setEditing(null)}
      />
    );
  }
  async function generatePlan() {
    setLoading(true);
    setMessage("");
    try {
      const output = await postAPI("/plan/optimize", {
        target_units,
        consumed_units,
        days_passed,
        billing_days,
        strategy,
        selected_appliances: selected.map(requestRow),
      });
      setPlan(output);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  const estimate = preview(selected, result);
  const before = plan?.planning_projected_units ?? estimate?.before;
  const savings = plan?.total_remaining_savings ?? estimate?.savings;
  const after = plan?.revised_final_units ?? estimate?.after;
  const outcome = planStatus(result, estimate, plan);
  const met = outcome === "safe";
  const original = budgetStatus(result).tone;
  const canOptimize = result.show_plan_maker;
  return (
    <>
      <div className="planner" data-budget={original}>
        <section className="card" data-budget={estimate ? outcome : original}>
          <div className="row">
            <h3>Appliance usage plan</h3>
            <p>Set daily usage hours for each appliance.</p>
          </div>
          <fieldset disabled={loading}>
            {!appliances ? (
              <p role="status">Loading appliance specifications…</p>
            ) : !appliances.length ? (
              <p role="alert">
                Unable to load appliances.{" "}
                <button
                  onClick={() => {
                    setAppliances(null);
                    setAttempt(attempt + 1);
                  }}
                >
                  Retry
                </button>
              </p>
            ) : !selected.length && editing === null ? (
              <div className="empty-plan">
                <h4>No appliances added</h4>
                <p>Add the devices you use to estimate daily consumption and plan savings.</p>
              </div>
            ) : null}
            {selected.length > 0 && (
              <div className="appliances headings">
                <span>Appliance</span>
                <span>Watts each</span>
                <span>Quantity</span>
                <span>
                  Current
                  <br />
                  daily hours
                </span>
                <span>
                  {plan ? "Suggested" : "Planned"}
                  <br />
                  daily hours
                </span>
                <span>
                  Essential
                  <br />
                  lock
                </span>
                <span />
              </div>
            )}
            {selected.map((a, i) => {
              const id = a.rowId;
              if (editing === id) return <div key={id}>{editor(a)}</div>;
              const recommended = plan?.appliances[i]?.recommended_hours;
              const planned = recommended ?? a.planned;
              const setHours = (value) =>
                change(id, { planned: Math.max(a.min_hours, Math.min(a.hours, Number(value))) });
              const qty = Number(a.quantity);
              return (
                <fieldset className="appliances" key={id} disabled={editing !== null}>
                  <button
                    className="text-button"
                    onClick={() => setEditing(id)}
                    title="Edit appliance"
                  >
                    <ApplianceIcon item={a} />
                    <span>
                      {a.appliance_name}
                      <small>{a.essential ? "Locked · Edit" : "Edit"}</small>
                    </span>
                  </button>
                  <span>
                    {a.power_watts} W<small>{a.custom_watts ? "Custom" : "Each"}</small>
                  </span>
                  <div className="quantity">
                    <small>Quantity</small>
                    <div>
                      <button
                        className="text-button"
                        aria-label={"Decrease quantity of " + a.appliance_name}
                        disabled={qty <= 1}
                        onClick={() => change(id, { quantity: qty - 1 })}
                      >
                        <Minus size={15} />
                      </button>
                      <input
                        aria-label={a.appliance_name + " quantity"}
                        type="number"
                        min="1"
                        max={Number.MAX_SAFE_INTEGER}
                        step="1"
                        required
                        value={a.quantity}
                        aria-invalid={!validQuantity(a.quantity)}
                        onChange={(e) => change(id, { quantity: e.target.value })}
                      />
                      <button
                        className="text-button"
                        aria-label={"Increase quantity of " + a.appliance_name}
                        disabled={qty >= Number.MAX_SAFE_INTEGER}
                        onClick={() => change(id, { quantity: qty + 1 })}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>
                  <span>
                    <small className="mobile-only">Current</small>
                    {a.hours} h
                    {a.min_hours > 0 && !a.essential && <small>Min {a.min_hours} h</small>}
                  </span>
                  <fieldset disabled={a.essential} className="hours">
                    <small className="mobile-only">{plan ? "Suggested" : "Planned"} hours</small>
                    <div>
                      <button
                        className="text-button"
                        aria-label={"Decrease " + a.appliance_name}
                        onClick={() => setHours(planned - 1)}
                      >
                        <Minus />
                      </button>
                      <input
                        type="number"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.currentTarget.blur();
                        }}
                        aria-label={a.appliance_name + " planned hours"}
                        min={a.min_hours}
                        max={a.hours}
                        step="any"
                        key={planned}
                        defaultValue={fmt(planned)}
                        onBlur={(e) => {
                          const n = Math.max(
                            a.min_hours,
                            Math.min(a.hours, Number(e.target.value)),
                          );
                          e.target.value = fmt(n);
                          if (n !== fmt(planned)) setHours(n);
                        }}
                      />
                      <button
                        className="text-button"
                        aria-label={"Increase " + a.appliance_name}
                        onClick={() => setHours(planned + 1)}
                      >
                        <Plus />
                      </button>
                    </div>
                    <input
                      type="range"
                      style={{
                        "--position":
                          (a.hours === a.min_hours
                            ? 100
                            : (100 * (planned - a.min_hours)) / (a.hours - a.min_hours)) + "%",
                      }}
                      aria-label={a.appliance_name + " hours slider"}
                      min={a.min_hours}
                      max={a.hours}
                      step="any"
                      value={planned}
                      onChange={(e) => setHours(Number(e.target.valueAsNumber.toFixed(2)))}
                    />
                  </fieldset>
                  <label>
                    <input
                      type="checkbox"
                      aria-label={"Lock " + a.appliance_name}
                      checked={a.essential}
                      onChange={() => change(id, { essential: !a.essential, planned: a.hours })}
                    />{" "}
                    <span>Essential</span>
                  </label>
                  <button
                    className="text-button trash"
                    aria-label={"Remove " + a.appliance_name}
                    onClick={() => update(selected.filter((row) => row.rowId !== id))}
                  >
                    <Trash2 />
                  </button>
                </fieldset>
              );
            })}
            {editing === "new" && editor(null)}
            {editing === null && appliances?.length > 0 && (
              <div className="row add">
                <button className="quiet" onClick={() => setEditing("new")}>
                  <Plus size={17} />
                  Add appliance
                </button>
                {selected.length > 0 && <small>Power is per device. Select a name to edit.</small>}
              </div>
            )}
            {selected.length > 0 && !estimate && (
              <p role="alert" className="error">
                Enter a positive whole quantity and check the power range.
              </p>
            )}
          </fieldset>
        </section>
        <section className="card savings">
          <h3>Plan &amp; savings</h3>
          {!canOptimize && (
            <p>
              Within target. Adjust planned hours for a manual preview. Optimization is available
              when your forecast exceeds the target.
            </p>
          )}
          {canOptimize && estimate && !plan && (
            <small>Manual preview · Generate a plan for recommendations.</small>
          )}
          {estimate ? (
            <div data-budget={outcome}>
              <div className="bars">
                {[
                  ["Before (forecast)", before],
                  ["After (revised)", after],
                ].map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <i style={{ width: (100 * value) / (before || 1) + "%" }} />
                    {fmt(value)} kWh
                  </div>
                ))}
              </div>
              <div className="totals">
                <div>
                  Revised forecast<strong>{fmt(after)} kWh</strong>
                </div>
                <div>
                  Estimated savings<strong>{fmt(savings)} kWh</strong>
                </div>
              </div>
              <div className="row outcome" role="status">
                {met ? <CircleCheck /> : <TriangleAlert />}
                {met ? "Within target" : "Above target"}
                <small>Target: {target_units} kWh</small>
              </div>
              {before > projected_units + 1e-6 && (
                <p>
                  Appliance use exceeds your past average. The plan starts at {fmt(before)} kWh.
                </p>
              )}
            </div>
          ) : (
            <p className="no-estimate">
              Add an appliance with a valid quantity to see your savings estimate.
            </p>
          )}
          <fieldset disabled={!canOptimize || loading || editing !== null}>
            <legend>Strategy</legend>
            {[
              [
                "balanced",
                "Balanced (recommended)",
                "Spread reductions across flexible appliances.",
              ],
              [
                "minimum_hours",
                "Minimum-hours",
                "Minimize hours cut by reducing high-power use first.",
              ],
            ].map(([value, label, help]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="strategy"
                  checked={strategy === value}
                  onChange={() => {
                    setStrategy(value);
                    setPlan(null);
                  }}
                />
                <span>
                  {label}
                  <small>{help}</small>
                </span>
              </label>
            ))}
          </fieldset>
          <button
            disabled={!canOptimize || loading || !estimate || editing !== null}
            onClick={generatePlan}
          >
            {!canOptimize ? "No reduction required" : loading ? "Generating…" : "Generate plan"}
          </button>
          {message && (
            <p className="error" role="alert">
              {message}
            </p>
          )}
        </section>
      </div>
      {estimate && (
        <section className="card mix">
          <p>
            Appliance mix · {fmt(estimate.total)} kWh/day.{" "}
            {plan
              ? "Optimizer recommendations below."
              : !canOptimize
                ? "Manual preview for the remaining billing days."
                : "Manual preview. Generate a plan to replace planned hours with recommendations using current hours, minimums and locks."}
          </p>
          {selected.map((a) => {
            const units = dailyUnits(a);
            return (
              <div className="appliance-row" key={a.rowId}>
                <div>
                  {a.appliance_name} × {a.quantity}
                  <div className="mini-bar">
                    <div
                      style={{ width: (estimate.total ? (100 * units) / estimate.total : 0) + "%" }}
                    />
                  </div>
                </div>
                <span>{fmt(units)} kWh/day</span>
              </div>
            );
          })}
        </section>
      )}
      {active && plan && (
        <section className="card" data-budget={outcome}>
          <PlanReport plan={plan} />
        </section>
      )}
    </>
  );
}

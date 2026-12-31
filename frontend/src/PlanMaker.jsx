import { useEffect, useState, useRef } from "react";
import PlanReport from "./PlanReport";

import {
  AirVent,
  Refrigerator,
  Fan,
  Tv,
  Plug,
  Minus,
  Plus,
  X,
  CircleCheck,
  TriangleAlert,
} from "lucide-react";
import { postAPI } from "./api";
const fmt = (n) => Number(n.toFixed(2));
const icons = { APP004: AirVent, APP067: Refrigerator, APP014: Fan, APP098: Tv };
function sample(catalog) {
  return [
    ["APP004", "AC 1.5 ton", 4, 1],
    ["APP067", "Refrigerator", 24, 24],
    ["APP014", "Ceiling fan", 10, 5],
    ["APP098", "TV", 2, 1],
  ].flatMap(([id, name, hours, planned]) => {
    const item = catalog.find((a) => a.appliance_id === id);
    return item
      ? [
          {
            ...item,
            appliance_name: name,
            hours,
            planned,
            essential: id === "APP067",
            quantity: 1,
            min_hours: 0,
            custom_watts: null,
          },
        ]
      : [];
  });
}
export default function Planner({ result, active, demo, openPage }) {
  return (
    <>
      <section className="page-intro">
        <h2>Make a savings plan</h2>
        <p>Keep essentials running. Reduce flexible usage.</p>
      </section>
      {result?.show_plan_maker ? (
        <PlanMaker result={result} active={active} demo={demo} />
      ) : (
        <section className="card">
          <h3>{result?.signal === "Green" ? "Within target" : "Check your billing details"}</h3>
          <p>
            {result?.message} The optimizer is available during an active cycle with a forecast
            above target.
          </p>
          <button onClick={() => openPage("Dashboard")}>Return to Dashboard</button>
        </section>
      )}
    </>
  );
}
function PlanMaker({ result, active, demo }) {
  const dialog = useRef(null);
  const [editing, setEditing] = useState(null);
  const {
    target_units,
    consumed_units,
    billing_days,
    days_passed,
    remaining_days,
    projected_units,
  } = result;

  const [appliances, setAppliances] = useState([]);
  const [category, setCategory] = useState("");
  const [id, setId] = useState("");
  const [hours, setHours] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [watts, setWatts] = useState("");
  const [minimum, setMinimum] = useState("0");
  const [essential, setEssential] = useState(false);
  const [selected, setSelected] = useState([]);
  const [plan, setPlan] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState("balanced");

  useEffect(() => {
    fetch("/api/appliances")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load appliances.");
        }
        return response.json();
      })
      .then((data) => {
        setAppliances(data.appliances);
        if (demo) setSelected(sample(data.appliances));
      })
      .catch((error) => setMessage(error.message));
  }, [demo]);

  const categories = [...new Set(appliances.map((item) => item.category))].sort();

  const filtered = appliances.filter((item) => item.category === category);

  function addAppliance(event) {
    event.preventDefault();
    setMessage("");
    setPlan(null);

    if (!essential && Number(minimum) > Number(hours)) {
      setMessage("Minimum hours cannot exceed usage hours.");
      return;
    }

    const appliance = appliances.find((item) => item.appliance_id === id);

    if (!appliance) {
      setMessage("Please select an appliance.");
      return;
    }

    const item = {
      appliance_id: id,
      appliance_name: appliance.appliance_name,
      hours: Number(hours),
      quantity: Number(quantity),
      custom_watts: watts === "" ? null : Number(watts),
      essential: essential,
      min_hours: Math.min(Number(hours), Number(minimum)),
      power_watts: watts === "" ? appliance.power_watts : Number(watts),
    };

    const wattsTotal = item.quantity * item.power_watts;
    if (
      !Number.isSafeInteger(item.quantity) ||
      !Number.isFinite(wattsTotal * item.hours * remaining_days)
    ) {
      setMessage("Check the quantity and power. The estimate is too large.");
      return;
    }
    item.planned = item.hours;
    setSelected(
      editing == null ? [...selected, item] : selected.map((a, i) => (i === editing ? item : a)),
    );
    dialog.current.close();
    setHours("");
    setWatts("");
    setMinimum("0");
    setQuantity("1");
    setEssential(false);
  }

  function removeAppliance(index) {
    setSelected(selected.filter((_, i) => i !== index));
    setPlan(null);
    setMessage("");
  }

  function edit(index = null) {
    const item = selected[index];
    setEditing(index);
    setMessage("");
    setId(item?.appliance_id ?? "");
    setCategory(appliances.find((a) => a.appliance_id === item?.appliance_id)?.category ?? "");
    setMinimum(item?.min_hours ?? 0);
    setEssential(item?.essential ?? false);
    setQuantity(item?.quantity ?? 1);
    setHours(item?.hours ?? "");
    setWatts(item?.custom_watts ?? "");
    dialog.current.showModal();
  }
  function change(index, patch) {
    setSelected(selected.map((a, i) => (i === index ? { ...a, ...patch } : a)));
    setMessage("");
    setPlan(null);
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
        selected_appliances: selected.map(
          ({ appliance_id, hours, quantity, custom_watts, essential, min_hours }) => ({
            appliance_id,
            hours,
            quantity,
            custom_watts,
            essential,
            min_hours: essential ? hours : min_hours,
          }),
        ),
      });
      setPlan(output);
      if (output.plan_required)
        setSelected(
          selected.map((a, i) => ({ ...a, planned: output.appliances[i].recommended_hours })),
        );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }
  // Mirror prepare_plan for manual slider previews. Generated results come directly from the API.
  const daily = (key) =>
    selected.reduce((sum, a) => sum + (a[key] * a.quantity * a.power_watts) / 1000, 0);
  const total = daily("hours");
  const before =
    plan?.planning_projected_units ??
    Math.max(projected_units, consumed_units + total * remaining_days);
  const savings = plan?.total_remaining_savings ?? (total - daily("planned")) * remaining_days;
  const after = plan?.revised_final_units ?? before - savings;
  const met = plan?.target_met ?? (result.target_achievable && after <= target_units + 1e-6);
  return (
    <>
      <section className="card strip">
        {[
          ["Forecast", projected_units],
          ["Target", target_units],
          ["Required savings", result.projected_excess],
        ].map(([name, value]) => (
          <div key={name}>
            {name}
            <strong>{fmt(value)} kWh</strong>
          </div>
        ))}
      </section>
      <div className="planner">
        <section className="card">
          <div className="row">
            <h3>Appliance usage plan</h3>
            <p>Set daily usage hours for each appliance.</p>
          </div>
          <fieldset disabled={loading}>
            <div className="appliances headings">
              <span>Appliance</span>
              <span>
                Estimated
                <br />
                power
              </span>
              <span>
                Current
                <br />
                daily hours
              </span>
              <span>
                Planned
                <br />
                daily hours
              </span>
              <span>
                Essential
                <br />
                lock
              </span>
            </div>
            {selected.map((a, i) => {
              const Icon = icons[a.appliance_id] ?? Plug;
              const setHours = (value) =>
                change(i, { planned: Math.max(a.min_hours, Math.min(a.hours, Number(value))) });
              return (
                <div className="appliances" key={i}>
                  <button
                    className="text-button"
                    onClick={() => edit(i)}
                    title="Edit or remove appliance"
                  >
                    <Icon />
                    {a.appliance_name}
                    {a.quantity > 1 && " × " + a.quantity}
                  </button>
                  <span>{a.power_watts} W</span>
                  <span>
                    {a.hours} h
                    {a.min_hours > 0 && !a.essential && <small>Min {a.min_hours} h</small>}
                  </span>
                  <fieldset disabled={a.essential} className="hours">
                    <div>
                      <button
                        className="text-button"
                        aria-label={"Decrease " + a.appliance_name}
                        onClick={() => setHours(a.planned - 1)}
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
                        key={a.planned}
                        defaultValue={fmt(a.planned)}
                        onBlur={(e) => {
                          const n = Math.max(
                            a.min_hours,
                            Math.min(a.hours, Number(e.target.value)),
                          );
                          e.target.value = fmt(n);
                          if (n !== fmt(a.planned)) setHours(n);
                        }}
                      />
                      <button
                        className="text-button"
                        aria-label={"Increase " + a.appliance_name}
                        onClick={() => setHours(a.planned + 1)}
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
                            : (100 * (a.planned - a.min_hours)) / (a.hours - a.min_hours)) + "%",
                      }}
                      aria-label={a.appliance_name + " hours slider"}
                      min={a.min_hours}
                      max={a.hours}
                      step="any"
                      value={a.planned}
                      onChange={(e) => setHours(Number(e.target.value.toFixed(2)))}
                    />
                  </fieldset>
                  <label>
                    <input
                      type="checkbox"
                      aria-label={"Lock " + a.appliance_name}
                      checked={a.essential}
                      onChange={() => change(i, { essential: !a.essential, planned: a.hours })}
                    />{" "}
                    <span>Essential</span>
                  </label>
                </div>
              );
            })}
            <div className="row add">
              <button className="quiet" disabled={!appliances.length} onClick={() => edit()}>
                <Plus size={17} />
                Add appliance
              </button>
              <small>Select a name to edit hours, wattage or quantity.</small>
            </div>
          </fieldset>
        </section>
        <section className="card savings">
          <h3>Plan &amp; savings</h3>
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
            <p>Appliance use exceeds your past average. The plan starts at {fmt(before)} kWh.</p>
          )}
          <fieldset disabled={loading}>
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
          <button disabled={loading || !selected.length} onClick={generatePlan}>
            {loading ? "Generating…" : "Generate plan"}
          </button>
          {message && (
            <p className="error" role="alert">
              {message}
            </p>
          )}
        </section>
      </div>
      <section className="card mix">
        <p>
          Appliance mix · {fmt(total)} kWh/day.{" "}
          {plan
            ? "Optimizer recommendations below."
            : "Manual preview. Generate a plan to replace planned hours with recommendations using current hours, minimums and locks."}
        </p>
        {selected.map((a, i) => {
          const units = (a.power_watts * a.quantity * a.hours) / 1000;
          return (
            <div className="appliance-row" key={i}>
              <div>
                {a.appliance_name} × {a.quantity}
                <div className="mini-bar">
                  <div style={{ width: (total ? (100 * units) / total : 0) + "%" }} />
                </div>
              </div>
              <span>{fmt(units)} kWh/day</span>
            </div>
          );
        })}
      </section>
      {active && plan && (
        <section className="card">
          <PlanReport plan={plan} />
        </section>
      )}
      <dialog ref={dialog} aria-label="Appliance settings">
        <div className="row">
          <h3>Appliance settings</h3>
          <button className="quiet" aria-label="Close" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </div>
        <form onSubmit={addAppliance}>
          <div className="form-grid">
            <label>
              Category
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setId("");
                }}
                required
              >
                <option value="">Select category</option>
                {categories.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>

            <label>
              Appliance
              <select value={id} onChange={(e) => setId(e.target.value)} required>
                <option value="">Select appliance</option>
                {filtered.map((item) => (
                  <option key={item.appliance_id} value={item.appliance_id}>
                    {item.appliance_name} · {item.specification} · {item.technology} (
                    {item.power_watts} W)
                  </option>
                ))}
              </select>
            </label>

            <label>
              Daily Usage Hours
              <input
                type="number"
                min="0"
                max="24"
                step="any"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                required
              />
            </label>

            <label>
              Quantity
              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </label>

            <label>
              Custom power (W, optional)
              <input
                type="number"
                min="0.01"
                step="any"
                value={watts}
                onChange={(e) => setWatts(e.target.value)}
              />
            </label>

            <label>
              Minimum Usage Hours
              <input
                type="number"
                min="0"
                max="24"
                step="any"
                value={minimum}
                onChange={(e) => setMinimum(e.target.value)}
                disabled={essential}
                required
              />
            </label>
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={essential}
              onChange={(e) => setEssential(e.target.checked)}
            />
            Essential appliance
          </label>

          <button type="submit" disabled={loading}>
            {editing == null ? "Add appliance" : "Save changes"}
          </button>
          {editing != null && (
            <button
              className="quiet"
              type="button"
              onClick={() => {
                removeAppliance(editing);
                dialog.current.close();
              }}
            >
              Remove
            </button>
          )}
          {message && (
            <p role="alert" className="error">
              {message}
            </p>
          )}
        </form>
      </dialog>
    </>
  );
}

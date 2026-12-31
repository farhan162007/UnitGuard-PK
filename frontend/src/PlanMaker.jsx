import { useEffect, useState } from "react";
import PlanReport from "./PlanReport";

function PlanMaker({ budget, active }) {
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
      .then((data) => setAppliances(data.appliances))
      .catch((error) => setMessage(error.message));
  }, []);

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
      min_hours: essential ? Number(hours) : Number(minimum),
      power_watts: watts === "" ? appliance.power_watts : Number(watts),
    };

    setSelected([...selected, item]);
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

  async function generatePlan() {
    setLoading(true);
    setMessage("");
    setPlan(null);

    try {
      const response = await fetch("/api/plan/optimize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...budget,
          selected_appliances: selected,
          strategy: strategy,
        }),
      });

      const output = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof output.detail === "string" ? output.detail : "Unable to generate plan.",
        );
      }

      setPlan(output);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  const units = selected.map((item) => (item.power_watts * item.hours * item.quantity) / 1000);
  const total = units.reduce((sum, value) => sum + value, 0);
  return (
    <section className="card">
      <span className="eyebrow">Savings planner</span>
      <h3>Build a daily usage plan</h3>
      <p>
        Choose appliances one at a time. Essential appliances keep all their hours. For others, set
        the least time you need each day.
      </p>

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
          Add Appliance
        </button>
      </form>

      {selected.length > 0 && <h4>Appliance mix · {total.toFixed(2)} kWh/day</h4>}
      {selected.map((item, index) => (
        <div className="appliance-row" key={index}>
          <div>
            <strong>{item.appliance_name}</strong>
            <div className="mini-bar">
              <div style={{ width: (total ? (100 * units[index]) / total : 0) + "%" }} />
            </div>
            <p>
              {item.hours} hours | Quantity: {item.quantity}
              {" | "}
              {item.essential ? "Essential" : `Flexible · minimum ${item.min_hours} h`} ·{" "}
              {item.power_watts} W
            </p>
            <p>{units[index].toFixed(2)} kWh/day</p>
          </div>

          <button
            type="button"
            className="remove-button"
            disabled={loading}
            onClick={() => removeAppliance(index)}
          >
            Remove
          </button>
        </div>
      ))}

      <div className="form-grid">
        <label>
          Optimization Strategy
          <select
            value={strategy}
            disabled={loading}
            onChange={(e) => {
              setStrategy(e.target.value);
              setPlan(null);
              setMessage("");
            }}
          >
            <option value="balanced">Balanced Reduction (Recommended)</option>

            <option value="minimum_hours">Minimum Hours Reduction</option>
          </select>
        </label>
      </div>

      <p className="description">
        {strategy === "balanced"
          ? "Distributes reductions proportionally across flexible appliances."
          : "Prioritizes higher-power appliances to minimize total reduction hours."}
      </p>

      <button type="button" disabled={selected.length === 0 || loading} onClick={generatePlan}>
        {loading ? "Generating..." : "Generate Plan"}
      </button>

      {message && (
        <p className="error" role="alert">
          {message}
        </p>
      )}

      {active && plan && <PlanReport plan={plan} />}
    </section>
  );
}

export default PlanMaker;

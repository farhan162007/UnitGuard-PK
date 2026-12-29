
import { useState } from "react";
import "./App.css";

function App() {
  const [target, setTarget] = useState("");
  const [consumed, setConsumed] = useState("");
  const [days, setDays] = useState("");
  const [cycle, setCycle] = useState("30");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function assessBudget(event) {
    event.preventDefault();
    setMessage("");
    setResult(null);

    const data = {
      target_units: Number(target),
      consumed_units: Number(consumed),
      days_passed: Number(days),
      billing_days: Number(cycle)
    };

    if (data.days_passed > data.billing_days) {
      setMessage("Days passed cannot exceed the billing cycle.");
      return;
    }

    if (data.days_passed === 0 && data.consumed_units > 0) {
      setMessage("Consumed units must be zero on day zero.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/budget/assess", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });

      const output = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof output.detail === "string"
            ? output.detail
            : "Invalid budget details."
        );
      }

      setResult(output);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function formatUnits(value) {
    return value == null ? "—" : value.toFixed(2);
  }

  return (
    <>
      <header>
        <h1>⚡ UnitGuard PK</h1>
        <p>Intelligent Electricity Management</p>
      </header>

      <main>
        <h2>Electricity Dashboard</h2>

        <p className="description">
          Monitor your electricity consumption and stay
          within your monthly target.
        </p>

        <section className="card">
          <h3>Budget Assessment</h3>

          <form onSubmit={assessBudget}>
            <div className="form-grid">
              <label>
                Target Units (kWh)
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={target}
                  onChange={e => setTarget(e.target.value)}
                  required
                />
              </label>

              <label>
                Consumed Units (kWh)
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={consumed}
                  onChange={e => setConsumed(e.target.value)}
                  required
                />
              </label>

              <label>
                Days Passed
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={days}
                  onChange={e => setDays(e.target.value)}
                  required
                />
              </label>

              <label>
                Billing Cycle (Days)
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={cycle}
                  onChange={e => setCycle(e.target.value)}
                  required
                />
              </label>
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Assessing..." : "Assess Budget"}
            </button>

            {message && <p className="error">{message}</p>}
          </form>
        </section>

        <section className="card">
          <h3>Consumption Forecast</h3>

          {result ? (
            <>
              <p className={`signal ${result.signal.toLowerCase()}`}>
                {result.signal}
              </p>

              <div className="form-grid">
                <div className="metric">
                  Projected Consumption
                  <strong>
                    {formatUnits(result.projected_units)} kWh
                  </strong>
                </div>

                <div className="metric">
                  Target Units
                  <strong>
                    {formatUnits(result.target_units)} kWh
                  </strong>
                </div>

                <div className="metric">
                  Remaining Units
                  <strong>
                    {formatUnits(result.remaining_units)} kWh
                  </strong>
                </div>

                <div className="metric">
                  Allowed Daily Units
                  <strong>
                    {formatUnits(result.allowed_daily_units)} kWh
                  </strong>
                </div>
              </div>

              <p>{result.message}</p>
            </>
          ) : (
            <p>Your predicted consumption will appear here.</p>
          )}
        </section>

        {result?.show_plan_maker && (
          <section className="card">
            <h3>Smart Usage Plan</h3>
            <p>
              An optimized appliance usage plan is recommended.
            </p>
          </section>
        )}
      </main>

      <footer>
        UnitGuard PK | Electricity Management System
      </footer>
    </>
  );
}

export default App;

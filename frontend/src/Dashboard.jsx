import { lazy, Suspense, useState } from "react";
import { CalendarDays, Gauge, ArrowRight, Lightbulb } from "lucide-react";
import { postAPI } from "./api";
const PlanMaker = lazy(() => import("./PlanMaker"));
const ForecastChart = lazy(() => import("./ForecastChart"));

function format(value) {
  return value == null ? "—" : value.toFixed(2);
}

function Dashboard({ active }) {
  const [target, setTarget] = useState("");
  const [consumed, setConsumed] = useState("");
  const [days, setDays] = useState("");
  const [cycle, setCycle] = useState("30");
  const [result, setResult] = useState(null);
  const [budget, setBudget] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [message, setMessage] = useState("");
  const [forecastMessage, setForecastMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function assessBudget(event) {
    event.preventDefault();

    setMessage("");
    setForecastMessage("");
    setResult(null);
    setBudget(null);
    setForecast(null);

    const data = {
      target_units: Number(target),
      consumed_units: Number(consumed),
      days_passed: Number(days),
      billing_days: Number(cycle),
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
      const output = await postAPI("/budget/assess", data);

      setResult(output);
      setBudget(data);

      try {
        const prediction = await postAPI("/predict/billing", data);
        setForecast(prediction);
      } catch {
        setForecastMessage("ML forecast unavailable. Budget assessment remains valid.");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function createChartData() {
    if (!result || !budget || result.projected_units == null) {
      return [];
    }

    const elapsed = budget.days_passed;
    const total = budget.billing_days;
    const used = budget.consumed_units;
    const average = used / elapsed;
    const ml = forecast?.ml_prediction;

    const points = [
      { day: 0, baseline: 0, ml: null },
      { day: elapsed, baseline: used, ml: ml == null ? null : used },
    ];

    if (elapsed < total) {
      points.push({
        day: total,
        baseline: average * total,
        ml: ml ?? null,
      });
    }

    return points;
  }

  const ratio = target > 0 && consumed !== "" && consumed >= 0 ? consumed / target : null;
  const status = result?.signal;

  function clearAssessment() {
    setResult(null);
    setMessage("");
    setForecast(null);
  }

  return (
    <>
      <section className="landscape">
        <span className="eyebrow">Household dashboard</span>
        <h2>Electricity budget</h2>
        <p>Check your usage and plan the rest of your billing cycle.</p>
      </section>

      <div className="dashboard-grid">
        <section className="card inputs">
          <div className="row">
            <h3>
              <CalendarDays /> Billing details
            </h3>
            <button
              className="quiet"
              disabled={loading}
              onClick={() => {
                clearAssessment();
                setTarget("200");
                setConsumed("150");
                setDays("20");
                setCycle("30");
              }}
            >
              Use example
            </button>
          </div>
          <p className="description">One electricity unit is one kilowatt-hour (kWh).</p>
          <form onSubmit={assessBudget} onChange={clearAssessment}>
            <fieldset disabled={loading}>
              <div className="form-grid">
                <label>
                  Cycle target (kWh)
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    placeholder="e.g. 200"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Used so far (kWh)
                  <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="e.g. 150"
                    value={consumed}
                    onChange={(e) => setConsumed(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Full days passed
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="e.g. 20"
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Cycle length (days)
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={cycle}
                    onChange={(e) => setCycle(e.target.value)}
                    required
                  />
                </label>
              </div>

              <button className="primary-action" disabled={loading}>
                {loading ? "Assessing..." : "Check my budget"}
                <ArrowRight size={18} />
              </button>
            </fieldset>

            {message && (
              <p className="error" role="alert">
                {message}
              </p>
            )}
          </form>
        </section>

        <section className="meter" aria-live="polite">
          <div className="row">
            <h3>
              <Gauge /> Budget overview
            </h3>
            <small>{result ? result.remaining_days + " days left" : "Current cycle"}</small>
          </div>
          <div className="dial">
            <svg viewBox="0 0 260 135" aria-hidden="true">
              {Array.from({ length: 52 }, (_, i) => (
                <path
                  key={i}
                  d="M14 130h17"
                  strokeWidth="5"
                  stroke={
                    i < Math.min(1, ratio) * 52 ? (ratio > 1 ? "#ffa385" : "#ffc453") : "#477077"
                  }
                  transform={`rotate(${((i + 0.5) * 180) / 52} 130 130)`}
                />
              ))}
            </svg>
            <div>
              <strong>{ratio == null ? "—" : (ratio * 100).toFixed(1) + "%"}</strong>of target used
            </div>
          </div>
          {result ? (
            <>
              <p className={`signal ${status.toLowerCase()}`}>
                {status} · {result.message}
              </p>
              <div className="form-grid">
                <div>
                  {result.remaining_units < 0 ? "Already over" : "Remaining budget"}
                  <strong>{format(Math.abs(result.remaining_units))} kWh</strong>
                </div>
                <div>
                  Daily allowance<strong>{format(result.allowed_daily_units)} kWh</strong>
                </div>
              </div>
              {result.show_plan_maker && (
                <a href="#planner">
                  Plan a cut of {format(result.required_daily_reduction)} kWh/day →
                </a>
              )}
            </>
          ) : (
            <div className="meter-note">
              <strong>{loading ? "Calculating…" : "Awaiting assessment"}</strong>
              <p>Check your budget to see your daily allowance and projected usage.</p>
            </div>
          )}
        </section>
      </div>

      {!result && (
        <details className="help">
          <summary>
            <Lightbulb size={19} /> How do I find my usage?
          </summary>
          <p>
            Subtract the opening meter reading on your bill from today’s reading. Use the same meter
            register for both. Count full days since the opening reading. On day zero enter 0 kWh.
          </p>
          <p>
            Choose the number of units you want to stay under for the full cycle. If you’re
            projected to go over, you can build an appliance plan.
          </p>
        </details>
      )}

      <Suspense fallback={<p role="status">Loading forecast…</p>}>
        {result && result.days_passed > 0 && (
          <section className="card">
            <span className="eyebrow">PREDICTIVE ANALYTICS</span>
            <h3>{result.remaining_days ? "Cycle forecast" : "Cycle complete"}</h3>

            {result.remaining_days === 0 ? (
              <p>Actual use · {format(result.consumed_units)} kWh. No days left to forecast.</p>
            ) : (
              <>
                <div className="form-grid">
                  <div className="metric">
                    Daily-average baseline
                    <strong>{format(result.projected_units)} kWh</strong>
                  </div>

                  <div className="metric">
                    Additional ML forecast
                    <strong>
                      {loading
                        ? "Calculating…"
                        : forecast?.ml_prediction == null
                          ? "Unavailable"
                          : `${format(forecast.ml_prediction)} kWh`}
                    </strong>
                  </div>
                </div>

                {forecastMessage && <p className="description">{forecastMessage}</p>}

                {active && result.remaining_days > 0 && (
                  <ForecastChart budget={budget} points={createChartData()} />
                )}

                <p className="description">
                  Your daily average × cycle length gives the baseline. ML supports 28, 30 and 31
                  days. The chart shows an estimated consumption trajectory, not measured daily
                  readings. The mathematical baseline remains the primary budget assessment method.
                </p>
              </>
            )}
          </section>
        )}

        {result?.show_plan_maker && (
          <div id="planner">
            <PlanMaker budget={budget} active={active} />
          </div>
        )}
      </Suspense>
    </>
  );
}

export default Dashboard;

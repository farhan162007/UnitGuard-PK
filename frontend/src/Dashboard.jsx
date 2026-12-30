
import { useState } from "react";
import {
  Zap, Target, TrendingUp, CalendarDays,
  ShieldCheck, ArrowRight, Activity
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, Legend,
  ReferenceLine
} from "recharts";
import PlanMaker from "./PlanMaker";
import { postAPI } from "./api";

function format(value) {
  return value == null ? "—" : value.toFixed(2);
}

function Dashboard() {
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
      const output = await postAPI("/budget/assess", data);

      setResult(output);
      setBudget(data);

      try {
        const prediction = await postAPI("/predict/billing", data);
        setForecast(prediction);
      } catch {
        setForecastMessage(
          "ML forecast unavailable. Budget assessment remains valid."
        );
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
      { day: elapsed, baseline: used, ml: ml == null ? null : used }
    ];

    if (elapsed < total) {
      points.push({
        day: total,
        baseline: average * total,
        ml: ml ?? null
      });
    }

    return points;
  }

  const metrics = [
    { label: "Monthly target", value: budget?.target_units, icon: Target },
    { label: "Consumed units", value: budget?.consumed_units, icon: Zap },
    { label: "Projected usage", value: result?.projected_units, icon: TrendingUp },
    { label: "Daily allowance", value: result?.allowed_daily_units, icon: CalendarDays }
  ];

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">
            INTELLIGENT ELECTRICITY MANAGEMENT
          </span>

          <h2>Take control of your electricity.</h2>

          <p>
            Understand your consumption, predict your usage
            and build a personalized electricity-saving plan.
          </p>

          <div className="hero-note">
            <ShieldCheck size={19} />
            Essential appliance protection
          </div>
        </div>

        <div className="hero-art">
          <Activity size={120} strokeWidth={1.2} />
        </div>
      </section>

      <div className="metric-grid">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon">
              <Icon size={21} />
            </div>
            <span>{label}</span>
            <strong>{format(value)} <small>kWh</small></strong>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <span className="eyebrow">STEP 01</span>
          <h3>Budget Assessment</h3>

          <p className="description">
            Enter your current billing-cycle information.
          </p>

          <form onSubmit={assessBudget}>
            <div className="form-grid">
              <label>
                Target units (kWh)
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  placeholder="200"
                  value={target}
                  onChange={e => setTarget(e.target.value)}
                  required
                />
              </label>

              <label>
                Consumed units (kWh)
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="150"
                  value={consumed}
                  onChange={e => setConsumed(e.target.value)}
                  required
                />
              </label>

              <label>
                Days passed
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="20"
                  value={days}
                  onChange={e => setDays(e.target.value)}
                  required
                />
              </label>

              <label>
                Billing cycle (days)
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

            <button className="primary-action" disabled={loading}>
              {loading ? "Assessing..." : "Assess Budget"}
              <ArrowRight size={18} />
            </button>

            {message && <p className="error" role="alert">{message}</p>}
          </form>
        </section>

        <section className="card">
          <span className="eyebrow">STEP 02</span>
          <h3>Consumption Assessment</h3>

          {result ? (
            <>
              <p className={`signal ${result.signal.toLowerCase()}`}>
                {result.signal === "Green"
                  ? "On track"
                  : result.signal === "Red"
                    ? "Over target"
                    : "Insufficient consumption history"}
              </p>

              <div className="form-grid">
                <div className="metric">
                  Remaining units
                  <strong>{format(result.remaining_units)} kWh</strong>
                </div>

                <div className="metric">
                  Daily reduction required
                  <strong>
                    {format(result.required_daily_reduction)} kWh
                  </strong>
                </div>
              </div>

              <p>{result.message}</p>
            </>
          ) : (
            <div className="empty-state">
              <Activity size={42} />
              <p>Your assessment will appear here.</p>
            </div>
          )}
        </section>
      </div>

      {result && (
        <section className="card">
          <span className="eyebrow">PREDICTIVE ANALYTICS</span>
          <h3>Billing Consumption Forecast</h3>

          <div className="form-grid">
            <div className="metric">
              Daily-average baseline
              <strong>{format(result.projected_units)} kWh</strong>
            </div>

            <div className="metric">
              Additional ML forecast
              <strong>
                {forecast?.ml_prediction == null
                  ? "Unavailable"
                  : `${format(forecast.ml_prediction)} kWh`}
              </strong>
            </div>
          </div>

          {forecastMessage && (
            <p className="description">{forecastMessage}</p>
          )}

          {createChartData().length > 0 && (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={createChartData()}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" type="number"
                    domain={[0, budget.billing_days]}
                    tickFormatter={day => `Day ${day}`} />
                  <YAxis />
                  <Tooltip />
                  <Legend />

                  <ReferenceLine
                    y={budget.target_units}
                    stroke="#d97706"
                    strokeDasharray="5 5"
                    label="Target"
                  />

                  <Line
                    dataKey="baseline"
                    name="Baseline (kWh)"
                    stroke="#16805b"
                    strokeWidth={3}
                    type="linear"
                  />

                  <Line
                    dataKey="ml"
                    name="ML forecast (kWh)"
                    stroke="#0d9488"
                    strokeDasharray="5 5"
                    strokeWidth={3}
                    type="linear"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          <p className="description">
            The chart shows an estimated consumption trajectory,
            not measured daily readings. The mathematical baseline
            remains the primary budget assessment method.
          </p>
        </section>
      )}

      {result?.show_plan_maker && (
        <PlanMaker budget={budget} />
      )}
    </>
  );
}

export default Dashboard;

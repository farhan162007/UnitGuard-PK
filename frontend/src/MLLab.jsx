
import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell
} from "recharts";
import insights from "./data/projectInsights.json";
import { postAPI } from "./api";

function MLLab() {
  const [modelType, setModelType] = useState("billingModel");
  const [split, setSplit] = useState("chronological");
  const [metric, setMetric] = useState("mae");

  const [month, setMonth] = useState("6");
  const [weekday, setWeekday] = useState("2");
  const [previousDay, setPreviousDay] = useState("");
  const [previousWeek, setPreviousWeek] = useState("");
  const [temperature, setTemperature] = useState("");

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const model = insights[modelType];
  const results = model[split];

  async function predictAC(event) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setPrediction(null);

    try {
      const output = await postAPI("/predict/ac", {
        month: Number(month),
        day_of_week: Number(weekday),
        previous_day_kwh: Number(previousDay),
        previous_week_avg: Number(previousWeek),
        previous_day_temp: Number(temperature)
      });

      setPrediction(output);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="page-intro">
        <span className="eyebrow">MACHINE LEARNING EXPERIMENTS</span>
        <h2>ML Lab</h2>
        <p>
          Explore our trained models, evaluation results
          and interactive consumption predictions.
        </p>
      </section>

      <section className="card">
        <h3>Model Performance</h3>

        <div className="form-grid">
          <label>
            Select model
            <select
              value={modelType}
              onChange={e => setModelType(e.target.value)}
            >
              <option value="billingModel">Billing prediction</option>
              <option value="acModel">AC prediction</option>
            </select>
          </label>

          <label>
            Evaluation dataset
            <select value={split} onChange={e => setSplit(e.target.value)}>
              <option value="chronological">Chronological test</option>
              <option value="unseen">Unseen households</option>
            </select>
          </label>
        </div>

        <div className="form-grid">
          <div className="metric">
            Selected ML model
            <strong>{model.name}</strong>
          </div>

          <div className="metric">
            Training records
            <strong>{model.trainingRecords.toLocaleString()}</strong>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>MAE (kWh)</th>
                <th>RMSE (kWh)</th>
                <th>R²</th>
              </tr>
            </thead>

            <tbody>
              {results.map(row => (
                <tr key={row.method}>
                  <td>
                    {row.method === "Baseline"
                      ? model.baseline
                      : model.name}
                  </td>
                  <td>{row.mae.toFixed(4)}</td>
                  <td>{row.rmse.toFixed(4)}</td>
                  <td>{row.r2.toFixed(4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <label>
          Compare evaluation metric
          <select value={metric} onChange={e => setMetric(e.target.value)}>
            <option value="mae">MAE — Lower is better</option>
            <option value="rmse">RMSE — Lower is better</option>
            <option value="r2">R² — Higher is better</option>
          </select>
        </label>

        <div className="chart-container">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={results}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="method" />
              <YAxis domain={metric === "r2" ? [0, 1] : [0, "auto"]} />
              <Tooltip />

              <Bar
                dataKey={metric}
                name={metric === "r2" ? "R²" : `${metric.toUpperCase()} (kWh)`}
                radius={[7, 7, 0, 0]}
              >
                {results.map(row => (
                  <Cell
                    key={row.method}
                    fill={row.method === "Baseline" ? "#94a3b8" : "#16805b"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <p className="insight-note">
          Both models improve RMSE and R² on the independent test
          datasets, but MAE performance is mixed. The respective
          baselines remain the default forecasting methods.
        </p>

        <p className="description">
          R² is not a prediction accuracy percentage.
          Billing and AC errors represent different prediction tasks.
        </p>
      </section>

      <section className="card">
        <h3>Interactive AC Consumption Prediction</h3>

        <p className="description">
          Estimate next-day AC consumption using historical readings.
        </p>

        <form onSubmit={predictAC}>
          <div className="form-grid">
            <label>
              Month
              <select value={month} onChange={e => setMonth(e.target.value)}>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {new Date(2026, i, 1).toLocaleString("en", {
                      month: "long"
                    })}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Prediction day
              <select value={weekday} onChange={e => setWeekday(e.target.value)}>
                {["Monday", "Tuesday", "Wednesday", "Thursday",
                  "Friday", "Saturday", "Sunday"].map((day, i) => (
                  <option key={day} value={i}>{day}</option>
                ))}
              </select>
            </label>

            <label>
              Previous day consumption (kWh)
              <input
                type="number"
                min="0"
                step="any"
                value={previousDay}
                onChange={e => setPreviousDay(e.target.value)}
                required
              />
            </label>

            <label>
              Previous seven-day average (kWh)
              <input
                type="number"
                min="0"
                step="any"
                value={previousWeek}
                onChange={e => setPreviousWeek(e.target.value)}
                required
              />
            </label>

            <label>
              Previous day temperature (°C)
              <input
                type="number"
                step="any"
                value={temperature}
                onChange={e => setTemperature(e.target.value)}
                required
              />
            </label>
          </div>

          <button disabled={loading}>
            {loading ? "Predicting..." : "Predict AC Consumption"}
          </button>
        </form>

        {message && <p className="error" role="alert">{message}</p>}

        {prediction && (
          <div className="form-grid">
            <div className="metric">
              Previous-day baseline
              <strong>{prediction.baseline_prediction.toFixed(2)} kWh</strong>
            </div>

            <div className="metric">
              Linear Regression forecast
              <strong>
                {prediction.ml_prediction == null
                  ? "Unavailable"
                  : `${prediction.ml_prediction.toFixed(2)} kWh`}
              </strong>
            </div>
          </div>
        )}

        <p className="description">
          This experimental model requires historical consumption
          readings. It does not predict usage directly from AC tonnage
          or operating hours and is separate from appliance optimization.
        </p>
      </section>
    </>
  );
}

export default MLLab;

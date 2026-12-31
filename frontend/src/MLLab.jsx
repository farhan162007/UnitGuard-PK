import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import insights from "./data/projectInsights.json";
import research from "./data/research.json";
import { postAPI } from "./api";

function MLLab({ openPage, active }) {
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
        previous_day_temp: Number(temperature),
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
          Models learn patterns from past readings. A simple baseline shows whether that extra work
          improves the forecast.
        </p>
      </section>

      <div className="lab">
        <section className="card">
          <h3>Model Performance</h3>

          <div className="form-grid">
            <label>
              Select model
              <select value={modelType} onChange={(e) => setModelType(e.target.value)}>
                <option value="billingModel">Billing prediction</option>
                <option value="acModel">AC prediction</option>
              </select>
            </label>

            <label>
              Evaluation dataset
              <select value={split} onChange={(e) => setSplit(e.target.value)}>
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

          <p>
            {split === "chronological"
              ? "Later dates test whether patterns hold over time."
              : "Homes held out of training test whether patterns carry over to new households."}{" "}
            Test records · {model[split + "TestRecords"].toLocaleString()}
          </p>
          <div className="table-scroll" tabIndex={0}>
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
                {results.map((row) => (
                  <tr key={row.method}>
                    <td>
                      {row.method === "Baseline"
                        ? model.baseline
                        : row.method === "ML Model"
                          ? model.name
                          : row.method}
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
            <select value={metric} onChange={(e) => setMetric(e.target.value)}>
              <option value="mae">MAE — Lower is better</option>
              <option value="rmse">RMSE — Lower is better</option>
              <option value="r2">R² — Higher is better</option>
            </select>
          </label>

          <div className="chart-container">
            {active && (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={results}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="method" />
                  <YAxis domain={metric === "r2" ? [0, 1] : [0, "auto"]} />
                  <Tooltip />

                  <Bar
                    isAnimationActive={false}
                    dataKey={metric}
                    name={metric === "r2" ? "R²" : `${metric.toUpperCase()} (kWh)`}
                    radius={[7, 7, 0, 0]}
                  >
                    {results.map((row) => (
                      <Cell
                        key={row.method}
                        fill={
                          row.method === "Baseline"
                            ? "#486f91"
                            : row.method === "ML Model"
                              ? "#be5737"
                              : "#5a8055"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <p className="insight-note">
            {results[1].mae < results[0].mae
              ? "ML has a smaller average miss here."
              : "The default baseline has a smaller average miss here."}{" "}
            ML improves RMSE and R² against the default on both tests, but does not always win on
            MAE.
          </p>

          <p className="description">
            MAE is the average size of a miss in kWh, regardless of direction. RMSE gives large
            misses more weight. R² measures how much variation the model explains, not a percentage
            accuracy. Billing and AC errors represent different prediction tasks.
          </p>
          <details>
            <summary>How was the model chosen?</summary>
            <p>
              Validation on {model.validationRecords.toLocaleString()} examples helped compare
              candidates before the two independent tests. The chosen regression had the lowest MAE
              among the trained models.
            </p>
            <div className="table-scroll" tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    <th>Validation</th>
                    <th>MAE (kWh)</th>
                    <th>RMSE (kWh)</th>
                    <th>R²</th>
                  </tr>
                </thead>
                <tbody>
                  {research[modelType].map(([method, ...scores]) => (
                    <tr key={method}>
                      <td>{method}</td>
                      {scores.map((score, i) => (
                        <td key={i}>{score.toFixed(4)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>

        <section className="card">
          <span className="eyebrow">Try a prediction</span>
          <h3>Billing cycle</h3>
          <p>
            The baseline extends your daily average. Regression estimates units still to come for
            28, 30 or 31 days. Changes in your routine can shift both forecasts.
          </p>
          <button className="quiet" onClick={() => openPage("Dashboard")}>
            Compare on dashboard →
          </button>
          <hr />
          <h3>Next-day AC use</h3>

          <p className="description">
            Estimate next-day AC consumption using historical readings. The baseline repeats
            yesterday’s use.
          </p>

          <form
            onSubmit={predictAC}
            onChange={() => {
              setPrediction(null);
              setMessage("");
            }}
          >
            <fieldset disabled={loading}>
              <div className="form-grid">
                <label>
                  Month
                  <select value={month} onChange={(e) => setMonth(e.target.value)}>
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i} value={i + 1}>
                        {new Date(2026, i, 1).toLocaleString("en", {
                          month: "long",
                        })}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Prediction day
                  <select value={weekday} onChange={(e) => setWeekday(e.target.value)}>
                    {[
                      "Monday",
                      "Tuesday",
                      "Wednesday",
                      "Thursday",
                      "Friday",
                      "Saturday",
                      "Sunday",
                    ].map((day, i) => (
                      <option key={day} value={i}>
                        {day}
                      </option>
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
                    onChange={(e) => setPreviousDay(e.target.value)}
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
                    onChange={(e) => setPreviousWeek(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Previous day temperature (°C)
                  <input
                    type="number"
                    step="any"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    required
                  />
                </label>
              </div>

              <button disabled={loading}>
                {loading ? "Predicting..." : "Predict AC Consumption"}
              </button>
            </fieldset>
          </form>

          {message && (
            <p className="error" role="alert">
              {message}
            </p>
          )}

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
            This experimental model requires historical consumption readings. It does not predict
            usage directly from AC tonnage or operating hours and is separate from appliance
            optimization.
          </p>
        </section>
      </div>
    </>
  );
}

export default MLLab;

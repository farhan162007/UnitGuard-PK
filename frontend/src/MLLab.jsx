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

import BillingInputs from "./BillingInputs";
import { blank, toBudget } from "./billing";
import { Figure } from "./Figure";
import "./Insights.css";

function BillingTool() {
  const [inputs, setInputs] = useState(blank);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function predict(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResponse(null);
    try {
      setResponse(await postAPI("/predict/billing", toBudget(inputs)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <h4>Billing-cycle total</h4>
      <p>
        The baseline extends your daily average. Regression estimates units still to come. Changes
        in your routine can shift both forecasts.
      </p>
      <form onSubmit={predict}>
        <fieldset disabled={busy}>
          <BillingInputs
            values={inputs}
            onChange={(next) => {
              setInputs(next);
              setResponse(null);
              setError("");
            }}
          />
          <button type="submit">{busy ? "Calculating…" : "Compare billing forecasts"}</button>
        </fieldset>
      </form>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {response && (
        <div role="status">
          {response.baseline_prediction == null ? (
            <p>Enter at least one full day to project usage.</p>
          ) : Number(inputs.days_passed) === Number(inputs.billing_days) ? (
            <p>Final reading · {response.baseline_prediction} kWh</p>
          ) : (
            <>
              <div className="metric">
                Daily-average baseline<strong>{response.baseline_prediction.toFixed(2)} kWh</strong>
              </div>
              <div className="metric">
                Improved Linear Regression
                <strong>
                  {response.ml_prediction == null
                    ? "Unavailable"
                    : response.ml_prediction.toFixed(2) + " kWh"}
                </strong>
              </div>
            </>
          )}
        </div>
      )}
      <p>
        ML supports active 28, 30 and 31-day cycles. The dashboard uses the baseline to decide
        whether to suggest a savings plan.
      </p>
    </section>
  );
}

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

  const difference = results[1][metric] - results[0][metric];
  const better = metric === "r2" ? difference > 0 : difference < 0;
  const billing = modelType === "billingModel";
  const unit = metric === "r2" ? "" : " kWh";
  const metricName = metric === "r2" ? "R²" : metric.toUpperCase();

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
        <h2>
          ML <em>Lab</em>
        </h2>
        <p>
          Models learn patterns from past readings. A simple baseline shows whether that extra work
          improves the forecast.
        </p>
      </section>

      <nav className="topics">
        <a href="#models">Evaluation ↓</a>
        <a href="#predictors">Try both forecasts ↓</a>
        <a href="#training">Training data ↓</a>
      </nav>
      <div className="lab">
        <section id="models" className="card">
          <h3>Model performance</h3>
          <div className="lab-controls">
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
            <label>
              Compare evaluation metric
              <select value={metric} onChange={(e) => setMetric(e.target.value)}>
                <option value="mae">MAE — Lower is better</option>
                <option value="rmse">RMSE — Lower is better</option>
                <option value="r2">R² — Higher is better</option>
              </select>
            </label>
          </div>
          <div className="split">
            <aside>
              <span className="eyebrow">
                {metricName} · ML versus {model.baseline}
              </span>
              <div className="display lab-error">
                {difference > 0 ? "+" : ""}
                {difference.toFixed(4)}
                <small>{unit}</small>
              </div>
              <b>
                {better ? "ML performs better" : "The default baseline performs better"} on{" "}
                {metricName}.
              </b>
              <p>
                {metric === "mae"
                  ? "MAE is the average size of a miss regardless of direction. Smaller is better."
                  : metric === "rmse"
                    ? "RMSE gives large misses more weight. A model can reduce big misses while making more small ones. Smaller is better."
                    : "R² measures variation explained. Higher is better. It is not a percentage accuracy."}
              </p>
              <p>
                {split === "chronological"
                  ? "Later dates test whether patterns hold over time."
                  : "Holding out entire homes tests whether patterns transfer to new households."}{" "}
                {model[split + "TestRecords"].toLocaleString()} test records.
              </p>
            </aside>
            <div>
              <h3>
                {model.name} <small>vs {model.baseline}</small>
              </h3>
              <div className="chart-container">
                {active && (
                  <ResponsiveContainer width="100%" height={204}>
                    <BarChart data={results}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="method" />
                      <YAxis domain={metric === "r2" ? [0, 1] : [0, "auto"]} />
                      <Tooltip />

                      <Bar
                        isAnimationActive={false}
                        dataKey={metric}
                        name={metric === "r2" ? "R²" : `${metric.toUpperCase()} (kWh)`}
                        maxBarSize={90}
                        radius={[4, 4, 0, 0]}
                      >
                        {results.map((row) => (
                          <Cell
                            key={row.method}
                            fill={
                              row.method === "Baseline"
                                ? "#197e74"
                                : row.method === "ML Model"
                                  ? "#7768c8"
                                  : "#d4911a"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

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
            </div>
          </div>{" "}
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

        <section id="predictors" className="study">
          <h3 className="display">
            Try a <em>forecast</em>
          </h3>
          <div className="split">
            <div>
              <BillingTool />
              <button className="quiet" onClick={() => openPage("Dashboard")}>
                Go to dashboard →
              </button>
            </div>
            <div>
              <h4>Next-day AC use</h4>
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
                This experimental model requires historical consumption readings. It does not
                predict usage directly from AC tonnage or operating hours and is separate from
                appliance optimization.
              </p>
            </div>
          </div>
        </section>
        {active && (
          <section id="training" className="study">
            <h3 className="display">
              Building the <em>test sets</em>
            </h3>
            <div className="split">
              <div>
                <Figure
                  title={billing ? "Billing checkpoints" : "AC examples"}
                  rows={[
                    ["Training", model.trainingRecords],
                    ["Validation", model.validationRecords],
                    ["Later dates", model.chronologicalTestRecords],
                    ["New homes", model.unseenTestRecords],
                    ...(billing ? [["Excluded", research.excluded]] : []),
                  ]}
                  axis="Purpose"
                  unit="Examples"
                  color={2}
                >
                  Training fits the model, validation compares candidates and independent tests
                  check how well the chosen model transfers.{" "}
                  {billing
                    ? "Cycles crossing time boundaries were excluded to prevent overlap."
                    : "Yesterday’s usage, the last seven days and previous temperature keep future readings out of the inputs."}
                </Figure>
              </div>
              <div>
                <Figure
                  title={billing ? "Recovering usable periods" : "Building AC history"}
                  rows={billing ? research.billingWindows : research.acRecords.slice(1)}
                  unit="Records"
                  axis="Method"
                >
                  {billing ? (
                    <>
                      Using continuous valid periods recovered 4,400 examples and one additional
                      home across {research.billingCycles.toLocaleString()} final cycles. On all
                      examples the preliminary baseline had MAE {research.preliminary[0]} kWh, RMSE{" "}
                      {research.preliminary[1]} kWh and R² {research.preliminary[2]}. Those figures
                      include training data.
                    </>
                  ) : (
                    "The seven-day history requirement removes days without enough earlier readings. The final dataset covered 39 homes. The model needs historical readings and cannot predict use from tonnage."
                  )}
                </Figure>
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}

export default MLLab;

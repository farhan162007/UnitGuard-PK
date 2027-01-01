import { lazy, Suspense, useState, useRef } from "react";
import {
  ArrowRight,
  TriangleAlert,
  CircleCheck,
  Calculator,
  Info,
  Clock,
  CircleHelp,
  X,
  RotateCcw,
} from "lucide-react";
import { postAPI } from "./api";
import BudgetSummary from "./BudgetSummary";
import BillingInputs from "./BillingInputs";
import { blank, toBudget, budgetStatus, format } from "./billing";

const ForecastChart = lazy(() => import("./ForecastChart"));

function Dashboard({ active, result, setResult, openPage }) {
  const [values, setValues] = useState(blank);
  const [ml, setMl] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const guide = useRef(null);

  const outlook = useRef(null);
  const firstField = useRef(null);

  async function assess(data) {
    setLoading(true);
    setMessage("");
    setResult(null);
    setMl(null);
    try {
      const output = await postAPI("/budget/assess", data);
      setResult(output);
      if (window.innerWidth <= 830) outlook.current?.scrollIntoView({ block: "center" });
      if (output.days_passed && output.remaining_days) {
        const forecast = await postAPI("/predict/billing", data).catch(() => null);
        setMl(forecast?.ml_prediction ?? null);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }
  function edit(next) {
    setValues(next);
    setResult(null);
    setMessage("");
    setMl(null);
  }
  const { tone, title, description } = budgetStatus(result);
  const red = tone === "over";
  const ready = result?.projected_units != null;
  const Status = red ? TriangleAlert : ready ? CircleCheck : Clock;
  const {
    projected_units: forecast,
    consumed_units: used,
    target_units: target,
    remaining_days: left,
    average_daily_units: pace,
  } = result ?? {};
  return (
    <div className="dashboard" data-budget={tone}>
      <section className="page-intro">
        <h2>Your electricity budget</h2>
        <p>Plan the rest of your billing cycle</p>
      </section>
      <BudgetSummary result={result} />
      <div className="overview">
        <section className="card timeline">
          {ready ? (
            active && (
              <Suspense fallback="Loading chart…">
                <ForecastChart result={result} ml={ml} />
              </Suspense>
            )
          ) : (
            <>
              <h3>Cumulative electricity consumption</h3>
              <p>Estimated usage and projection to the end of your billing cycle</p>
              <div className="empty-chart">
                <span>Cumulative units (kWh)</span>
                <div role="status">
                  {loading
                    ? "Calculating usage…"
                    : result
                      ? "Pending · Check again after the first full day."
                      : message
                        ? "Unable to calculate a forecast."
                        : "No forecast yet. Enter your usage and billing details below to get started."}
                </div>
              </div>
              <div className="axis-title">Billing day</div>
              <div className="legend">
                <span>Estimated consumption</span>
                <span>Projected consumption</span>
                <span>Target {result ? format(target) + " kWh" : "—"}</span>
              </div>
            </>
          )}
        </section>
        <section ref={outlook} className="card outlook" aria-live="polite">
          <div className="assessment">
            <Status />
            <div>
              <strong>{loading && !result ? "Checking your budget…" : title}</strong>
              <p>
                {description ||
                  result?.message ||
                  (message
                    ? "Review the message below your readings and try again."
                    : "Enter your current usage to compare the forecast with your target.")}
              </p>
            </div>
          </div>
          <div>
            <Calculator />
            <div>
              <strong>
                {left === 0 ? "Cycle complete" : format(result?.allowed_daily_units) + " kWh/day"}
              </strong>
              <p>{left === 0 ? "Final reading" : "remaining budget"}</p>
            </div>
          </div>
          {result?.show_plan_maker ? (
            <button onClick={() => openPage("Appliance Planner")}>
              Create savings plan <ArrowRight size={20} />
            </button>
          ) : (
            <button onClick={() => firstField.current.querySelector("input").focus()}>
              {result ? "Edit readings" : "Enter first reading"} <ArrowRight size={18} />
            </button>
          )}
        </section>
      </div>
      <div className="lower">
        <section className="card inputs" ref={firstField}>
          <h3>{result ? "Update your plan" : "Initialize tracker"}</h3>
          <p>Enter usage since the start of this cycle and the number of full days elapsed.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              assess(toBudget(values));
            }}
          >
            <fieldset disabled={loading}>
              <BillingInputs values={values} onChange={edit} />
              <button>
                {loading ? "Checking…" : result ? "Update forecast" : "Calculate forecast"}
              </button>
            </fieldset>
            {message && (
              <p className="error" role="alert">
                {message}
              </p>
            )}
          </form>
        </section>
        <section className="card method">
          <h3>
            <Info size={21} /> Forecast methodology
          </h3>
          <p>
            {ready ? (
              <>
                Projects your total units using your average daily usage so far. {format(used)} kWh
                ÷ {result.days_passed} days ≈ {format(pace)} kWh/day.
                <br />
                Forecast ≈ {format(pace)} × {result.billing_days} days = {format(forecast)} kWh.
              </>
            ) : (
              "After one full day, we multiply average daily usage by the number of billing days."
            )}
          </p>
        </section>
      </div>
      <div className="card row">
        <div>
          {result && (
            <p>
              {result.signal} · {format(Math.abs(result.remaining_units))} kWh{" "}
              {result.remaining_units < 0 ? "over budget" : "remaining"} ·{" "}
              {format((100 * used) / target)}% used · Day {result.days_passed} of{" "}
              {result.billing_days}
            </p>
          )}
          {ready && left > 0 && (
            <p>
              Baseline {format(forecast)} kWh determines status · ML{" "}
              {loading ? "calculating…" : ml == null ? "unavailable" : format(ml) + " kWh"}{" "}
              {red && " · Reduce by " + format(result.required_daily_reduction) + " kWh/day"}
            </p>
          )}
        </div>
        <button className="quiet" onClick={() => guide.current.showModal()}>
          <CircleHelp size={15} />
          Reading guide
        </button>
        <button
          className="quiet"
          disabled={loading}
          onClick={() => {
            edit(blank);
            firstField.current.querySelector("input").focus();
          }}
        >
          <RotateCcw size={16} />
          Reset readings
        </button>
      </div>
      <dialog ref={guide} aria-label="Reading guide">
        <div className="row">
          <h3>Reading guide</h3>
          <button className="quiet" aria-label="Close" onClick={() => guide.current.close()}>
            <X size={17} />
          </button>
        </div>
        <ol>
          <li>Choose the total units you want to stay under this billing cycle.</li>
          <li>
            Subtract the opening meter reading on your bill from today’s reading on the same
            register.
          </li>
          <li>Count full days since that reading. On day zero, enter zero units.</li>
          <li>
            Enter the number of days in the full cycle and check your budget. A Red result during
            the cycle opens the appliance planner.
          </li>
        </ol>
      </dialog>
    </div>
  );
}
export default Dashboard;

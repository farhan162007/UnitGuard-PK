import { useCallback, lazy, Suspense, useEffect, useState, useRef } from "react";
import {
  ArrowRight,
  Zap,
  Target,
  CalendarDays,
  TrendingUp,
  TriangleAlert,
  CircleCheck,
  Calculator,
  Info,
  Clock,
  CircleHelp,
  X,
  ArrowDownRight,
} from "lucide-react";
import { postAPI } from "./api";
import BillingInputs from "./BillingInputs";
import { example, blank, toBudget } from "./billing";

const ForecastChart = lazy(() => import("./ForecastChart"));

const format = (value) => (value == null ? "—" : Number(value.toFixed(2)).toLocaleString("en-US"));
function Dashboard({ active, result, setResult, demo, setDemo, openPage }) {
  const [values, setValues] = useState(example);

  const [ml, setMl] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const guide = useRef(null);
  const started = useRef(false);
  const outlook = useRef(null);
  const firstField = useRef(null);

  const assess = useCallback(
    async (data, submitted = false) => {
      setLoading(true);
      setMessage("");
      setResult(null);
      setMl(null);
      try {
        const output = await postAPI("/budget/assess", data);
        setResult(output);
        if (submitted && window.innerWidth <= 830)
          outlook.current?.scrollIntoView({ block: "center" });
        if (output.days_passed && output.remaining_days) {
          const forecast = await postAPI("/predict/billing", data).catch(() => null);
          setMl(forecast?.ml_prediction ?? null);
        }
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    },
    [setResult],
  );
  // The labelled example uses the same services as a household assessment.
  useEffect(() => {
    if (!started.current) {
      started.current = true;
      assess(toBudget(example));
    }
  }, [assess]);
  function edit(next) {
    setValues(next);
    setResult(null);
    setDemo(false);
    setMessage("");
    setMl(null);
  }
  const red = result?.signal === "Red";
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
    <div className="dashboard">
      <section className="page-intro">
        <h2>Your electricity budget</h2>
        <p>Plan the rest of your billing cycle</p>
      </section>
      <div className="stats">
        {[
          ["Target", Target, target],
          ["Used", Zap, used],
          ["Days left", CalendarDays, left],
          [left === 0 ? "Cycle total" : "Forecast", TrendingUp, forecast],
        ].map(([label, Icon, n]) => (
          <div className="card stat" key={label}>
            <Icon size={27} />
            <div>
              {label}
              <strong>
                {format(n)}
                {label !== "Days left" && " kWh"}
              </strong>
            </div>
          </div>
        ))}
      </div>
      <div className="overview">
        <section className="card timeline">
          {ready ? (
            active && (
              <Suspense fallback="Loading chart…">
                <ForecastChart result={result} ml={ml} />
              </Suspense>
            )
          ) : (
            <p role="status">
              {loading
                ? "Calculating usage…"
                : result
                  ? "Pending · Check again after the first full day."
                  : "Enter your readings below and update the forecast."}
            </p>
          )}
        </section>
        <section ref={outlook} className="card outlook" aria-live="polite">
          <div className={red ? "danger" : ""}>
            <Status aria-label={result?.signal} />
            <div>
              <strong>
                {red
                  ? format(result.projected_excess) + " kWh over target"
                  : ready
                    ? "Within target"
                    : result
                      ? "Pending"
                      : "Awaiting forecast"}
              </strong>
              <p>
                {red && left > 0 && used < target
                  ? "Your forecast is " +
                    format(forecast) +
                    " kWh, which is " +
                    format(result.projected_excess) +
                    " kWh (" +
                    format((result.projected_excess / target) * 100) +
                    "%) above your target of " +
                    format(target) +
                    " kWh."
                  : result?.message || "Update your plan to see your budget status."}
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
              Edit readings
            </button>
          )}
        </section>
      </div>
      <div className="lower">
        <section className="card inputs" ref={firstField}>
          <h3>Update your plan</h3>
          <p>Enter your current usage and billing details to recalculate the forecast.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              assess(toBudget(values), true);
            }}
          >
            <fieldset disabled={loading}>
              <BillingInputs values={values} onChange={edit} />
              <button>{loading ? "Checking…" : "Update forecast"}</button>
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
            if (demo) {
              edit(blank);
              firstField.current.querySelector("input").focus();
            } else {
              setValues(example);
              setDemo(true);
              assess(toBudget(example));
            }
          }}
        >
          {demo ? "Enter my readings" : "Use example"} <ArrowDownRight size={16} />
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

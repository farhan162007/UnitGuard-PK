import { lazy, Suspense, useEffect, useState, useRef } from "react";
import {
  ArrowRight,
  Zap,
  Target,
  CalendarDays,
  TrendingUp,
  SlidersHorizontal,
  CircleHelp,
  X,
  ArrowDownRight,
} from "lucide-react";
import { postAPI } from "./api";
import BillingInputs from "./BillingInputs";
import { example, blank, toBudget } from "./billing";
const PlanMaker = lazy(() => import("./PlanMaker"));
const ForecastChart = lazy(() => import("./ForecastChart"));

const format = (value) => (value == null ? "—" : Number(value.toFixed(2)).toLocaleString("en-US"));
function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className="stat">
      <span className={"symbol " + tone}>
        <Icon size={20} />
      </span>
      <div>
        {label}
        <strong>
          {format(value)} <small>kWh</small>
        </strong>
      </div>
    </div>
  );
}

function Balance({ result }) {
  const percent = result ? (result.consumed_units / result.target_units) * 100 : 0;
  return (
    <section className="card balance">
      <div className="row">
        <h3>Budget used</h3>
        <Target size={19} />
      </div>
      <div className="dial">
        <svg viewBox="0 0 280 150" aria-hidden="true">
          <path
            d="M20 136 A120 120 0 0 1 260 136"
            pathLength="100"
            fill="none"
            stroke="#eae9e4"
            strokeWidth="20"
          />
          <path
            d="M20 136 A120 120 0 0 1 260 136"
            pathLength="100"
            fill="none"
            stroke={percent > 100 ? "#cf5034" : "#ffbf21"}
            strokeWidth="20"
            strokeDasharray={Math.min(100, percent) + " 100"}
          />
          {Array.from({ length: 51 }, (_, i) => (
            <path
              key={i}
              d={i % 5 === 0 ? "M38 136h10" : "M38 136h5"}
              stroke="#69685f"
              transform={`rotate(${i * 3.6} 140 136)`}
            />
          ))}
          {result && (
            <circle
              cx="20"
              cy="136"
              r="7"
              fill="#192537"
              stroke="white"
              strokeWidth="2"
              transform={`rotate(${Math.min(100, percent) * 1.8} 140 136)`}
            />
          )}
        </svg>
        <div>
          <b>{result ? format(percent) + "%" : "—"}</b>of cycle target
        </div>
      </div>
      <div className="balance-values">
        <div>
          {result?.remaining_units < 0 ? "Already over" : "Remaining"}
          <strong>{format(result && Math.abs(result.remaining_units))} kWh</strong>
        </div>
        <div>
          Daily allowance<strong>{format(result?.allowed_daily_units)} kWh</strong>
        </div>
      </div>
    </section>
  );
}

function Dashboard({ active }) {
  const [values, setValues] = useState(example);
  const [demo, setDemo] = useState(true);
  const [result, setResult] = useState(null);
  const [ml, setMl] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const guide = useRef(null);
  const started = useRef(false);
  const outlook = useRef(null);
  const firstField = useRef(null);

  async function assess(data, submitted = false) {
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
  }
  // The labelled example uses the same services as a household assessment.
  useEffect(() => {
    if (!started.current) {
      started.current = true;
      assess(toBudget(example));
    }
  }, []);
  function edit(next) {
    setValues(next);
    setResult(null);
    setDemo(false);
    setMessage("");
    setMl(null);
  }
  const progress = result ? (result.days_passed / result.billing_days) * 100 : 0;
  return (
    <>
      <div className="dash-title row">
        <h2>
          Electricity <em>budget</em>
        </h2>
        <div className="example-actions">
          {demo && <small>Showing example data</small>}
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
      </div>
      <div className="overview">
        <section className="card timeline">
          <div className="stat-strip">
            <Stat label="Used so far" icon={Zap} tone="sun" value={result?.consumed_units} />
            <Stat label="Cycle target" icon={Target} tone="mint" value={result?.target_units} />
            <Stat
              label={result?.remaining_days === 0 ? "Cycle total" : "Projected use"}
              icon={TrendingUp}
              tone="iris"
              value={result?.projected_units}
            />
          </div>
          {result?.projected_units != null ? (
            active && (
              <Suspense fallback={<p>Loading chart…</p>}>
                <ForecastChart result={result} ml={ml} loading={loading} />
              </Suspense>
            )
          ) : (
            <div className="waiting" role="status">
              {loading
                ? "Calculating usage…"
                : result
                  ? "Pending · Check again after the first full day."
                  : "Enter your target and meter usage below to see your forecast."}
            </div>
          )}
        </section>
        <div className="gauges">
          <Balance result={result} />
          <section className="card cycle">
            <div className="row">
              <h3>Billing cycle</h3>
              <CalendarDays size={18} />
            </div>
            <div className="track">
              <div style={{ width: progress + "%" }} />
            </div>
            <div className="row">
              <b>{result ? `Day ${result.days_passed} of ${result.billing_days}` : "No reading"}</b>
              <span>{result && result.remaining_days + " days left"}</span>
            </div>
          </section>
        </div>
        <section className="card inputs" ref={firstField}>
          <div className="row">
            <h3>
              <SlidersHorizontal size={18} /> Billing details
            </h3>
            <button className="text-button" onClick={() => guide.current.showModal()}>
              <CircleHelp size={15} /> Reading guide
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              assess(toBudget(values), true);
            }}
          >
            <fieldset disabled={loading}>
              <BillingInputs values={values} onChange={edit} />
              <div className="row submit-line">
                <small>1 electricity unit = 1 kWh</small>
                <button className="primary-action">
                  {loading ? "Checking…" : "Check my budget"} <ArrowRight size={17} />
                </button>
              </div>
            </fieldset>
            {message && (
              <p className="error" role="alert">
                {message}
              </p>
            )}
          </form>
        </section>
        <section ref={outlook} className="card outlook" aria-live="polite">
          <div className="row">
            <h3>Cycle outlook</h3>
            {result && <b className={"signal " + result.signal.toLowerCase()}>{result.signal}</b>}
          </div>
          <p>
            {result?.message ||
              (loading
                ? "Checking your cycle…"
                : "Check your budget to see how much you can use each day.")}
          </p>
          {result?.show_plan_maker && (
            <a href="#planner">
              Plan a cut of {format(result.required_daily_reduction)} kWh/day{" "}
              <ArrowRight size={16} />
            </a>
          )}
          {result?.signal === "Green" && result.remaining_days > 0 && (
            <b>Keep your daily average at or below {format(result.allowed_daily_units)} kWh.</b>
          )}
        </section>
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
      {result?.show_plan_maker && (
        <div id="planner">
          <Suspense fallback={<p>Loading appliances…</p>}>
            <PlanMaker budget={toBudget(values)} active={active} />
          </Suspense>
        </div>
      )}
    </>
  );
}
export default Dashboard;

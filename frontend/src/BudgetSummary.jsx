import {
  Target,
  Zap,
  CalendarDays,
  TrendingUp,
  PiggyBank,
  CircleCheck,
  TriangleAlert,
} from "lucide-react";
import { budgetStatus, format } from "./billing";

export function TargetGauge({ result }) {
  const percent = result ? (result.consumed_units / result.target_units) * 100 : null;
  return (
    <div className="gauge" title="Percentage of the cycle target already used">
      <svg viewBox="0 0 100 54" aria-hidden="true">
        <path d="M5 51A45 45 0 0 1 95 51" />
        {result && (
          <path
            d="M5 51A45 45 0 0 1 95 51"
            pathLength="100"
            strokeDasharray={Math.min(percent, 100) + " 100"}
          />
        )}
      </svg>
      <b>{result ? (percent > 999 ? ">999" : format(Math.round(percent))) + "%" : "—"}</b>
    </div>
  );
}

export default function BudgetSummary({ result, planner = false }) {
  const { tone, badge, title } = budgetStatus(result);
  const {
    target_units: target,
    consumed_units: used,
    days_passed: day,
    billing_days: days,
    remaining_days: left,
    projected_units: forecast,
  } = result ?? {};
  const progress = result ? (day / days) * 100 : 0;
  const forecastCard = (
    <section className="card stat projection">
      <div>
        <TrendingUp /> {left === 0 ? "Cycle total" : "Forecast"}
      </div>
      <small>{badge}</small>
      <strong>{format(forecast)} kWh</strong>
      {planner && <p>{forecast != null ? title : "Enter usage on Dashboard"}</p>}
    </section>
  );
  return (
    <div className={planner ? "stats plan-stats" : "stats"} data-budget={tone}>
      {planner && forecastCard}
      <section className="card stat goal">
        <div>
          <Target /> Target
        </div>
        <small>Cycle limit</small>
        <strong>{format(target)} kWh</strong>
        <TargetGauge result={result} />
      </section>
      {planner ? (
        <section className="card stat required">
          <div>
            <PiggyBank />
            Required savings
          </div>
          <strong>{format(result?.projected_excess)} kWh</strong>
          <p>
            {forecast == null
              ? "Awaiting forecast"
              : !left
                ? "Cycle complete"
                : tone === "safe"
                  ? "Within target"
                  : "Forecast excess"}
          </p>
          {forecast != null && (tone === "safe" ? <CircleCheck /> : <TriangleAlert />)}
        </section>
      ) : (
        <>
          <section className="card stat">
            <div>
              <Zap />
              Used
            </div>
            <small>{result ? "Day " + day + " of " + days : "Awaiting reading"}</small>
            <strong>{format(used)} kWh</strong>
            <span className="meter" aria-hidden="true">
              <i style={{ width: progress + "%" }} />
            </span>
          </section>
          <section className="card stat">
            <div>
              <CalendarDays /> Days left
            </div>
            <small>{result ? days + "-day cycle" : "Billing cycle"}</small>
            <strong>{format(left)}</strong>
            <span className="elapsed" aria-hidden="true">
              {result && <i style={{ left: progress + "%" }} />}
            </span>
          </section>
          {forecastCard}
        </>
      )}
    </div>
  );
}

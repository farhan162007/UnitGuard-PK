import { useState } from "react";
import {
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";

function ForecastChart({ result, ml, loading }) {
  const [compare, setCompare] = useState(false);
  const {
    days_passed: day,
    billing_days: days,
    average_daily_units: pace,
    consumed_units: used,
    target_units: target,
    projected_units: projected,
  } = result;
  const count = Math.min(days, 36);
  // Long custom cycles use checkpoints. Always include the actual meter reading.
  const checkpoints = [
    ...new Set([
      ...Array.from({ length: count }, (_, i) => Math.round(((i + 1) * days) / count)),
      day,
    ]),
  ].sort((a, b) => a - b);
  const data = compare
    ? [
        { label: "Used", amount: used, color: "#ffbd2e" },
        { label: "Target", amount: target, color: "#25867c" },
        ...(days > day ? [{ label: "Baseline", amount: projected, color: "#9189d9" }] : []),
        ...(ml == null ? [] : [{ label: "ML", amount: ml, color: "#db6f49" }]),
      ]
    : checkpoints.map((d) => ({
        label: d,
        amount: d === day ? used : d * pace,
        goal: (d / days) * target,
        color: d <= day ? "#ffbf2f" : "#a69dea",
      }));
  return (
    <>
      <div className="row plot-head">
        <h3>
          Consumption <small>kWh</small>
        </h3>
        <div className="switch">
          <button aria-pressed={!compare} onClick={() => setCompare(false)}>
            By day
          </button>
          <button aria-pressed={compare} onClick={() => setCompare(true)}>
            Compare
          </button>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={211}>
        <ComposedChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 4" stroke="#d9d9d5" />
          <XAxis
            dataKey="label"
            interval={0}
            axisLine={false}
            tickLine={false}
            fontSize={11}
            tickFormatter={(n) =>
              compare || days < 10 || n === 1 || (n % 5 === 0 && n <= days - 3) || n === days
                ? n
                : ""
            }
          />
          <YAxis width={38} tickLine={false} axisLine={false} fontSize={11} />
          <Tooltip
            cursor={{ fill: "#19253709" }}
            labelFormatter={(n) =>
              compare
                ? n
                : `Day ${n} · ${n === day ? "Entered reading" : n < day ? "Average pace" : "Projection"}`
            }
            formatter={(v, name) => [v.toFixed(2) + " kWh", name]}
          />
          <Bar
            dataKey="amount"
            name={compare ? "Units" : "Cumulative use"}
            isAnimationActive={false}
            maxBarSize={compare ? 61 : 14}
            radius={[3, 3, 0, 0]}
          >
            {data.map((item) => (
              <Cell key={item.label} fill={item.color} />
            ))}
          </Bar>
          {!compare && (
            <Line
              dataKey="goal"
              name="Target pace"
              isAnimationActive={false}
              stroke="#167a70"
              strokeWidth={2}
              dot={false}
            />
          )}
          {!compare && <ReferenceLine x={day} stroke="#283043" strokeDasharray="3 4" />}
        </ComposedChart>
      </ResponsiveContainer>
      <div className="legend">
        {compare ? (
          <span>Cycle totals compared with the reading so far</span>
        ) : (
          <>
            <span className="used-key">Average pace</span>
            <span className="projected-key">Projection</span>
            <span className="goal-key">Target pace</span>
            <span className="day-key">Day {day} reading</span>
          </>
        )}
      </div>
      <div className="forecast-note">
        {days === day ? (
          "Cycle complete · Actual total"
        ) : (
          <>
            Baseline <b>{projected.toFixed(2)} kWh</b> <span> / </span> ML{" "}
            <b>{loading ? "calculating…" : ml == null ? "unavailable" : ml.toFixed(2) + " kWh"}</b>
          </>
        )}
        <details>
          <summary>How it works</summary>
          <p>
            Only day {day} is an entered total. Bars show cumulative use at your average rate,
            including estimates for earlier days. The line spreads your target evenly across the
            cycle. The baseline sets the status. Compare also shows the trained estimate for active
            28, 30 or 31-day cycles when available.
          </p>
        </details>
      </div>
    </>
  );
}
export default ForecastChart;

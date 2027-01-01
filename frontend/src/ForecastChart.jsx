import { format } from "./billing";
import { useState } from "react";
import {
  Area,
  Bar,
  Cell,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot,
} from "recharts";

export default function ForecastChart({ result, ml }) {
  const [compare, setCompare] = useState(false);
  const {
    days_passed: day,
    billing_days: days,
    consumed_units: used,
    target_units: target,
    projected_units: forecast,
  } = result;
  const count = Math.min(days, 36);
  // Cap long cycles and always include the actual reading.
  const checkpoints = [
    ...new Set([
      ...Array.from({ length: count }, (_, i) => Math.round(((i + 1) * days) / count)),
      day,
    ]),
  ].sort((a, b) => a - b);
  const data = compare
    ? [
        { label: "Used", amount: used },
        { label: "Target", amount: target },
        ...(days > day ? [{ label: "Baseline", amount: forecast }] : []),
        ...(ml == null ? [] : [{ label: "ML", amount: ml }]),
      ]
    : checkpoints.map((d) => ({
        label: d,
        estimated: d <= day ? used * (d / day) : null,
        projection: d > day ? forecast * (d / days) : d === day ? used : null,
      }));
  const label = (value, position) => ({
    value,
    position,
    fill: "var(--target)",
    fontSize: 11,
    stroke: "var(--callout, #191a1c)",
    strokeWidth: 4,
    paintOrder: "stroke",
  });
  function callout(text, above, right) {
    return ({ viewBox: { x, y, width, height } }) => (
      <text
        x={x + width / 2 + (right ? -6 : 6)}
        y={y + height / 2 + (above ? -11 : 19)}
        textAnchor={right ? "end" : "start"}
        fill="var(--chart-label, #eee)"
        fontSize="11"
        stroke="var(--callout, #17181a)"
        strokeWidth="4"
        paintOrder="stroke"
      >
        {text}
      </text>
    );
  }
  return (
    <>
      <div className="row">
        <h3>Cumulative electricity consumption</h3>
        <button className="text-button" aria-pressed={compare} onClick={() => setCompare(!compare)}>
          {compare ? "By day" : "Compare"}
        </button>
      </div>
      <p>
        {compare
          ? "Cycle totals and usage so far (kWh)"
          : "Estimated history at average pace and projected usage to the end of the billing cycle"}
      </p>
      <ResponsiveContainer width="100%" height={243}>
        <ComposedChart data={data} margin={{ top: 22, right: 9, left: 0, bottom: 9 }}>
          <defs>
            <linearGradient id="usageFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--series)" stopOpacity=".26" />
              <stop offset="100%" stopColor="var(--series)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--forecast-grid, #37383d)" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            fontSize={11}
            tickSize={4}
            height={39}
            minTickGap={4}
            label={
              compare ? undefined : { value: "Billing day", position: "insideBottom", fontSize: 11 }
            }
          />
          <YAxis
            width={60}
            tickFormatter={(value) => (value >= 10000 ? value.toExponential(1) : format(value))}
            tickCount={8}
            fontSize={11}
            label={{
              value: compare ? "Units (kWh)" : "Cumulative units (kWh)",
              angle: -90,
              position: "insideLeft",
              style: { textAnchor: "middle" },
              fontSize: 11,
            }}
            domain={[0, (max) => Math.max(max, target) * 1.2]}
          />
          <Tooltip
            labelFormatter={(n) => (compare ? n : "Day " + n)}
            formatter={(v, n) => [v.toFixed(2) + " kWh", n]}
          />
          {compare ? (
            <Bar dataKey="amount" name="Units" isAnimationActive={false} maxBarSize={65}>
              {data.map((d, i) => (
                <Cell
                  key={d.label}
                  fill={["#c5c7ce", "var(--target)", "var(--series)", "#aaa2cc"][i]}
                />
              ))}
            </Bar>
          ) : (
            <>
              <ReferenceLine
                y={target}
                stroke="var(--target)"
                strokeDasharray="5 4"
                strokeWidth={1.6}
                label={label("Target: " + format(target) + " kWh", "insideTopLeft")}
              />
              <Area
                fill="url(#usageFill)"
                dataKey="estimated"
                name="Average pace"
                stroke="var(--series)"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                dataKey="projection"
                name="Projection"
                hide={day === days}
                stroke="var(--series)"
                strokeDasharray="4 4"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <ReferenceDot
                x={day}
                y={used}
                r={4}
                stroke="var(--series)"
                fill="var(--series)"
                label={callout(
                  "Day " + day + ": " + format(used) + " kWh",
                  used < Math.max(forecast, target) * 0.18,
                  day > days * 0.5,
                )}
              />
              {days > day && forecast > 0 && (
                <ReferenceDot
                  x={days}
                  y={forecast}
                  r={4}
                  stroke="var(--series)"
                  fill="var(--series)"
                  label={callout("Forecast: " + Number(forecast.toFixed(2)) + " kWh", true, true)}
                />
              )}
            </>
          )}
        </ComposedChart>
      </ResponsiveContainer>
      {!compare && (
        <div className="legend">
          <span>Estimated consumption</span>
          {days > day && <span>Projected consumption</span>}
          <span>Target ({target} kWh)</span>
        </div>
      )}
    </>
  );
}

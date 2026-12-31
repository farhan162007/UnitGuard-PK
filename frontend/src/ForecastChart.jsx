import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";

export default function ForecastChart({ budget, points }) {
  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={points}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="day"
            type="number"
            domain={[0, budget.billing_days]}
            tickFormatter={(day) => `Day ${day}`}
          />
          <YAxis />
          <Tooltip />
          <Legend />

          <ReferenceLine
            ifOverflow="extendDomain"
            y={budget.target_units}
            stroke="#d97706"
            strokeDasharray="5 5"
            label="Target"
          />

          <Line
            isAnimationActive={false}
            dataKey="baseline"
            name="Baseline (kWh)"
            stroke="#386f91"
            strokeWidth={3}
            type="linear"
          />

          <Line
            isAnimationActive={false}
            dataKey="ml"
            name="ML forecast (kWh)"
            stroke="#bd5438"
            strokeDasharray="5 5"
            strokeWidth={3}
            type="linear"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

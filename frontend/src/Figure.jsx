import { useState } from "react";
import { Download } from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
const colors = ["#cf2b30", "#ba2125", "#c12529", "#db4349"];
const daily = "kWh/day";
export function Figure({
  title,
  rows,
  unit = daily,
  trend,
  children,
  color = 0,
  histogram = false,
  axis = "Group",
}) {
  const [large, setLarge] = useState(false);
  const data = rows.map(([label, value]) => ({ label, value }));
  const csv = [[axis, unit], ...rows].map((row) => row.join(",")).join("\n");
  const signed = unit === "Correlation";
  const Chart = trend ? AreaChart : BarChart;
  const upright = trend || histogram;
  return (
    <figure>
      <div className="row">
        <h3>{title}</h3>
        <a
          download={title + ".csv"}
          href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
        >
          <Download size={15} /> CSV
        </a>
      </div>
      <div className="row">
        <small>{unit}</small>
        <button className="quiet" aria-pressed={large} onClick={() => setLarge(!large)}>
          {large ? "Compact" : "Enlarge"}
        </button>
      </div>
      <ResponsiveContainer
        width="100%"
        height={(large ? 1.65 : 1) * (upright ? 270 : Math.max(145, rows.length * 41 + 45))}
      >
        <Chart
          data={data}
          barCategoryGap={histogram ? 1 : undefined}
          layout={upright ? "horizontal" : "vertical"}
          margin={{ right: 16, top: 8 }}
        >
          <CartesianGrid stroke="var(--grid)" horizontal={upright} vertical={!upright} />
          {upright ? (
            <XAxis dataKey="label" minTickGap={12} />
          ) : (
            <XAxis type="number" domain={signed ? [-1, 1] : [0, "auto"]} />
          )}
          {upright ? (
            <YAxis width={47} />
          ) : (
            <YAxis dataKey="label" type="category" width={117} interval={0} />
          )}
          {signed && <ReferenceLine x={0} stroke="#ccc" />}
          <Tooltip cursor={{ fill: "#ffffff0a" }} />
          {trend ? (
            <Area
              isAnimationActive={false}
              name={unit}
              dataKey="value"
              stroke={colors[color]}
              fill={colors[color]}
              fillOpacity={0.12}
              strokeWidth={3}
              dot={{ r: 4, fill: "white" }}
            />
          ) : (
            <Bar
              isAnimationActive={false}
              name={unit}
              dataKey="value"
              fill={colors[color]}
              barSize={histogram ? undefined : 19}
            />
          )}
        </Chart>
      </ResponsiveContainer>
      <small className="axis">{axis}</small>
      <figcaption>{children}</figcaption>
      <details>
        <summary>View values</summary>
        <table>
          <thead>
            <tr>
              <th>{axis}</th>
              <th>{unit}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{value ?? "Withheld"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

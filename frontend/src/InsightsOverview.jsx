import { useState } from "react";
import {
  ComposedChart,
  ResponsiveContainer,
  Area,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  LabelList,
  Cell,
} from "recharts";
import { TargetGauge } from "./BudgetSummary";
import { Info, Download } from "lucide-react";
import data from "./data/projectInsights.json";

function Plot({ rows, field, title, subtitle, axis, city }) {
  const horizontal = field === "city";
  const category = { dataKey: field, type: "category", fontSize: 11 };
  const numeric = { type: "number", fontSize: 11 };
  return (
    <section className="card">
      <h3>{title}</h3>
      <p>{subtitle}</p>
      <ResponsiveContainer width="100%" height={horizontal ? 145 : 188}>
        <ComposedChart
          data={rows}
          layout={horizontal ? "vertical" : "horizontal"}
          margin={{ top: 8, right: horizontal ? 70 : 10 }}
        >
          <CartesianGrid stroke="var(--grid)" />
          <XAxis
            {...(horizontal ? numeric : category)}
            height={40}
            label={{ value: axis, position: "insideBottom", fontSize: 11 }}
          />
          <YAxis
            {...(horizontal ? category : numeric)}
            interval={0}
            width={horizontal ? 85 : 45}
            label={
              horizontal
                ? undefined
                : {
                    value: "kWh/day",
                    position: "insideLeft",
                    angle: -90,
                    style: { textAnchor: "middle" },
                    fontSize: 11,
                  }
            }
          />
          <Tooltip formatter={(value) => [value + " kWh/day", "Average"]} />
          {field === "month" ? (
            <Area
              fill="var(--research)"
              fillOpacity={0.12}
              dataKey="units"
              isAnimationActive={false}
              stroke="var(--research)"
              strokeWidth={2.5}
              dot={{ r: 2, fill: "var(--research)" }}
            />
          ) : (
            <Bar
              dataKey="units"
              fill="var(--research-bars)"
              maxBarSize={60}
              isAnimationActive={false}
            >
              {horizontal &&
                rows.map((row) => (
                  <Cell
                    key={row.city}
                    fill={!city || city === row.city ? "var(--research)" : "#747981"}
                  />
                ))}
              {horizontal && (
                <LabelList dataKey="units" position="right" fill="var(--chart-label, #eee)" fontSize={11} />
              )}
            </Bar>
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </section>
  );
}
export default function InsightsOverview({ coverage, result }) {
  const [city, setCity] = useState("");
  const [period, setPeriod] = useState("All months");
  const selected = data.cityConsumption.find((row) => row.city === city);
  const count = coverage?.rows.find((row) => row[0] === city)?.[2];
  const months = data.monthlyConsumption.filter(
    (_, i) =>
      period === "All months" ||
      data.seasonalConsumption[Math.floor(((i + 1) % 12) / 3)].season === period,
  );
  const csv = [
    ["Period or city", "Mean kWh per household-day", "Scope"],
    ...months.map((m) => [m.month, m.units, "All cities"]),
    ...data.seasonalConsumption.map((s) => [s.season, s.units, "All cities"]),
    ...data.cityConsumption.map((c) => [c.city, c.units, "All months"]),
  ]
    .map((row) => row.join(","))
    .join("\n");
  return (
    <div className="summary">
      <section className="card filters">
        <label>
          City comparison
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">All cities</option>
            {data.cityConsumption.map((c) => (
              <option key={c.city}>{c.city}</option>
            ))}
          </select>
        </label>
        <label>
          Monthly chart · all cities
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option>All months</option>
            {data.seasonalConsumption.map((s) => (
              <option key={s.season}>{s.season}</option>
            ))}
          </select>
        </label>
        <a
          className="download"
          download="consumption-summary.csv"
          href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
        >
          <Download size={15} /> Export CSV
        </a>
        <div>
          <strong>{count ?? data.dataset.analyzedHouseholds}</strong> households{" "}
          {count ? "in " + city : "in sample"}
        </div>
        <div className="personal">
          <small>Your target {result ? result.target_units + " kWh" : "—"}</small>
          <TargetGauge result={result} />
        </div>
      </section>
      <div className="charts">
        <Plot
          field="month"
          rows={months}
          title="Daily consumption"
          subtitle="Monthly mean per household-day · all cities"
          axis="Month"
        />
        <Plot
          field="season"
          rows={data.seasonalConsumption}
          title="Average seasonal profile"
          subtitle="Average electricity use across all sampled cities"
          axis="Season"
        />
      </div>
      <div className="analysis">
        <Plot
          field="city"
          rows={data.cityConsumption}
          title="Consumption by city"
          subtitle="Average daily use in the sample · all months"
          axis="Average consumption (kWh/day)"
          city={city}
        />
        <section className="card notes">
          <h3>
            <Info size={21} />
            What the data shows
          </h3>
          <p>
            {selected
              ? city +
                " averaged " +
                selected.units +
                " kWh/day in this sample. City means cover all months."
              : "Summer had the highest daily average. These homes cannot represent entire cities or all of Pakistan."}
          </p>
          <small>
            Date-specific readings, hourly profiles and whole-home appliance shares are unavailable.
            Explore AC data below.
          </small>
        </section>
      </div>
    </div>
  );
}

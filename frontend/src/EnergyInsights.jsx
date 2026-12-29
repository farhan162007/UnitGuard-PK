
import { Users, MapPin, Database, Zap } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, ResponsiveContainer,
  Cell, ReferenceLine
} from "recharts";
import insights from "./data/projectInsights.json";

function ConsumptionChart({ data, category }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey={category} fontSize={11} />
        <YAxis />
        <Tooltip />
        <Bar
          dataKey="units"
          name="Average daily kWh"
          fill="#16805b"
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

function EnergyInsights() {
  const data = insights.dataset;

  const stats = [
    { label: "Analyzed households", value: data.analyzedHouseholds, icon: Users },
    { label: "Pakistani cities", value: data.cities, icon: MapPin },
    { label: "Valid daily records", value: data.validDailyRecords.toLocaleString(), icon: Database },
    { label: "Average daily usage", value: `${data.averageDailyUnits} kWh`, icon: Zap }
  ];

  return (
    <>
      <section className="page-intro">
        <span className="eyebrow">DATA SCIENCE & RESEARCH</span>
        <h2>Energy Insights</h2>
        <p>
          Explore electricity consumption patterns from the
          LUMS residential energy dataset.
        </p>
      </section>

      <div className="metric-grid">
        {stats.map(({ label, value, icon: Icon }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon"><Icon size={21} /></div>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <section className="card">
        <h3>Monthly Consumption Trends</h3>
        <p className="description">
          Average daily electricity consumption by month (kWh).
        </p>

        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={insights.monthlyConsumption}>
            <defs>
              <linearGradient id="energyFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#16805b" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#16805b" stopOpacity={0.03} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />

            <Area
              dataKey="units"
              name="Average daily kWh"
              stroke="#16805b"
              strokeWidth={3}
              fill="url(#energyFill)"
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>

        <p className="insight-note">
          June has the highest average daily consumption
          in the analyzed dataset.
        </p>
      </section>

      <div className="dashboard-grid">
        <section className="card">
          <h3>Consumption by City</h3>
          <ConsumptionChart
            data={insights.cityConsumption}
            category="city"
          />
          <p className="description">
            Lahore has the highest average among the sampled cities.
          </p>
        </section>

        <section className="card">
          <h3>Seasonal Consumption</h3>
          <ConsumptionChart
            data={insights.seasonalConsumption}
            category="season"
          />
          <p className="description">
            Summer has the highest average daily electricity usage.
          </p>
        </section>
      </div>

      <section className="card">
        <h3>Factors Associated with Consumption</h3>

        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={insights.correlations} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" domain={[-1, 1]} />
            <YAxis
              type="category"
              dataKey="factor"
              width={110}
              fontSize={12}
            />
            <Tooltip />
            <ReferenceLine x={0} stroke="#64748b" />

            <Bar dataKey="correlation" name="Correlation">
              {insights.correlations.map(item => (
                <Cell
                  key={item.factor}
                  fill={item.correlation >= 0 ? "#16805b" : "#d97706"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <p className="description">
          Correlation measures association and does not establish
          causation. These findings describe the analyzed sample,
          not all Pakistani households.
        </p>
      </section>

      <section className="card">
        <h3>Dataset Information</h3>
        <p>{data.name}</p>
        <p>
          {data.totalDailyRecords.toLocaleString()} original daily
          records and {data.validDailyRecords.toLocaleString()} valid
          daily records used for analysis.
        </p>

        <a
          href="https://lei.lums.edu.pk/datasets/residential-energy-and-weather-data-pakistan.html"
          target="_blank"
          rel="noreferrer"
        >
          View original LUMS dataset
        </a>
      </section>
    </>
  );
}

export default EnergyInsights;

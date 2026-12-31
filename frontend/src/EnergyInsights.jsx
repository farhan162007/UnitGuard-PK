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
import insights from "./data/projectInsights.json";
import research from "./data/research.json";

const local = Object.values(
  import.meta.glob("./data/localResearch.json", { eager: true, import: "default" }),
)[0];
const tabs = ["Sample", "Daily use", "Seasons", "Cities", "Relationships", "Air conditioning"];
const colors = ["#376c8c", "#b54e32", "#33785e", "#976515"];
const daily = "kWh / day";

function Figure({ title, rows, unit = daily, trend, children, color = 0 }) {
  const [large, setLarge] = useState(false);
  const data = rows.map(([label, value]) => ({ label, value }));
  const csv = [["Group", unit], ...rows].map((row) => row.join(",")).join("\n");
  const signed = unit === "Correlation";
  const Chart = trend ? AreaChart : BarChart;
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
        height={(large ? 1.65 : 1) * (trend ? 290 : Math.max(145, rows.length * 41 + 45))}
      >
        <Chart
          data={data}
          layout={trend ? "horizontal" : "vertical"}
          margin={{ right: 16, top: 8 }}
        >
          <CartesianGrid stroke="#dbe4e0" horizontal={trend} vertical={!trend} />
          {trend ? (
            <XAxis dataKey="label" />
          ) : (
            <XAxis type="number" domain={signed ? [-1, 1] : [0, "auto"]} />
          )}
          {trend ? (
            <YAxis width={35} />
          ) : (
            <YAxis dataKey="label" type="category" width={115} interval={0} />
          )}
          {signed && <ReferenceLine x={0} stroke="#153e46" />}
          <Tooltip cursor={{ fill: "#eef3ee" }} />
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
              barSize={19}
            />
          )}
        </Chart>
      </ResponsiveContainer>
      <figcaption>{children}</figcaption>
      <details>
        <summary>View values</summary>
        <table>
          <thead>
            <tr>
              <th>Group</th>
              <th>{unit}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

function LocalAnalysis() {
  const options = Object.keys(local);
  const [key, setKey] = useState(options[0]);
  const { rows, unit, note } = local[key];
  const highest = rows.reduce((a, b) => (a[1] > b[1] ? a : b));
  return (
    <>
      <label>
        Local analysis
        <select value={key} onChange={(e) => setKey(e.target.value)}>
          {options.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <Figure rows={rows} title={key} unit={unit}>
        {note} Highest displayed value in {highest[0]} ({highest[1]} {unit}). Small groups are
        omitted.
      </Figure>
    </>
  );
}

export default function EnergyInsights({ active }) {
  const [tab, setTab] = useState(tabs[0]);
  const [city, setCity] = useState("Lahore");
  const [season, setSeason] = useState("All months");
  const [group, setGroup] = useState("All factors");
  const d = insights.dataset;
  const r = research;
  const seasons = ["Winter", "Spring", "Summer", "Autumn"];
  const months = insights.monthlyConsumption.filter(
    (_, i) => season === "All months" || seasons[Math.floor(((i + 1) % 12) / 3)] === season,
  );
  const cityMean = insights.cityConsumption.find((item) => item.city === city).units;
  const factors = insights.correlations.filter(({ factor }) => {
    const weather = ["Temperature", "Humidity"].includes(factor);
    return group === "All factors" || (group === "Weather" ? weather : !weather);
  });
  if (!active) return null;
  return (
    <>
      <section className="page-intro">
        <span className="eyebrow">LUMS · Residential Energy and Weather Data</span>
        <h2>Energy Insights</h2>
        <p>
          Explore {d.validDailyRecords.toLocaleString()} days of readings across{" "}
          {d.analyzedHouseholds} homes in {d.cities} cities. These households do not represent all
          of Pakistan.
        </p>
      </section>
      <nav aria-label="Research topics" className="topics">
        {[...tabs, ...(local ? ["Local data"] : [])].map((name) => (
          <button key={name} aria-pressed={name === tab} onClick={() => setTab(name)}>
            {name}
          </button>
        ))}
      </nav>
      <section className="card research">
        {tab === "Sample" && (
          <div className="split">
            <Figure title="From readings to usable days" rows={r.audit} unit="Household-days">
              Each bar narrows the sample. Missing minutes excluded more days than zero use. Gaps
              can make a day look artificially cheap.
            </Figure>
            <aside>
              <span className="eyebrow">Sample size</span>
              <h3>
                {d.originalHouseholds} homes → {d.analyzedHouseholds} eligible
              </h3>
              <p>
                One record covers one home for one day. Repeated days give us many readings from a
                small number of homes.
              </p>
              <p>
                Cleaning removed duplicate files, then required 1,440 valid minutes, no negative
                readings and positive daily use. The cause of {r.zeroDays} zero days was uncertain.
              </p>
              <details>
                <summary>Weather and missing values</summary>
                <p>
                  {r.weatherDays.toLocaleString()} complete city-days of weather matched by date and
                  city. One home lacked {r.missingFeatures} numeric characteristics. Unknown values
                  were left missing, since zero would mean something different.
                </p>
              </details>
              <a href="https://lei.lums.edu.pk/datasets/residential-energy-and-weather-data-pakistan.html">
                Visit LUMS dataset ↗
              </a>
            </aside>
          </div>
        )}
        {tab === "Daily use" && (
          <div className="split">
            <Figure title="What counts as a typical day?" rows={r.distribution}>
              Half the readings fall between the lower and upper quartiles. High-use days pull the
              daily mean above the median, so compare both when setting a target.
            </Figure>
            <aside>
              <h3>Why two averages?</h3>
              <p>
                The daily mean divides total units by recorded days. The household mean gives each
                home equal weight, even with fewer readings. The median is the middle reading when
                sorted.
              </p>
              <details open>
                <summary>Distribution and outliers</summary>
                <p>
                  The distribution describes how readings spread out. Here the long tail is on the
                  high side, reaching {r.maximum} kWh. Standard deviation, a measure of spread
                  around the mean, was {r.standardDeviation} kWh. Unusually distant readings
                  (outliers) were kept because they could be real.
                </p>
              </details>
            </aside>
          </div>
        )}
        {tab === "Seasons" && (
          <>
            <label>
              Months to show
              <select value={season} onChange={(e) => setSeason(e.target.value)}>
                {["All months", ...seasons].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <Figure
              title="Monthly daily averages"
              rows={months.map((m) => [m.month, m.units])}
              trend={season === "All months"}
            >
              Each value averages days within that month across the sample. Across the year June
              ranks highest and February lowest. Check your own hot-month bills before raising a
              target.
            </Figure>
            <Figure
              title="All four seasons"
              color={1}
              rows={insights.seasonalConsumption.map((s) => [s.season, s.units])}
            >
              Compare daily means for three-month groups starting in December, March, June and
              September. Summer exceeds winter. Cooling could contribute, but this comparison cannot
              isolate its effect or predict next summer.
            </Figure>
          </>
        )}
        {tab === "Cities" && (
          <div className="split">
            <Figure
              title="City sample averages"
              rows={insights.cityConsumption.map((c) => [c.city, c.units])}
            >
              Longer bars mean higher daily use. Lahore leads this sample and Skardu has the lowest
              mean. Differences in the homes sampled can affect rankings.
            </Figure>
            <aside>
              <label>
                Compare with the sample
                <select value={city} onChange={(e) => setCity(e.target.value)}>
                  {insights.cityConsumption.map((c) => (
                    <option key={c.city}>{c.city}</option>
                  ))}
                </select>
              </label>
              <h3>{cityMean.toFixed(2)} kWh/day</h3>
              <p>
                {city} is {Math.abs(cityMean - d.averageDailyUnits).toFixed(2)} kWh{" "}
                {cityMean > d.averageDailyUnits ? "above" : "below"} the daily sample mean. Use your
                own readings for planning. These figures have no official city-wide status.
              </p>
            </aside>
          </div>
        )}
        {tab === "Relationships" && (
          <>
            <label>
              Factors
              <select value={group} onChange={(e) => setGroup(e.target.value)}>
                <option>All factors</option>
                <option>Weather</option>
                <option>Household</option>
              </select>
            </label>
            <Figure
              title="Links with daily electricity use"
              unit="Correlation"
              color={2}
              rows={factors.map((f) => [f.factor, f.correlation])}
            >
              Right of zero means higher values tend to go together. Left means they move in
              opposite directions. Near zero suggests little straight-line relationship. Values
              range from −1 to +1.
            </Figure>
            <p>
              Temperature shows the strongest link overall, followed by AC count. Humidity and
              resident count show little linear association. Homes with no AC averaged {r.noAC}{" "}
              kWh/day. Some AC groups had few homes.
            </p>
            <p className="insight-note">
              Correlation cannot prove cause. For instance, larger homes may also own more
              appliances. Check actual appliance use before choosing what to cut.
            </p>
          </>
        )}
        {tab === "Air conditioning" && (
          <>
            <p>
              {r.channels} separate AC channels across {r.channelHomes} homes. Each channel measures
              one circuit. The audit excluded {r.combined} mixed channels and could not verify
              individual tonnage.
            </p>
            <div className="split">
              <Figure title="Preparing AC readings" rows={r.acRecords} unit="Channel-days">
                Read down to see losses at each step. Complete days covered {r.completeHomes} homes.
                Checks and the need for recent history left {insights.acModel.households} for
                prediction, limiting coverage.
              </Figure>
              <Figure title="Complete AC days" color={1} rows={r.acUsage}>
                The mean far exceeds the midpoint of sorted readings. High-use days raise the
                average. All {r.acZeros} complete zero days were kept because an AC can stay off.
                Use your own history for a forecast.
              </Figure>
            </div>
          </>
        )}
        {tab === "Local data" && <LocalAnalysis />}
      </section>
    </>
  );
}

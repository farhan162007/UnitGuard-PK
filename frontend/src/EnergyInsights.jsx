import { useState } from "react";
import { ArrowDown, RotateCcw, FileChartColumn } from "lucide-react";
import data from "./data/projectInsights.json";
import r from "./data/research.json";
import { Figure } from "./Figure";
const local =
  Object.values(
    import.meta.glob("./data/localResearch.json", { eager: true, import: "default" }),
  )[0] ?? {};
import "./Insights.css";

const d = data.dataset;
const seasons = ["Winter", "Spring", "Summer", "Autumn"];
const factors = data.correlations.map((row) => row.factor);
const perspectives = [
  "Month",
  "Season",
  "City",
  "Daily distribution",
  "Distribution of home means",
  ...factors,
  "Correlation matrix",
  "AC consumption",
  "AC channels by city",
  "AC distribution",
  "Baseline by elapsed day",
];
const cities = data.cityConsumption.map((c) => c.city);
const fmt = (n) => n.toLocaleString("en-US");

function Missing({ file = "ml_candidate_dataset", children }) {
  return (
    <div className="missing">
      <FileChartColumn size={21} />
      <div>
        <b>Local aggregates needed</b>
        <p>
          {children} Run <code>python scripts/export_insights.py</code> with{" "}
          <code>data/processed/{file}.csv</code>, then restart Vite. Groups with fewer than five
          homes stay hidden.
        </p>
      </div>
    </div>
  );
}

function Spread({ box }) {
  const [low, q1, mid, q3, high] = box ?? [
    null,
    r.distribution[0][1],
    d.medianDailyUnits,
    r.distribution[4][1],
    null,
  ];
  const pct = (x) => (100 * (x - (low ?? 0))) / ((high ?? q3) - (low ?? 0) || 1) + "%";
  return (
    <div className="spread">
      <h3>
        {box ? "Box plot" : "Middle half of daily use"} <small>kWh</small>
      </h3>
      <div className="box" aria-hidden="true">
        {box && <div className="whisker" />}
        <div className="iqr" style={{ left: pct(q1), right: `calc(100% - ${pct(q3)})` }} />
        <div className="mid" style={{ left: pct(mid) }} />
      </div>
      <div className="row">
        {[low, q1, mid, q3, high].map(
          (n, i) =>
            n != null && (
              <small key={i}>
                {["Lower whisker", "Lower quarter", "Median", "Upper quarter", "Upper whisker"][i]}{" "}
                <b>{n}</b>
              </small>
            ),
        )}
      </div>
      <p>
        The coloured span holds the middle 50% of readings. The mark shows the middle reading after
        sorting.{" "}
        {box
          ? "Whiskers reach the furthest readings within 1.5 box widths of each edge. More distant values are outliers."
          : "Only the quartiles are shown. Whiskers require the local distribution."}
      </p>
    </div>
  );
}

function Distribution({ name }) {
  const chart = local[name];
  const ac = name === "AC distribution";

  const rows = chart?.rows.filter((row) => row[1] > 0);
  const peak = rows?.length ? rows.reduce((a, b) => (a[1] > b[1] ? a : b)) : null;
  return (
    <>
      {chart ? (
        <Figure
          title={name}
          rows={chart.rows}
          unit={chart.unit}
          histogram
          axis="Daily kWh per band"
        >
          {chart.note}{" "}
          {peak && (
            <>
              The tallest visible band is {peak[0]} kWh with {fmt(peak[1])} observations.
            </>
          )}{" "}
          A histogram counts readings in each range. Taller bars show common values. Open the table
          to distinguish hidden counts from zeros.
        </Figure>
      ) : (
        <Missing file={ac ? "ac_ml_candidate_dataset" : undefined}>
          The histogram and whiskers need complete readings.
        </Missing>
      )}
      {chart && <Spread box={chart?.box} />}
      {!ac && (
        <Figure title="Two ways to average" rows={r.distribution.slice(2, 4)} color={2}>
          The mean divides the sum by the number of observations. Weighting each home equally gives
          a lower figure than weighting each recorded day equally. Coverage varies across homes.
        </Figure>
      )}
      {ac && (
        <p>
          Air conditioners can stay switched off. The analysis kept {r.acZeros} complete zero-use
          days and unusually high readings. Check your own usage before budgeting.
        </p>
      )}
    </>
  );
}

function Matrix() {
  const labels = ["Daily use", ...factors];
  const full = !!local["Links with Daily use"];
  const [selected, setSelected] = useState("Daily use");
  const [group, setGroup] = useState("All factors");
  const subset = data.correlations.filter(
    ({ factor }) =>
      group === "All factors" ||
      (group === "Weather") === ["Temperature", "Humidity"].includes(factor),
  );
  const rows = full ? labels : ["Daily use"];
  function value(a, b) {
    if (full) return local["Links with " + a]?.rows.find((row) => row[0] === b)?.[1];
    return b === "Daily use" ? 1 : data.correlations.find((row) => row.factor === b).correlation;
  }
  const csv = [["Factor", ...rows], ...labels.map((b) => [b, ...rows.map((a) => value(a, b))])]
    .map((row) => row.join(","))
    .join("\n");
  return (
    <>
      <div className="row">
        <h3>Correlation heatmap</h3>
        <a download="correlations.csv" href={"data:text/csv," + encodeURIComponent(csv)}>
          CSV
        </a>
      </div>
      {full && (
        <label>
          Focus variable
          <select value={selected} onChange={(e) => setSelected(e.target.value)}>
            {labels.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
      )}
      <table className={"matrix " + (full ? "full" : "")}>
        <thead>
          <tr>
            <th>Factor</th>
            {rows.map((a, i) => (
              <th key={a} title={a}>
                {full ? i + 1 : a}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((b, i) => (
            <tr key={b}>
              <th>
                {full && i + 1 + ". "}
                {b}
              </th>
              {rows.map((a) => {
                const n = value(a, b);
                return (
                  <td
                    key={a}
                    data-focused={selected === a}
                    title={a + " × " + b + " · " + (n ?? "Unavailable")}
                    style={{
                      backgroundColor:
                        n == null
                          ? "#eee"
                          : `rgba(${n < 0 ? "217,104,73" : "34,155,138"},${Math.abs(n) * 0.6 + 0.07})`,
                    }}
                  >
                    {n ?? "—"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Read across a row to compare factors. Positive values move together. Negative values move in
        opposite directions. Zero means little linear association. Each variable correlates with
        itself at 1. Missing pairs appear as a dash.
      </p>
      <label>
        Compare daily-use links
        <select value={group} onChange={(e) => setGroup(e.target.value)}>
          <option>All factors</option>
          <option>Weather</option>
          <option>Household</option>
        </select>
      </label>
      <Figure
        title="Association with daily kWh"
        rows={subset.map((f) => [f.factor, f.correlation])}
        unit="Correlation"
        axis="Factor"
      >
        The longest bar in this selection is {subset[0].factor.toLowerCase()}. Length shows the
        strength of a linear link. Signs give its direction. Shared characteristics can affect both
        variables.
      </Figure>
      {!full && (
        <Missing>
          Only daily-use correlations are documented. The full nine-variable matrix requires local
          data.
        </Missing>
      )}
    </>
  );
}

function Relationship({ name }) {
  const series = local[name];
  const [measure, setMeasure] = useState("Mean");
  const idx = ["", "Mean", "Median", "Homes"].indexOf(measure);
  const rows = series?.rows.map((row) => [row[0], row[idx]]);
  const peak = rows?.reduce((a, b) => (a[1] > b[1] ? a : b));
  const coefficient = data.correlations.find((row) => row.factor === name).correlation;
  return (
    <>
      <div className="association">
        <h3>{name} and daily use</h3>
        <b className="display">
          {coefficient > 0 ? "+" : ""}
          {coefficient.toFixed(3)}
        </b>
        <div className="spectrum">
          <span style={{ left: (1 + coefficient) * 50 + "%" }} />
        </div>
        <div className="row">
          <small>−1 · Opposite</small>
          <small>0</small>
          <small>+1 · Together</small>
        </div>
        <p>
          {Math.abs(coefficient) < 0.1
            ? "There is little straight-line association in this sample."
            : "Higher values tend to accompany higher daily use in the sample."}{" "}
          This coefficient is unitless. It cannot tell us how many units an appliance will save.
        </p>
      </div>
      {series ? (
        <>
          <label>
            Group measure
            <select value={measure} onChange={(e) => setMeasure(e.target.value)}>
              <option>Mean</option>
              <option>Median</option>
              <option>Homes</option>
            </select>
          </label>
          <Figure
            title={measure === "Homes" ? "Homes represented" : "Daily use by " + name.toLowerCase()}
            unit={measure === "Homes" ? "Homes" : "kWh/day"}
            rows={rows}
            axis={name}
            color={2}
          >
            {series.note} Highest visible {measure.toLowerCase()} value in group {peak[0]} (
            {peak[1]}). A home can occur in multiple weather ranges.
          </Figure>
        </>
      ) : (
        <Missing>
          Grouped means, medians and sample sizes are unavailable for this variable. The coefficient
          above comes from notebook 03.
        </Missing>
      )}
    </>
  );
}

function Explorer({ active }) {
  const [name, setName] = useState("Month");
  const [resetId, setResetId] = useState(0);
  const [season, setSeason] = useState("All months");
  const [chosen, setChosen] = useState(cities);
  const [month, setMonth] = useState("Jun");
  const months = data.monthlyConsumption.filter(
    (_, i) => season === "All months" || seasons[Math.floor(((i + 1) % 12) / 3)] === season,
  );
  const options = {
    Month: months.map((m) => [m.month, m.units]),
    Season: data.seasonalConsumption.map((s) => [s.season, s.units]),
    City: data.cityConsumption.filter((c) => chosen.includes(c.city)).map((c) => [c.city, c.units]),
    "AC channels by city": r.acCities,
    "AC consumption": r.acUsage,
    "Baseline by elapsed day": local[name]?.rows,
  };
  const rows = options[name];
  const titles = {
    Month: "Monthly daily averages",
    Season: "Daily use across seasons",
    City: "Daily use by city",
    "AC channels by city": "Standalone AC channels",
    "AC consumption": "Daily AC use per channel",
    "Baseline by elapsed day": "Forecast error by completed day",
  };
  const captions = {
    Month:
      "Each value averages household-days within a month. June leads the full year. Check your own bills before choosing a summer target.",
    Season:
      "Three-month groups start in December, March, June and September. Summer use was about 2.44 times winter use. Cooling might contribute, but these averages cannot isolate its effect.",
    City: "Each bar averages recorded days from sampled homes. These are not official city statistics. Use your own meter to set a target.",
    "AC channels by city":
      "These counts describe metering coverage. Skardu had no standalone AC channels here. That tells us nothing about city-wide ownership.",
    "AC consumption":
      "A few high-use days can lift the mean well above the median. These are complete channel-days. Tonnage was not verified.",
    "Baseline by elapsed day":
      "Each value averages absolute errors at that checkpoint across all generated examples, including training data. Longer cycles contribute more late checkpoints. This is not a held-out score.",
  };
  const metric =
    name === "AC channels by city"
      ? "Channels"
      : name === "Baseline by elapsed day"
        ? "MAE (kWh)"
        : "kWh/day";
  const sorted = rows?.slice().sort((a, b) => b[1] - a[1]);
  const selected = months.find((m) => m.month === month) ?? months[0];
  const high = sorted?.[0],
    low = sorted?.at(-1);
  if (!active) return null;
  return (
    <section id="explorer" className="card explorer">
      <div className="row">
        <h3>Analysis explorer</h3>
        <button
          className="text-button"
          onClick={() => {
            setResetId((n) => n + 1);
            setChosen(cities);
            setSeason("All months");
            setMonth("Jun");
            setName("Month");
          }}
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>
      <div className="split">
        <aside>
          <label>
            Explore by
            <select value={name} onChange={(e) => setName(e.target.value)}>
              {perspectives.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {name === "Month" && (
            <>
              <label>
                Months to show
                <select
                  value={season}
                  onChange={(e) => {
                    setSeason(e.target.value);
                    setMonth("");
                  }}
                >
                  {["All months", ...seasons].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Focus month
                <select value={selected.month} onChange={(e) => setMonth(e.target.value)}>
                  {months.map((m) => (
                    <option key={m.month}>{m.month}</option>
                  ))}
                </select>
              </label>
              <h4>
                {selected.month} · {selected.units.toFixed(2)} kWh/day
              </h4>
              <p>
                {Math.abs(selected.units - d.averageDailyUnits).toFixed(2)} kWh{" "}
                {selected.units > d.averageDailyUnits ? "above" : "below"} the overall daily mean.
              </p>
            </>
          )}
          {name === "City" && (
            <fieldset>
              <legend>Compare cities</legend>
              {cities.map((city) => (
                <label className="checkbox-label" key={city}>
                  <input
                    type="checkbox"
                    checked={chosen.includes(city)}
                    disabled={chosen.length === 1 && chosen[0] === city}
                    onChange={(e) =>
                      setChosen(
                        e.target.checked ? [...chosen, city] : chosen.filter((x) => x !== city),
                      )
                    }
                  />
                  {city}
                </label>
              ))}
              <p>Monthly and city figures are separate summaries.</p>
            </fieldset>
          )}
          {high && (
            <div className="highlight">
              <small>
                {high === low ? "Selected" : "Highest shown"} · {high[0]}
              </small>
              <strong>
                {high[1]} <small>{metric}</small>
              </strong>
              {high !== low && (
                <p>
                  Lowest · {low[0]} ({low[1]} {metric})
                </p>
              )}
              {name === "City" && (
                <p>Across all sampled days the mean was {d.averageDailyUnits} kWh/day.</p>
              )}
            </div>
          )}
          {factors.includes(name) || name === "Correlation matrix" ? (
            <p>
              Temperature had the strongest positive association, followed by AC count. Homes with
              no AC averaged {r.noAC} kWh/day. Some ownership groups were small.{" "}
              <b>Correlation cannot prove cause.</b>
            </p>
          ) : null}
          {name.includes("distribution") || name.includes("Distribution") ? (
            <p>
              A distribution shows how common different amounts are. Large readings were retained
              because they could reflect genuine use.
            </p>
          ) : null}
        </aside>
        <div className="plot" key={resetId}>
          {rows ? (
            <Figure
              key={name}
              title={titles[name]}
              unit={metric}
              trend={
                (name === "Month" && season === "All months") || name === "Baseline by elapsed day"
              }
              rows={rows}
              color={name === "Season" ? 1 : name === "AC consumption" ? 2 : 0}
              axis={
                name === "AC consumption"
                  ? "Statistic"
                  : name === "AC channels by city"
                    ? "City"
                    : name === "Baseline by elapsed day"
                      ? "Completed days"
                      : name
              }
            >
              {captions[name]}
            </Figure>
          ) : name === "Baseline by elapsed day" ? (
            <Missing file="billing_cycle_features">
              Day-by-day errors require notebook 04. The overall preliminary MAE was{" "}
              {r.preliminary[0]} kWh.
            </Missing>
          ) : factors.includes(name) ? (
            <Relationship key={name} name={name} />
          ) : name === "Correlation matrix" ? (
            <Matrix />
          ) : (
            <Distribution key={name} name={name} />
          )}
          {name === "City" && local["City coverage"] && (
            <details>
              <summary>Available city sample sizes</summary>
              {local["City coverage"].rows
                .filter(([city]) => chosen.includes(city))
                .map(([city, count, homes]) => (
                  <p key={city}>
                    {city} · {homes} homes · {count} days
                  </p>
                ))}
            </details>
          )}
        </div>
      </div>
    </section>
  );
}

export default function EnergyInsights({ active }) {
  const [audit, setAudit] = useState("Daily records");
  const [unit, setUnit] = useState("Records");
  const checks = { "Daily records": r.audit, "Quality flags": r.checks, "File audit": r.files };
  const acRows = r.acRecords.map(([label, n]) => [
    label,
    unit === "Records" ? n : Number(((n / r.acRecords[0][1]) * 100).toFixed(2)),
  ]);
  return (
    <>
      <section className="page-intro">
        <span className="eyebrow">LUMS · Residential Energy and Weather Data</span>
        <h2>
          Energy <em>Insights</em>
        </h2>
        <p>
          Explore {fmt(d.validDailyRecords)} household-days from {d.analyzedHouseholds} homes in{" "}
          {d.cities} cities. This sample cannot represent all of Pakistan.
        </p>
      </section>
      <nav className="topics" aria-label="Research sections">
        {[
          ["explorer", "Explorer"],
          ["quality", "Data quality"],
          ["daily", "Daily use"],
          ["cooling", "Air conditioning"],
        ].map(([id, title]) => (
          <a key={id} href={"#" + id}>
            {title} <ArrowDown size={14} />
          </a>
        ))}
      </nav>
      <Explorer active={active} />
      {active && (
        <>
          <section id="quality" className="study">
            <h3 className="display">
              Which readings <em>count?</em>
            </h3>
            <div className="split">
              <div>
                <label>
                  Cleaning stage
                  <select value={audit} onChange={(e) => setAudit(e.target.value)}>
                    {Object.keys(checks).map((key) => (
                      <option key={key}>{key}</option>
                    ))}
                  </select>
                </label>
                <p>
                  {audit === "File audit"
                    ? "Ten byte-identical copies were removed from the count. Each unique file represents one home. Two homes had no eligible days."
                    : audit === "Daily records"
                      ? "A complete day needs 1,440 valid minutes. Zero-use days of uncertain origin and negative readings were excluded."
                      : "The flags can overlap. Do not add them. Missing readings cannot safely be treated as zero."}
                </p>
                <details>
                  <summary>How data was joined</summary>
                  <p>
                    Minute power readings in kW were divided by 60 and summed to estimate kWh.
                    Weather matched by city and date across {fmt(r.weatherDays)} city-days. One home
                    lacked {r.missingFeatures} numerical characteristics. Those values stayed
                    missing.
                  </p>
                </details>
                <a href="https://lei.lums.edu.pk/datasets/residential-energy-and-weather-data-pakistan.html">
                  LUMS dataset ↗
                </a>
              </div>
              <Figure
                title={audit}
                rows={checks[audit]}
                color={2}
                unit={audit === "File audit" ? "Files / homes" : "Household-days"}
                axis="Check"
              >
                {audit === "Quality flags"
                  ? "Incomplete days were the largest issue. No negative days or duplicate household dates were reported."
                  : "Shorter bars show the sample narrowing. Many days from one home do not count as independent households."}
              </Figure>
            </div>
          </section>
          <section id="daily" className="study">
            <h3 className="display">
              What is a <em>typical day?</em>
            </h3>
            <div className="split">
              <div>
                <p>
                  High-use days pull the mean of {d.averageDailyUnits} kWh above the median of{" "}
                  {d.medianDailyUnits.toFixed(2)} kWh. Use both when setting a budget.
                </p>
                <p>
                  Standard deviation measures spread around the mean. Here it was{" "}
                  {r.standardDeviation} kWh. The largest day reached {r.maximum} kWh. Extreme values
                  may be genuine.
                </p>
              </div>
              <Spread />
            </div>
          </section>
          <section id="cooling" className="study">
            <h3 className="display">
              Inside the <em>AC sample</em>
            </h3>
            <div className="split">
              <div>
                <label>
                  Display
                  <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                    <option>Records</option>
                    <option>Retention</option>
                  </select>
                </label>
                <p>
                  {r.channels} standalone channels covered {r.channelHomes} homes. The audit
                  excluded {r.combined} mixed channels. Complete days covered {r.completeHomes}{" "}
                  homes and the final model covered {data.acModel.households}.
                </p>
                <details>
                  <summary>Missing minutes in the example channel</summary>
                  <p>
                    In one inspected channel, {fmt(r.acSample[1])} of {fmt(r.acSample[0])} readings
                    were missing. Recorded power averaged {r.acSample[2]} kW and peaked at{" "}
                    {r.acSample[3].toFixed(6)} kW. This example cannot describe the entire AC
                    sample.
                  </p>
                </details>
              </div>
              <Figure
                title="From channel-days to training candidates"
                unit={unit === "Records" ? "Channel-days" : "% of original days"}
                axis="Processing stage"
                color={1}
                rows={acRows}
              >
                Each bar uses the same starting population. Incomplete days account for the biggest
                loss. Later checks require valid household use and recent history, limiting which
                homes are covered.
              </Figure>
            </div>
          </section>
        </>
      )}
    </>
  );
}

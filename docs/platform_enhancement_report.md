# UnitGuard PK platform enhancement

## Dynamic budget and branding revision

This refinement starts from `v2.0-platform` at `1c6afb3`. The sidebar and favicon share the supplied PNG without image edits. Permanent navigation remains red. Only budget components use neutral, emerald and warning red states. Amber marks targets and protected controls. The gauge measures units used against the target. The segmented indicator tracks elapsed days.

`BudgetSummary.jsx` reuses the API status mapping in `billing.js`. Empty readings, a pending assessment and failed requests leave no prior forecast. Estimates and optimized outcomes use independent status scopes. Historical charts use fixed research colours and the overview CSV identifies the scope of each series. The three aggregate files, backend, scientific methods, models, dependencies and deployment configuration are unchanged.

### Current checks

- `python -m pytest -q` passed 244 tests. In `frontend`, `node --test` passed 12 including five new budget regressions. Lint and production build passed.
- Chromium checked six sections at 1440, 1344, 1280, 1024, 768, 390 and 320 px. Cases included neutral, Green, Red, exact target, cycle end, pending, reset, invalid readings, loading and failures. Verified stable navigation styles and the original logo checksum. Corrected a wrapping gauge percentage and overlong chart ticks.
- Tested 130 catalogue specifications, 16 categories, independent rows, quantities, locks, both strategies, feasible and infeasible reports, 18 analytics views, CSV, model comparisons and predictions. Mocked generation covered streamed Markdown, cancellation, retry, safe rendering and sources. No live Groq call or production deployment.
- Docker verification used only the local engine. The first attempts exhausted its storage. After clearing temporary cache and two untagged prior test images, the build and container checks passed for the static assets, logo checksum, API, catalogue, models, planner, retrieval and missing-key responses.

## Original scope and review boundary

The clean task branch `work` started at `3d577a1`, verified against the fetched `enhancement/platform-improvements` tip and the commit behind `v1.0-submitted`. Review changes against that enhancement branch. The original history, team credits, models, datasets and evaluation methods are preserved. No merge, submission, Render change or deployment was performed.

## Earlier frontend revision

Work continued from the verified draft PR #22 head `ad6cd55` on `review/unitguard-platform`, based on `enhancement/platform-improvements`. The three final reference screens supersede the earlier light interface. The backend, model files, API contracts, training results and aggregate export are unchanged in this revision.

### Design and typography

At 1344 × 756 the layout uses a 225 px fixed sidebar, 46 px header, 22 px horizontal inset, 9 px panel corners and narrow gutters. Navigation collapses on smaller screens. The same navigation appears on every page, including AI Assistant. Keyboard focus is visible. Text, icons and solid or dashed lines distinguish states and forecast phases.

| Role | CSS colours |
|---|---|
| Canvas, navigation, panels, raised surfaces | #0C0D0F, #131417, #18191D, #212225 |
| Borders and grid | #303134, #2A2B2E |
| Primary and supporting text | #EDEDEE, #B0B0B5 |
| Brand, neutral, within budget, above budget and target | #BD2026, #B2B6C1, #29C69C, #FF6268, #F6C354 |

The reference images had no embedded font identifiers or accessible pixel files for sampling. Colours were matched visually. Roboto Slab provides the slab serifs and sturdy numerals, while Inter matches the compact labels and controls. The locally served Latin variable fonts use `@fontsource-variable/roboto-slab` (Apache 2.0) and `@fontsource-variable/inter` (SIL OFL 1.1). They replace the previous three font packages. See `frontend/public/font-licenses.txt`. No additional chart or backend dependencies.

- **Dashboard** starts without preloaded readings. The API supplies the assessment and ML estimate. The single reading anchors a straight estimated history and a dashed baseline projection. Compare retains the bar comparison. Reset readings and the reading guide are below the compact form.
- **Appliance Planner** is a separate destination sharing the assessment. Select an appliance name to edit or remove it. Add appliance opens category, specification, current hours, minimum, quantity, watts and essential controls. All plans start empty. Sliders preview the hours you choose. The preview uses the higher of selected use and historical average, protecting any unlisted use. Generate plan replaces manual hours with API recommendations and a detailed report. The UI defaults to Balanced and the omitted API strategy remains Minimum Hours.
- **Energy Insights** uses `InsightsOverview.jsx` with notebook 03 monthly daily means, seasonal means and city means from `projectInsights.json`. The season control filters the monthly line. The city selector highlights its full-period bar. Counts refer to the 57 eligible homes unless local coverage supports a city count. Dated readings, hourly profiles and whole-home appliance shares are unavailable in the saved summaries and exporter. AC channel data cannot establish such shares. The explorer and educational sections follow.

### Earlier verification

- Chromium rendered all six pages locally through `production:production_app` on port 3000. Compared the first three visually against the references at 1344 × 756. Corrected summary height, chart callouts, axis contrast and slider tracks. All six pages also fit 768, 390 and 320 px widths without page overflow.
- Checked Green, Red, Pending, cycle end, Compare, both strategies, locked refrigerator, minimum hours, infeasibility, custom watts and quantity, city and season controls and ML comparison. A mocked provider verified progressive Markdown, cancellation, retry, sources and blocked unsafe markup. An initial connection attempt preceded server readiness. Retesting after readiness passed.
- `python -m pytest -q` passed 238 tests. Frontend lint, all 3 Node tests and production build passed. No new Docker, live Groq, original LUMS, public preview or Render checks. Windows commands below were documented from the project setup and tested using Linux equivalents.

### Windows CMD review from a fresh directory

```cmd
git clone --branch enhancement/platform-improvements --single-branch https://github.com/farhan162007/UnitGuard-PK.git
cd UnitGuard-PK
py -3.12 -m venv .venv
call .venv\Scripts\activate.bat
python -m pip install -r requirements-production.txt
cd frontend
call npm ci
call npm run build
cd ..
python -m uvicorn production:production_app --host 127.0.0.1 --port 3000
```

Open http://127.0.0.1:3000 at 100% zoom. Compare the three main screens at 1344 × 756, then switch to a phone width. Use the full requirements file for Python tests. Live assistant generation requires a private Groq key.

- **Energy Insights** starts with the sample scope. Explore by offers 18 choices. Controls include month focus, season selection, city checkboxes, group statistics, a matrix focus variable, reset, data tables, CSV and enlargement where applicable. Guided sections below cover cleaning, spread and AC selection. The page explains missing local summaries in place. Separate month and city summaries cannot support a city-by-month filter.
- **ML Lab** has two live prediction forms, a metric-specific comparison and a training section. Validation tables remain separate from test scores. Lower MAE means a smaller typical absolute miss. Squaring errors gives large misses more influence in RMSE. R² measures explained variation. Billing ML loses on both test MAEs. AC ML beats the previous-day baseline on unseen-home MAE but loses on later dates. Both models improve RMSE and R² against the default in those tests.
- **AI Assistant** retains the actual streaming route and safe Markdown. **About** uses an editorial project introduction, team credits, data sources and limitations.

The main changes are in `frontend/src/{App,Dashboard,ForecastChart,BillingInputs,PlanMaker,PlanReport,EnergyInsights,Figure,MLLab,AIAssistant,About}.jsx`, `billing.js`, the three style sheets, `data/research.json`, the font notices and package manifests. The exporter, ignore rules and `tests/test_insights_export.py` cover the local data path.

## Analysis inventory and provenance

All six notebooks were inspected. The code cells contained no saved output and `reports/figures/` held only a placeholder. The standard build uses written notebook findings, `docs/dataset_description.md`, `docs/model_evaluation.md`, README sections 6–7 and `projectInsights.json`, `research.json` and `localResearch.json`. No pixels were digitized. Cell indices are zero-based. “Before” refers to the first PR revision. “Local” identifies analyses backed by the 22 existing locally exported summaries included in the platform.

| Analysis and source | Before | Available numbers | Final visualization and status |
|---|---|---|---|
| 01 cells 8, 13–16, 32–34, file audit, schemas and sampling | Partial text | 69 files, 10 copies, 59 unique, three usage spellings, one-minute dominant interval | File audit bars and sampling explanation. Initial file samples are not a population quality test. |
| 01 cells 28–30, 34 and dataset description, AC channels | Total only | All six city counts, 99 standalone, nine mixed | AC channels by city, including zero measured in Skardu. Counts indicate coverage, not ownership. |
| 02 cells 5–31, 50–56 and dataset description, invalid days and eligibility | Three stage counts | 21,500 days, 18,912 complete, 18,578 eligible and five quality flags | Selectable processing and quality charts. Flags can overlap. Private sample traces omitted. |
| 02 cells 32–49, weather and metadata joins | Text | 3,114 city-days, one home missing seven values | Expandable joining and missing-data notes. No invented weather series. |
| 02 cell 53, city sample sizes | Absent | Local | Coverage table for selected qualifying cities. |
| 03 cells 10–12, 18–19, daily distribution and outliers | Summary bars, local bands | Quartiles, SD, maximum, two means. Frequencies and whiskers local | Middle-half interval, descriptive statistics and mean comparison. Local 40-bin histogram and Tukey box plot. |
| 03 cells 13–17, household means and highest ten | Local bands | Two overall averages and local means | Local six-band histogram of home averages. Individual rankings withheld for privacy. |
| 03 cells 21–31, cities, months and seasons | Single city and season controls | Six cities, twelve months, four seasons | Multi-city selection, month focus relative to sample mean, seasonal filter and summer/winter interpretation. |
| 03 cells 34–35, weather scatter | Coefficients and optional binned means | Two correlations. Group values local | Signed indicator, local temperature and humidity bands with means, medians and home counts. No point-level export. |
| 03 cells 36–38, ownership | No-AC text and optional means | 6.09 kWh for no AC, other groups local | AC ownership controls, local grouped bars and group sizes. |
| 03 cells 39–43, household characteristics | Correlations | Six coefficients. Group comparisons local | Select residents, rooms, area, ACs, ceiling fans or refrigerators. Grouped summaries extend the notebook using its variables. |
| 03 cells 39–43, heatmap and ranking | Signed bars, local factor lists | Eight coefficients against use. Other pairs local | Filterable signed bars and daily-use heatmap. Local 9×9 Pearson matrix, mobile column selector and CSV. |
| 04 cells 15, 17–33, 47, valid windows | Absent | 41,550 to 45,950 examples and 1,606 cycles | ML Lab compares fixed windows and continuous runs. |
| 04 cells 34–38, 47, baseline error | Optional bar view | Whole-sample scores, checkpoints local | Preliminary reference scores plus local MAE trend by elapsed day. |
| 04 cells 54–85, split, selection and independent tests | Tables and metric chart | All documented scores and counts including 5,711 excluded examples | Split bars and signed model-minus-baseline comparison. Validation table retained. |
| 05 cells 3–9, sample channel and missing readings | Inventory totals | Sample summary only | Expandable missing minutes and power summary, explicitly limited to one channel. |
| 05 cells 12–15 and 06 cells 2–6, AC quality and daily usage | Counts, mean and median | Complete-day summaries and stage counts. Frequencies local | Record/retention switch, mean versus median, local AC histogram and box plot. Zero days retained. |
| 06 cells 7–19, AC selection and testing | Performance table and AC form | Validation and both tests | Split bars, live AC tool and dynamic test comparison including the previous-week reference. |

### Local export on Windows CMD

Run in the project root from an activated Python 3.12 environment with the project requirements installed. The optional files under `data\processed` are independent.

| Notebook | Filename | Expected input |
|---|---|---|
| 02 | ml_candidate_dataset.csv | 18,578 eligible household-days from 57 homes |
| 04 | billing_cycle_features.csv | 45,950 checkpoint examples from 54 homes |
| 05 | ac_ml_candidate_dataset.csv | 31,241 complete AC channel-days from 42 homes |

```cmd
python scripts\export_insights.py
cd frontend
npm ci
npm run build
cd ..
python -m uvicorn production:production_app --host 127.0.0.1 --port 3000
```

Open http://127.0.0.1:3000 on that laptop. Run npm ci once after the dependency update. Skip the Python export for the standard build. If using Vite for development, restart it after exporting. This command runs the packaged app locally and makes no deployment.

Missing files are reported and available analyses still load. A failed validation leaves the previous output unchanged. The script writes `frontend/src/data/localResearch.json` only after checking the summaries and strict JSON encoding. The existing validated file is already included. Test any new export in a separate checkout and verify redistribution terms before sharing changes. Keep temporary outputs and household records private.

The exporter uses the processed candidates directly. Missing attributes are excluded from the relevant group or pair. Bands start at the labelled lower bound (5 °C, 10 percentage points, 5 marla). Counts use discrete levels. The AC distribution uses complete channel-days before household-history checks. Quartiles and whiskers use the conventional 1.5 IQR rule. No individual outlier markers, IDs or dates are exported. Nonempty bins and groups below five homes are withheld. This is a disclosure precaution, not a licence to publish. Rounded bin boundaries are for display. Weather associations and appliance ownership cannot establish causation.

## Previous revision verification

| Check | Outcome |
|---|---|
| Python | 238 passed in one complete run including five new tests for sparse bins, bad values, missing files, group counts and documented totals |
| Client | Lint with zero warnings, production build and all 3 Node stream tests passed |
| Chromium | Five pages at 1360, 768 and 390 px. Checked chart controls, enlargement, CSV, city filtering, month focus, missing-data guidance, reset and scrolling. No page-width overflow observed. |
| Live local workflows | Day zero, invalid days, completed cycle, Green and Red, example reset, forecast comparison, custom power, quantity, protected hours, both strategies, feasible and infeasible reports, live billing and AC predictions passed |
| Separate fixture build | 22 local summaries generated from test inputs outside the repository. Verified distributions, group measures, full matrix, focus controls and billing trend at desktop and phone widths. No test data is part of the deliverable. |
| Assistant | Mocked provider streamed a first chunk before completion, retained the stopped answer and completed retry with sources. Raw script and remote image markup stayed inactive. Missing-key error path checked separately. |
| Limitations | Real LUMS files and live Groq were unavailable. Hosted proxy, Docker rebuild, Render and formal accessibility certification were outside this revision's verification. Prior Docker evidence below belongs to the first review. |

## Streaming and fixes

- `src/rag_assistant.py` shares retrieval, restricted context, source deduplication and ChatGroq settings. `app.py` retains POST /rag/ask. POST /rag/stream prepares context before headers and streams LangChain chunks via SSE. Only a nonempty normal stop yields done. Exceptions, truncation and missing completion retain distinct failure states. Async iterator cleanup handles cancellation.
- `frontend/src/api.js` decodes UTF-8 across arbitrary reads and checks terminal events. `AIAssistant.jsx` uses AbortController, an in-flight guard, batched rendering, retry and scroll-follow. Raw HTML, active links and external images are disabled. Sources describe retrieval, not verification of every claim.
- Dashboard and AC forms previously kept old results after inputs changed. They now invalidate results on edits and lock inputs during calculation. Completed cycles display actual use. Forecast charts extend the domain to include high targets. Inactive charts no longer measure hidden containers.
- `src/plan_preparation.py` now rejects projection overflow before JSON serialization. A finite daily estimate times a very long cycle reproduced a server error. `src/plan_optimizer.py` rejects power × quantity overflow even at zero hours. Ordinary formulas and defaults are unchanged. Balanced is the UI default and minimum hours is the omitted API default.
- `App.jsx`, `ForecastChart.jsx`, the page components, CSS, `assets/grid.svg` and the lockfile implement the redesign. Lazy loading reduced the initial JS bundle from roughly 699 kB before splitting to 236 kB minified. This earlier revision added react-markdown and Manrope. The final font selection is documented above. No additional Python dependencies or embedding models.
- About and system workflow documentation previously described obsolete semantic embeddings. Both now reflect TF-IDF and FAISS. Earlier deployment notes apply to the original platform.

## First review verification

| Check | Result |
|---|---|
| Baseline at 3d577a1 | 216 Python tests passed, lint and production build passed |
| Final Python suite and pip check | 233 passed including 12 new stream cases and 5 planning/export cases. No broken requirements. |
| Frontend | Lint, production build and 3 Node stream tests passed. Docker ran npm ci from the lockfile. |
| Chromium | Five sections at 1360, 768 and 390 px, topic navigation, filters, enlargement, CSV, invalid days, completed cycle, all signals, both strategies, protected hours, feasible/infeasible reports, model comparison, AC prediction and missing-key retry passed. About spacing rechecked at 320, 768 and 990 px. Visual checks are not a formal accessibility audit. |
| Mocked provider through local production mount | First formatted chunk rendered before final text. Stop retained partial text, both iterators closed, retry completed, filenames displayed and embedded script/image elements were absent. |
| Local production and Docker | Frontend, health, billing and AC requests passed. Docker returned 225 baseline and approximately 231.38 ML kWh for the example, and 5 baseline and approximately 4.56 ML kWh for June, weekday 2, yesterday 5, week 4, temperature 35 °C. Uvicorn RSS was about 221 MiB after those requests. This is a snapshot, not a peak or hosting guarantee. The final tablet CSS adjustment was checked in the local Vite build. |
| Unavailable | Live Groq credentials, real excluded files, hosted proxy timing and production infrastructure. No retraining or hosted testing. |

The first Docker attempt failed certificate verification behind the workspace proxy. A retry using the trusted CA reached the storage limit of Docker's local VFS driver. The slim Node builder and scratch assembly stage reduced layer duplication. The successful build used BuildKit and `docker build --secret id=trust,src=/etc/ssl/certs/ca-certificates.crt -t unitguard-review .`. On a normal trusted network omit the secret option. Retain a single backend worker, avoid buffering SSE and measure memory under real concurrency before release.

## Run and review

Use Python 3.12, the existing environment or a fresh virtual environment with `python -m pip install -r requirements.txt`, and Node 26. Configure GROQ_API_KEY privately only for authorized live generation.

```sh
python -m pytest -q
cd frontend
# Only on a clean checkout or when dependencies need installation
npm ci
npm run lint
node --test
npm run build
cd ..
python -m uvicorn production:production_app --port 8000
```

Open http://127.0.0.1:8000. For hot reload, run `app:app` instead and start `npm run dev` in frontend. Enter 160 kWh on day 20 of 30 against a 200 kWh target. Expect Red, 40 kWh left and 4 kWh/day allowed. Open the empty planner. Try two 900 W units for four hours with a one-hour floor and one protected 1,500 W unit for one hour. Compare strategies, then remove the flexible row to see infeasibility. Explore Season, download CSV and compare later dates with unseen homes in ML Lab. For an authorized stream check, use the assistant or run the following.

```sh
curl -N -H 'Content-Type: application/json' -d '{"question":"How are essential appliances protected?"}' http://127.0.0.1:8000/api/rag/stream
```

## Rollback

Before integration, leave the draft unmerged and use the unchanged enhancement branch. After an approved integration, create a new branch from the integration target and revert the integration commit (for a merge commit use `git revert -m 1 <merge-sha>` after confirming parent one). For a fast-forward, revert the review commits newest first. Rebuild, rerun tests and submit the revert for review. No history rewrite, model migration, tag change or hosting action is needed.

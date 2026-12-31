# UnitGuard PK platform enhancement

## Scope and review boundary

The clean task branch `work` started at `3d577a1`, verified against the fetched `enhancement/platform-improvements` tip and the commit behind `v1.0-submitted`. Review changes against that enhancement branch. The original history, team credits, models, datasets and evaluation methods are preserved. No merge, submission, Render change or deployment was performed.

## Interface revision

The second review started on `review/unitguard-platform` at `872ea00`, matching the fetched head of draft PR #22. Its base remains `enhancement/platform-improvements`. The initial release and the checks performed during the first review are distinguished below.

### Design and typography

The reference dashboard inspired the joined consumption chart, status column and compact navigation. The two editorial references informed the high-contrast headings, italic emphasis and clean secondary type. The interface uses an original layout and electricity-specific measures.

| Role | Treatment |
|---|---|
| Text, brand and cycle outlook | Midnight navy #192537 |
| Consumption pace and primary action | Gold #FFBF2F |
| Target pace, progress, retained hours and historical baseline | Teal #197E74 and #268979 |
| Projected use and fitted model comparisons | Periwinkle #A69DEA and #7768C8 |
| ML endpoint in the dashboard comparison, warnings and excess | Coral #DB6F49 with text labels and dark warning text |
| Surface and background | White, porcelain #F5F4EE and pale yellow #FFEFC4 |

Instrument Serif regular and italic provide condensed display headings. DM Sans supplies controls and secondary titles. Manrope remains the functional reading face. These are openly licensed substitutes for the reference styles. The two added dependencies are `@fontsource/instrument-serif` and `@fontsource-variable/dm-sans`. Fontsource package licences and included copyright notices were checked for all three families (SIL Open Font License 1.1). The build serves Latin WOFF2 locally with swap fallbacks. See `frontend/public/font-licenses.txt`. No new charting or Python packages were required.

- **Dashboard** opens on a labelled editable example calculated via the normal APIs. Enter my readings clears it. The chart uses a constant daily rate and marks the entered checkpoint. Bars do not represent recorded daily readings. The dial measures consumption against the target. A separate track shows elapsed time. Compare checks used units, the target, baseline and available model output. Plan bars show shares of selected consumption and hours retained. Balanced remains the UI default. The API still defaults to minimum hours.
- **Energy Insights** starts with the sample scope. Explore by offers 18 choices. Controls include month focus, season selection, city checkboxes, group statistics, a matrix focus variable, reset, data tables, CSV and enlargement where applicable. Guided sections below cover cleaning, spread and AC selection. The page explains missing local summaries in place. Separate month and city summaries cannot support a city-by-month filter.
- **ML Lab** has two live prediction forms, a metric-specific comparison and a training section. Validation tables remain separate from test scores. Lower MAE means a smaller typical absolute miss. Squaring errors gives large misses more influence in RMSE. R² measures explained variation. Billing ML loses on both test MAEs. AC ML beats the previous-day baseline on unseen-home MAE but loses on later dates. Both models improve RMSE and R² against the default in those tests.
- **AI Assistant** retains the actual streaming route and safe Markdown. **About** uses an editorial project introduction, team credits, data sources and limitations.

The main changes are in `frontend/src/{App,Dashboard,ForecastChart,BillingInputs,PlanMaker,PlanReport,EnergyInsights,Figure,MLLab,AIAssistant,About}.jsx`, `billing.js`, the three style sheets, `data/research.json`, the font notices and package manifests. The exporter, ignore rules and `tests/test_insights_export.py` cover the local data path.

## Analysis inventory and provenance

All six notebooks were inspected. The code cells contained no saved output and `reports/figures/` held only a placeholder. The standard build uses written notebook findings, `docs/dataset_description.md`, `docs/model_evaluation.md`, README sections 6–7 and the existing `projectInsights.json` plus `research.json`. No pixels were digitized. Cell indices are zero-based. “Before” refers to the first PR revision. “Local” means the visualization is implemented and awaits processed aggregates.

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

Missing files are reported and available analyses still load. A failed validation leaves the previous output unchanged. The script writes `frontend/src/data/localResearch.json` only after checking the summaries and strict JSON encoding. Rebuild after moving that file outside the frontend to return to the standard view. Neither this file nor the temporary output belongs in Git, Docker or a distributed build. Local Vite bundles can embed these numbers. Confirm redistribution terms separately before any sharing.

The exporter uses the processed candidates directly. Missing attributes are excluded from the relevant group or pair. Bands start at the labelled lower bound (5 °C, 10 percentage points, 5 marla). Counts use discrete levels. The AC distribution uses complete channel-days before household-history checks. Quartiles and whiskers use the conventional 1.5 IQR rule. No individual outlier markers, IDs or dates are exported. Nonempty bins and groups below five homes are withheld. This is a disclosure precaution, not a licence to publish. Rounded bin boundaries are for display. Weather associations and appliance ownership cannot establish causation.

## Revision verification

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
- `App.jsx`, `ForecastChart.jsx`, the page components, CSS, `assets/grid.svg` and the lockfile implement the redesign. Lazy loading reduced the initial JS bundle from roughly 699 kB before splitting to 236 kB minified. Added react-markdown and locally served Manrope through @fontsource-variable/manrope. No additional Python dependencies or embedding models.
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

Open http://127.0.0.1:8000. For hot reload, run `app:app` instead and start `npm run dev` in frontend. Check the preloaded example. Expect Red, 50 kWh left and 5 kWh/day allowed. Try two 900 W units for four hours with a one-hour floor and one protected 1,500 W unit for one hour. Compare strategies, then remove the flexible row to see infeasibility. Explore Season, download CSV and compare later dates with unseen homes in ML Lab. For an authorized stream check, use the assistant or run the following.

```sh
curl -N -H 'Content-Type: application/json' -d '{"question":"How are essential appliances protected?"}' http://127.0.0.1:8000/api/rag/stream
```

## Rollback

Before integration, leave the draft unmerged and use the unchanged enhancement branch. After an approved integration, create a new branch from the integration target and revert the integration commit (for a merge commit use `git revert -m 1 <merge-sha>` after confirming parent one). For a fast-forward, revert the review commits newest first. Rebuild, rerun tests and submit the revert for review. No history rewrite, model migration, tag change or hosting action is needed.

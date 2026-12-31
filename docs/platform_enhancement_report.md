# UnitGuard PK platform enhancement

## Scope and review boundary

The clean task branch `work` started at `3d577a1`, verified against the fetched `enhancement/platform-improvements` tip and the commit behind `v1.0-submitted`. Review changes against that enhancement branch. The original history, team credits, models, datasets and evaluation methods are preserved. No merge, submission, Render change or deployment was performed.

## Interface

The design draws on a household electricity meter and a transmission corridor. An original SVG landscape places the billing form in context. A petrol instrument panel and amber action sit beside a light input sheet. The dial shows the percentage of the target already consumed. The labelled signal uses the projected baseline, so a partly filled dial can still accompany a Red warning. Blue indicates historical comparisons, terracotta identifies predictions or warnings, and sage highlights protected use and savings. Text, line patterns and numeric tables supplement colour.

- **Dashboard** pairs a worked example and meter-reading guidance with cycle inputs, status, remaining units, allowance and a direct link to planning when applicable. The report explains protected loads and why appliance estimates may raise the planning baseline.
- **Energy Insights** uses named topic buttons, chart enlargement, CSV downloads and keyboard-accessible value tables. The controls select available summaries only. City comparisons use the overall mean. Seasonal selection narrows the monthly series while the separate seasonal chart retains all four groups.
- **ML Lab** pairs evaluation with prediction controls. It separates validation from later dates and held-out homes, explains error size and R², and includes previous-week AC results. Billing ML loses to the daily baseline on both test MAEs. AC ML beats yesterday on unseen-home MAE but loses on chronological MAE. RMSE and R² improve against the default in each case.
- **Assistant** keeps partial messages and source filenames visible. Each question is independent. **About** presents project methods, limitations, sources and original contributions.

## Analysis inventory and provenance

All six notebooks were inspected. Saved code cells had no retained execution outputs and `reports/figures/` contained only a placeholder. Written findings, existing JSON and documentation supply the published values. No chart pixels were digitized. Cell indices below start at zero.

| View | Available evidence | Interpretation |
|---|---|---|
| Sample | 01 audit cells 8, 22, 34 and 02 eligibility and integration cells 41–59, docs/dataset_description.md | Deduplication, missing data, weather matches and narrowing 21,500 days to 18,578 in 57 homes |
| Daily use | 03 cell 19 | Quartiles, median, two weighting methods, standard deviation, maximum and right skew. Partial summaries cannot establish full whiskers or frequencies. |
| Seasons | 03 cells 23–31, projectInsights.json, README §6 | Monthly and seasonal daily means, December–February winter. No forecast or city breakdown. |
| Cities | 03 cells 21–22 and 31, same aggregates | Six sampled city means and differences from the rounded sample mean. No official population estimates. |
| Relationships | 03 cells 34–43, README §6 | Eight consumption correlations, the documented zero-AC group mean and small-group caveat. Association cannot establish cause. |
| Air conditioning | 01 cell 34, 05 cells 8 and 15, 06 cell 6, model_evaluation.md | Channel selection, quality losses, complete-day mean and median, retained zeros and historical feature availability |
| Billing model | 04 cells 47, 68, 85, README §7.1, model_evaluation.md | Validation candidates and held-out errors. Full-sample preliminary scores in README are unsuitable for testing. |
| AC model | 06 cells 6, 13, 19, model_evaluation.md | Training coverage, validation candidates, two historical baselines and held-out errors |

The reference figures reside in `frontend/src/data/projectInsights.json` and `research.json`. General planning tips are separate from observations. No household rankings, raw scatter points or private rows are published.

### Optional local analysis

With authorized local notebook outputs, run the following from the repository root using the project Python environment.

```sh
python scripts/export_insights.py
cd frontend
npm run dev
```

The script reads `data/processed/ml_candidate_dataset.csv` from 02 and optionally `billing_cycle_features.csv` from 04. It checks the candidate sample size and writes `frontend/src/data/localResearch.json`. Restart Vite or rebuild locally to enable Local data. Views include 5 kWh histograms of daily use and home means, temperature and humidity bands, AC ownership means, pairwise correlations and optional baseline MAE by elapsed day. These grouped views use explicit bands instead of reconstructing private scatter plots. Each reported group needs at least five homes. This safeguard does not establish redistribution rights. Keep the file and any build containing it local. Move it outside the frontend and rebuild to restore the standard client. Git and Docker ignore this file. Actual LUMS files were unavailable. Only test fixtures exercised export logic.

## Streaming and fixes

- `src/rag_assistant.py` shares retrieval, restricted context, source deduplication and ChatGroq settings. `app.py` retains POST /rag/ask. POST /rag/stream prepares context before headers and streams LangChain chunks via SSE. Only a nonempty normal stop yields done. Exceptions, truncation and missing completion retain distinct failure states. Async iterator cleanup handles cancellation.
- `frontend/src/api.js` decodes UTF-8 across arbitrary reads and checks terminal events. `AIAssistant.jsx` uses AbortController, an in-flight guard, batched rendering, retry and scroll-follow. Raw HTML, active links and external images are disabled. Sources describe retrieval, not verification of every claim.
- Dashboard and AC forms previously kept old results after inputs changed. They now invalidate results on edits and lock inputs during calculation. Completed cycles display actual use. Forecast charts extend the domain to include high targets. Inactive charts no longer measure hidden containers.
- `src/plan_preparation.py` now rejects projection overflow before JSON serialization. A finite daily estimate times a very long cycle reproduced a server error. `src/plan_optimizer.py` rejects power × quantity overflow even at zero hours. Ordinary formulas and defaults are unchanged. Balanced is the UI default and minimum hours is the omitted API default.
- `App.jsx`, `ForecastChart.jsx`, the page components, CSS, `assets/grid.svg` and the lockfile implement the redesign. Lazy loading reduced the initial JS bundle from roughly 699 kB before splitting to 236 kB minified. Added react-markdown and locally served Manrope through @fontsource-variable/manrope. No additional Python dependencies or embedding models.
- About and system workflow documentation previously described obsolete semantic embeddings. Both now reflect TF-IDF and FAISS. Earlier deployment notes apply to the original platform.

## Verification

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

Open http://127.0.0.1:8000. For hot reload, run `app:app` instead and start `npm run dev` in frontend. Select Use example, then Check my budget. Expect Red, 50 kWh left and 5 kWh/day allowed. Try two 900 W units for four hours with a one-hour floor and one protected 1,500 W unit for one hour. Compare strategies, then remove the flexible row to see infeasibility. Explore Seasons, download CSV and compare later dates with unseen homes in ML Lab. For an authorized stream check, use the assistant or run the following.

```sh
curl -N -H 'Content-Type: application/json' -d '{"question":"How are essential appliances protected?"}' http://127.0.0.1:8000/api/rag/stream
```

## Rollback

Before integration, leave the draft unmerged and use the unchanged enhancement branch. After an approved integration, create a new branch from the integration target and revert the integration commit (for a merge commit use `git revert -m 1 <merge-sha>` after confirming parent one). For a fast-forward, revert the review commits newest first. Rebuild, rerun tests and submit the revert for review. No history rewrite, model migration, tag change or hosting action is needed.

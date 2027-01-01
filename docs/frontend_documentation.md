
# UnitGuard PK - Frontend Documentation

## Overview

The UnitGuard PK frontend is developed using React, Vite,
JavaScript, CSS and Recharts.

It communicates with the FastAPI backend to assess electricity
consumption and generate optimized appliance usage plans.

## Frontend Technologies

| Technology | Purpose |
|---|---|
| React | User interface and state management |
| Vite | Development server and production build |
| JavaScript | Frontend logic and API communication |
| CSS | Styling and responsive layout |
| Recharts | Consumption comparison charts |

## Frontend Structure

| File | Responsibility |
|---|---|
| src/App.jsx | Navigation and page state |
| src/Dashboard.jsx and src/ForecastChart.jsx | Cycle inputs, meter and projections |
| src/EnergyInsights.jsx and src/MLLab.jsx | Aggregate analysis and model comparison |
| src/AIAssistant.jsx and src/api.js | Safe Markdown and POST streaming |
| src/PlanMaker.jsx | Appliance selection and plan generation |
| src/PlanReport.jsx | Optimization report and charts |
| src/App.css | Component styling |
| src/index.css | Global styling |
| vite.config.js | Local development API proxy |

All these files are located inside the frontend directory.

## Application Workflow

1. The user enters target units, consumed units, days passed
   and billing cycle duration.
2. The frontend sends the data to the budget assessment API.
3. The backend calculates the projected electricity consumption.
4. The dashboard displays a Green, Red or Pending signal.
5. The plan maker appears for a Red assessment when billing
   days remain.
6. The user selects appliances and enters their usage details.
7. Essential appliances and minimum usage hours are specified.
8. The optimization API calculates recommended usage hours.
9. The frontend displays the final report and comparison chart.

## API Integration

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /budget/assess | Budget assessment |
| POST | /predict/billing and /predict/ac | Live forecasts |
| POST | /rag/stream | Assistant events |
| GET | /appliances | Retrieve appliance reference data |
| POST | /plan/optimize | Generate optimized usage plan |

The Vite development proxy forwards requests from /api
to the FastAPI server at http://127.0.0.1:8000.

## Optimization Report

The report displays:

- Original projected consumption
- Revised projected consumption
- Daily electricity savings
- Total remaining electricity savings
- Remaining excess units
- Target feasibility
- Individual appliance recommendations
- Essential appliance protection
- Consumption comparison chart

## Running the Frontend

Start the FastAPI backend from the repository root:

```bash
python -m uvicorn app:app --reload
```

Open a separate terminal and start React:

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173/ in a browser.

## Production Build

```bash
cd frontend
npm run build
```

The generated production files are stored in frontend/dist.

## Limitations

Appliance energy estimates assume constant rated power.
Actual electricity consumption may vary.

The Vite proxy is intended for local development.
The production FastAPI wrapper mounts the backend at /api.

The daily average determines the signal. During supported cycles the trained forecast appears alongside it.


## Complete Website Interface

The UnitGuard PK frontend has been extended into a complete, responsive website using React, Vite, Recharts, Lucide React and CSS.

### Website Sections

- **Dashboard:** Allows users to assess their electricity consumption against a monthly target, compare baseline and machine learning predictions, and open the planner for an active Red assessment.
- **Appliance Planner:** Select a name to edit or remove an appliance. Adjust planned hours to preview savings. Generate plan calculates recommendations using the current hours, minimums and locks.
- **Energy Insights:** Presents historical electricity consumption patterns through interactive monthly, city-wise, seasonal and correlation charts.
- **ML Lab:** Displays model evaluation results and allows users to generate live billing and AC consumption predictions.
- **AI Assistant:** Answers electricity-related questions using the project's knowledge base through the RAG API.
- **About & Sources:** Introduces the project, its objectives, technologies, team contributions and limitations.

### Interface Design

The dashboard opens with empty readings and a 30-day cycle. The solid line estimates earlier consumption at the current average pace. The dashed line projects the rest of the cycle. Compare shows totals, including the separate ML estimate when available. Editing or resetting readings clears the assessment and dependent plan. Navigating between sections preserves entered information during the session.

`billing.js` maps the API signal to neutral (missing or Pending), emerald (Green including exact target) or red (Red). `BudgetSummary.jsx` shares the cards and amber target gauge. Scoped `data-budget` styles keep the original assessment separate from a revised plan. The navigation stays red. The sidebar and favicon use the same supplied image at `frontend/public/unitguard-logo.png`.

A new plan starts empty. During an active cycle, users can add appliances and preview manual changes. A Red assessment enables optimization. Energy Insights keeps the personal gauge separate from 18 research perspectives and aggregate downloads. See the [review guide](platform_enhancement_report.md).

### Backend Integration

The frontend communicates with FastAPI through the Vite development proxy. Existing budget assessment, appliance management and optimization endpoints are reused alongside the billing prediction, AC prediction and RAG endpoints.

### Verification

Run `node --test` in `frontend` for status transitions, exact targets, plan outcomes, appliance inputs and streamed event handling. The frontend was checked for budget assessment, appliance optimization, model predictions, AI Assistant responses, navigation state preservation and responsive layouts. Code quality and production build verification were performed using npm run lint and npm run build.

The AI Assistant requires a locally configured Groq API key. The actual key must not be included in the GitHub repository.

## Dual-Strategy Optimization Interface

The Plan Maker provides optimization strategy radio buttons
before the Generate Plan button.

Balanced Reduction is selected by default. Users can switch
to Minimum Hours Reduction according to their preferences.

Changing the strategy clears the previous optimization report.

The selected strategy is sent to the FastAPI optimization
endpoint and displayed in the generated report.

## Theme Management and Official Branding

The UnitGuard-PK frontend supports Day and Night appearance modes while maintaining the existing React and Vite architecture.

### Night Mode

Night Mode preserves the approved dark interface, including its original typography, layouts, component styling and red brand identity.

### Day Mode

Day Mode provides light backgrounds with necessary contrast adjustments for text, icons, borders, forms and chart labels.

Both modes use the same frontend components and application functionality.

### Theme Preference

The selected theme is stored using localStorage, allowing the user's preference to persist after refreshing or reopening the website.

Theme switching does not require a page reload and preserves the current application state.

### Dynamic Budget Colours

Theme management remains independent of electricity budget assessment.

The existing neutral, green and red budget colours retain their original meanings in both appearance modes.

Switching themes does not modify budget calculations, machine learning predictions or appliance optimization results.

### Transparent Official Logo

The official logo uses transparent backgrounds with theme-compatible foreground colours.

The original shield, monogram, proportions and red accent are preserved.

The appropriate logo variant is displayed according to the selected theme.

### Verification

Theme-related verification includes:

- Day and Night mode switching.
- Theme persistence after refreshing.
- Application state preservation.
- Logo transparency and contrast.
- Neutral, green and red budget states.
- Chart, form and report readability.
- Responsive desktop and mobile layouts.
- Existing frontend functionality.
- Production build compatibility.
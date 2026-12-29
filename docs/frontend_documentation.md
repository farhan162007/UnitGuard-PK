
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
| src/App.jsx | Budget form and assessment dashboard |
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
npm install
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
Production API routing will be configured during deployment.

The current frontend displays baseline budget assessments.
Additional ML forecasts will be integrated after the ML API
changes are merged.

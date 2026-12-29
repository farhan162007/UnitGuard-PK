# UnitGuard PK — API Documentation

## Overview

UnitGuard PK uses FastAPI to connect the frontend with the electricity budget assessment, appliance reference dataset and optimization modules.

## Running the API

Activate the virtual environment and run:

```cmd
python -m uvicorn app:app --reload
```

Base URL: http://127.0.0.1:8000

Swagger documentation: http://127.0.0.1:8000/docs

## Available Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | / | Returns application information |
| GET | /health | Checks API availability |
| POST | /budget/assess | Assesses electricity consumption against the target |
| GET | /appliances/categories | Returns available appliance categories |
| GET | /appliances | Returns appliance specifications and power ratings |
| POST | /plan/optimize | Generates an optimized electricity usage plan |

## Budget Assessment

The budget assessment endpoint accepts the target units, consumed units, elapsed days and billing cycle duration.

Example request:

```json
{
    "target_units": 200,
    "consumed_units": 150,
    "days_passed": 20,
    "billing_days": 30
}
```

The response includes projected consumption, remaining units, allowed daily consumption, assessment signal and plan maker availability.

The current assessment uses the daily-average baseline.

## Appliance Selection

The appliance endpoint returns appliance IDs, categories, names, specifications, technology and reference power ratings.

An optional category parameter can be used to filter appliances.

Example:

```text
/appliances?category=AC
```

The reference dataset contains 130 appliance entries across 16 categories.

## Appliance Optimization

Example request:

```json
{
    "target_units": 200,
    "consumed_units": 150,
    "days_passed": 20,
    "billing_days": 30,
    "selected_appliances": [
        {
            "appliance_id": "APP004",
            "hours": 5,
            "min_hours": 2
        },
        {
            "appliance_id": "APP017",
            "hours": 10,
            "essential": true,
            "custom_watts": 100
        }
    ]
}
```

The optimizer returns recommended operating hours, estimated electricity savings, revised final consumption and target feasibility.

Essential appliances and minimum operating hours are protected during optimization.

## Input Validation

Pydantic validates incoming request data. Additional logical validation is performed by the existing Python modules.

| HTTP Status | Meaning |
|---|---|
| 200 | Request processed successfully |
| 422 | Invalid request data |
| 500 | Internal server error |

An infeasible optimization plan is returned as a successful response with its feasibility status.

## Automated Testing

API integration tests are available in `tests/test_api.py`.

Run the tests using:

```cmd
python -m pytest tests/test_api.py -q
```

The test suite contains 20 API tests covering endpoint availability, budget assessment, appliance selection, optimization constraints and invalid inputs.

## Current Limitations

Appliance consumption is estimated using reference or custom power ratings and operating hours. Actual consumption may vary.

Machine learning prediction endpoints and frontend integration will be added in the next development phase.
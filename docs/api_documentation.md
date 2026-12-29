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

## Machine Learning Prediction APIs

### POST /predict/billing

Predicts total electricity consumption at the end of the billing cycle using the trained Linear Regression model.

Example request:

```json
{
    "target_units": 200,
    "consumed_units": 150,
    "days_passed": 20,
    "billing_days": 30
}
```

Example response:

```json
{
    "baseline_prediction": 225.0,
    "ml_prediction": 231.38127643537808,
    "signal": "Red"
}
```

The daily-average baseline determines the budget signal. The ML prediction is provided as an additional forecast.

The trained billing model supports billing cycles of 28, 30 and 31 days.

### POST /predict/ac

Predicts next-day AC electricity consumption using historical consumption and temperature data.

Example request:

```json
{
    "month": 6,
    "day_of_week": 2,
    "previous_day_kwh": 5,
    "previous_week_avg": 4,
    "previous_day_temp": 35
}
```

Example response (rounded):

```json
{
    "baseline_prediction": 5.0,
    "ml_prediction": 4.56
}
```

The day of the week ranges from 0 (Monday) to 6 (Sunday). Temperature is measured in degrees Celsius.

The AC model requires historical consumption data and does not estimate consumption directly from AC tonnage or operating hours.

### Prediction Fallback

If a trained model file is missing, the API returns the available baseline prediction and a null ML prediction.

Invalid inputs return HTTP status 422.

The ML prediction endpoints are covered by 11 automated API test cases, including input validation and missing-model fallback.

The appliance optimization system continues to use rated-power estimates and SciPy constrained optimization.

## RAG Assistant API

**Endpoint:** `POST /rag/ask`

The RAG assistant answers electricity-related questions using the UnitGuard PK knowledge base. It uses LangChain, pretrained sentence embeddings, FAISS retrieval and GPT-OSS-20B through GroqCloud.

### Example request

```json
{
    "question": "Are essential appliances protected?"
}
```

Questions must contain between 1 and 500 characters and cannot consist only of whitespace.

### Example response

```json
{
    "answer": "Essential appliances are protected from usage reductions.",
    "sources": [
        "appliance_consumption.md"
    ]
}
```

The sources field contains the filenames of retrieved knowledge base documents.

### Error responses

| Status code | Description |
|---|---|
| 422 | Invalid question |
| 429 | AI usage limit reached |
| 502 | AI provider error |
| 503 | AI service connection failure |
| 500 | Internal RAG error |

The backend requires a valid GROQ_API_KEY environment variable. The API key must never be included in frontend code.

The assistant is limited to the project knowledge base. Generated answers may contain inaccuracies and should not be treated as official electricity billing advice.

Automated API tests use mocked assistant responses and do not consume Groq API allowance.
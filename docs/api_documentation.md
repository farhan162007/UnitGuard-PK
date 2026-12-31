# UnitGuard PK — API Documentation

## 1. Overview

UnitGuard PK uses FastAPI to connect the React frontend with electricity budget assessment, appliance management, mathematical optimization, machine learning predictions and the RAG-based AI assistant.

The API accepts JSON requests and returns structured JSON responses.

## 2. Running the API

Activate the Python virtual environment:

```cmd
.venv\Scripts\activate.bat
```

Start the backend:

```cmd
python -m uvicorn app:app --reload
```

Base URL:

http://127.0.0.1:8000

Interactive Swagger documentation:

http://127.0.0.1:8000/docs

During local development, the Vite proxy forwards frontend API requests to the FastAPI backend.

In production, API endpoints are accessed through the `/api` prefix.

## 3. Available Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | / | Returns application information |
| GET | /health | Checks API availability |
| POST | /budget/assess | Assesses electricity consumption against the target |
| GET | /appliances/categories | Returns available appliance categories |
| GET | /appliances | Returns appliance specifications and power ratings |
| POST | /plan/optimize | Generates an optimized electricity usage plan |
| POST | /predict/billing | Predicts final billing-cycle consumption |
| POST | /predict/ac | Predicts next-day AC electricity consumption |
| POST | /rag/stream | Progressive assistant events |
| POST | /rag/ask | Provides knowledge-based electricity guidance |

## 4. Application Information

### GET /

Returns basic application information.

Example response:

```json
{
    "name": "UnitGuard PK",
    "message": "Welcome to UnitGuard PK API"
}
```

### GET /health

Checks whether the backend API is available.

Example response:

```json
{
    "status": "healthy"
}
```

## 5. Budget Assessment

### POST /budget/assess

The budget assessment endpoint evaluates electricity consumption against the user's target.

### Request Parameters

| Parameter | Type | Description |
|---|---|---|
| target_units | Float | Target electricity units, greater than zero |
| consumed_units | Float | Already consumed electricity units |
| days_passed | Integer | Completed billing days |
| billing_days | Integer | Total billing-cycle duration, default 30 |

### Example Request

```json
{
    "target_units": 200,
    "consumed_units": 150,
    "days_passed": 20,
    "billing_days": 30
}
```

### Response Information

The response includes:

- Average daily electricity consumption.
- Projected final electricity consumption.
- Remaining billing days.
- Remaining electricity units.
- Allowed daily electricity consumption.
- Required electricity consumption reduction.
- Assessment signal.
- Target achievability.
- Plan maker availability.

### Assessment Signals

| Signal | Meaning |
|---|---|
| Green | Projected consumption is within the target |
| Red | Projected consumption exceeds the target |
| Pending | Insufficient consumption history is available |

The daily-average mathematical baseline determines the assessment signal.

The machine learning forecast is provided separately and does not directly determine the budget signal.

## 6. Appliance Selection

### GET /appliances/categories

Returns the available appliance categories from the reference dataset.

### GET /appliances

Returns appliance information, including:

- Appliance ID.
- Appliance category.
- Appliance name.
- Specification.
- Technology.
- Reference power rating in watts.

An optional category query parameter can be used to filter appliances.

Example:

```text
/appliances?category=AC
```

The reference dataset contains 130 appliance entries across 16 categories.

## 7. Appliance Optimization

### POST /plan/optimize

Generates personalized electricity-saving recommendations based on the user's electricity budget and selected appliances.

The endpoint supports two optimization strategies:

- Balanced Reduction.
- Minimum Hours Reduction.

### Budget Parameters

| Parameter | Type | Description |
|---|---|---|
| target_units | Float | Target electricity units |
| consumed_units | Float | Already consumed electricity units |
| days_passed | Integer | Completed billing days |
| billing_days | Integer | Total billing-cycle duration, default 30 |
| selected_appliances | List | Appliances selected for optimization |
| strategy | String | Optimization strategy, default minimum_hours |

### Appliance Parameters

| Parameter | Type | Description |
|---|---|---|
| appliance_id | String | Unique appliance reference ID |
| hours | Float | Current daily usage hours, between 0 and 24 |
| quantity | Integer | Number of appliances, default 1 |
| essential | Boolean | Essential appliance status, default false |
| custom_watts | Float or null | Optional custom power rating |
| min_hours | Float | Minimum permitted daily usage hours, default 0 |

Custom wattage takes priority over the reference power rating when provided.

Minimum usage hours cannot exceed current usage hours.

### 7.1 Optimization Strategy

| Strategy Value | Description |
|---|---|
| balanced | Distributes reductions proportionally across available flexible appliance hours |
| minimum_hours | Uses SciPy linear programming to minimize total appliance usage reduction hours |

Balanced Reduction is the default strategy in the website interface.

Minimum Hours Reduction is the default for API requests that do not specify a strategy. This preserves backward compatibility with existing API requests.

Invalid strategy values return HTTP status 422.

### 7.2 Example Request

```json
{
    "target_units": 200,
    "consumed_units": 150,
    "days_passed": 20,
    "billing_days": 30,
    "strategy": "balanced",
    "selected_appliances": [
        {
            "appliance_id": "APP004",
            "hours": 5,
            "quantity": 1,
            "min_hours": 2,
            "essential": false,
            "custom_watts": 1200
        },
        {
            "appliance_id": "APP017",
            "hours": 10,
            "quantity": 1,
            "min_hours": 2,
            "essential": false,
            "custom_watts": 100
        }
    ]
}
```

To use Minimum Hours Reduction, change the strategy field to:

```json
{
    "strategy": "minimum_hours"
}
```

All other request parameters remain unchanged.

### 7.3 Balanced Reduction

Balanced Reduction distributes the required electricity savings proportionally across available flexible appliance usage hours.

Available flexibility:

    Flexibility = Current Hours - Minimum Hours

Essential appliances have zero available flexibility.

The reduction ratio is calculated using the required achievable savings and maximum possible savings.

Each flexible appliance receives a proportional reduction based on its available flexibility.

### 7.4 Minimum Hours Reduction

Minimum Hours Reduction uses SciPy's `linprog()` function for constrained linear programming.

The objective is to minimize the total appliance usage hours removed while achieving the required achievable electricity savings.

This strategy generally prioritizes appliances with higher effective power ratings because they provide greater electricity savings per hour of reduced usage.

### 7.5 Optimization Response

When an optimization plan is generated, the response includes the following fields.

| Response Field | Description |
|---|---|
| strategy | Selected optimization strategy |
| plan_required | Whether an optimization plan is required |
| budget_assessment | Original electricity budget assessment |
| appliances | Appliance-level recommendations |
| required_daily_savings | Required daily electricity savings |
| maximum_daily_savings | Maximum possible daily electricity savings |
| total_daily_savings | Estimated daily electricity savings |
| daily_shortfall | Remaining daily savings shortfall |
| practically_feasible | Whether the target is practically achievable |
| revised_daily_units | Revised estimated daily consumption |
| revised_final_units | Revised projected billing-cycle consumption |
| total_remaining_savings | Estimated savings over the remaining billing cycle |
| final_excess_units | Remaining projected units above the target |
| target_met | Whether the recommended plan achieves the target |
| message | Optimization result message |

Each appliance recommendation includes:

- Original appliance usage hours.
- Recommended usage hours.
- Reduction in usage hours.
- Estimated daily electricity savings.
- Essential appliance status.
- Appliance power rating and quantity.

When no optimization plan is required, the endpoint returns the plan preparation result without generating appliance reduction recommendations.

### 7.6 Optimization Constraints

Both strategies respect the following constraints:

- Essential appliances cannot be reduced.
- Recommended usage cannot fall below minimum usage hours.
- Appliance quantities and custom wattages are considered.
- Unaccounted electricity consumption is protected.
- Previously consumed electricity cannot be reversed.

If the target cannot be achieved within the specified constraints, both strategies recommend maximum feasible electricity savings and report the remaining shortfall.

An infeasible optimization plan is returned with HTTP status 200 and its feasibility status. Infeasibility is a valid calculation result rather than an API error.

Neither optimization strategy requires machine learning.

For mathematical details, see [Optimization Methodology](optimization_methodology.md).

## 8. Machine Learning Prediction APIs

### 8.1 POST /predict/billing

Predicts final billing-cycle electricity consumption using the trained Improved Linear Regression model.

### Example Request

```json
{
    "target_units": 200,
    "consumed_units": 150,
    "days_passed": 20,
    "billing_days": 30
}
```

### Example Response

```json
{
    "baseline_prediction": 225.0,
    "ml_prediction": 231.38127643537808,
    "signal": "Red"
}
```

### Response Fields

| Field | Description |
|---|---|
| baseline_prediction | Daily-average mathematical forecast |
| ml_prediction | Additional machine learning forecast |
| signal | Budget assessment signal determined by the baseline |

The trained billing model supports billing cycles of 28, 30 and 31 days.

The daily-average baseline remains the primary budget assessment method.

### 8.2 POST /predict/ac

Predicts next-day AC electricity consumption using historical electricity consumption and temperature information.

### Request Parameters

| Parameter | Type | Description |
|---|---|---|
| month | Integer | Month of the year, from 1 to 12 |
| day_of_week | Integer | Day of the week, from 0 to 6 |
| previous_day_kwh | Float | Previous day's AC electricity consumption |
| previous_week_avg | Float | Previous seven-day average AC consumption |
| previous_day_temp | Float | Previous day's average temperature in Celsius |

The day of the week ranges from 0 (Monday) to 6 (Sunday).

### Example Request

```json
{
    "month": 6,
    "day_of_week": 2,
    "previous_day_kwh": 5,
    "previous_week_avg": 4,
    "previous_day_temp": 35
}
```

### Example Response (Rounded)

```json
{
    "baseline_prediction": 5.0,
    "ml_prediction": 4.56
}
```

The previous-day consumption remains the default historical forecasting baseline.

The trained Linear Regression model provides an additional next-day AC electricity consumption forecast.

The AC model requires historical consumption data and does not directly estimate electricity consumption from AC tonnage or operating hours.

### 8.3 Prediction Fallback

If a trained model file is unavailable, the prediction modules provide the available baseline forecast with a null ML prediction where supported.

Invalid prediction inputs return HTTP status 422.

Machine learning forecasts operate separately from appliance usage optimization.

Appliance optimization uses reference or custom power ratings, usage hours and mathematical optimization strategies.

For detailed evaluation results, see [Model Evaluation](model_evaluation.md).

## 9. RAG Assistant API

### POST /rag/stream

Use the same JSON question as `/rag/ask` (1–500 characters, whitespace alone rejected). Production clients post to `/api/rag/stream`. Invalid input returns 422. Missing credentials or preparation failure returns 503. After HTTP 200 the response is UTF-8 `text/event-stream`. Each event ends with a blank line. Parse its data as JSON.

| Event | Data |
|---|---|
| sources | Array of unique retrieved filenames in retrieval order |
| delta | Generated text string, including whitespace |
| done | null on successful completion |
| error | Public failure message, including rate limit or truncation |

Only `done` indicates success. Keep partial text on error, cancellation or unexpected EOF. Do not automatically reconnect. See [streaming checks](platform_enhancement_report.md).

### POST /rag/ask

The RAG assistant answers electricity-related questions using the UnitGuard PK knowledge base.

### Technologies

- Scikit-learn TF-IDF.
- FAISS.
- LangChain.
- GroqCloud.
- GPT-OSS-20B.

The original pretrained sentence embedding model was replaced with TF-IDF to reduce deployment memory requirements.

The current implementation does not require PyTorch or external embedding model downloads.

### RAG Workflow

1. Load knowledge base documents.
2. Divide documents into smaller text chunks.
3. Convert text chunks into TF-IDF vectors.
4. Store vectors in a FAISS index.
5. Convert the user's question into a TF-IDF vector.
6. Retrieve relevant document chunks.
7. Prepare a context-based prompt using LangChain.
8. Generate an answer through GPT-OSS-20B.
9. Return the answer and retrieved source filenames.

The TF-IDF vectorizer and FAISS index are prepared automatically during the first retrieval request and cached for subsequent requests.

### Example Request

```json
{
    "question": "What is the difference between Balanced Reduction and Minimum Hours Reduction?"
}
```

Questions must contain between 1 and 500 characters and cannot consist only of whitespace.

### Example Response

```json
{
    "answer": "Balanced Reduction distributes usage reductions proportionally across flexible appliances. Minimum Hours Reduction uses linear programming to minimize total appliance usage reduction hours.",
    "sources": [
        "appliance_consumption.md"
    ]
}
```

This is an illustrative response. Actual generated answers and retrieved sources may vary.

### Response Fields

| Field | Description |
|---|---|
| answer | Generated knowledge-based answer |
| sources | Filenames of retrieved knowledge base documents |

### RAG Error Responses

| HTTP Status | Description |
|---|---|
| 422 | Invalid question or request validation error |
| 429 | AI usage limit reached |
| 502 | AI provider error |
| 503 | AI service connection failure |
| 500 | Internal RAG error |

### Configuration

The RAG assistant requires a valid GroqCloud API key.

Create a `.env` file in the repository root and configure:

```env
GROQ_API_KEY=your_api_key_here
```

The API key must never be included in frontend code or committed to GitHub.

Answer generation requires internet connectivity.

User questions and retrieved knowledge base context are transmitted to the external AI provider.

The assistant is limited to the project knowledge base. Generated answers may contain inaccuracies, and retrieved source filenames do not guarantee that every generated statement is supported.

The assistant should not be treated as an official electricity billing authority.

For implementation details, see [RAG Documentation](rag_documentation.md).

## 10. Input Validation

Pydantic validates incoming request data before it is passed to the application modules.

Additional logical validation is performed by the corresponding Python modules.

Validation includes:

- Positive target electricity units.
- Non-negative consumed electricity units.
- Valid billing-cycle duration.
- Completed days not exceeding billing-cycle duration.
- Valid appliance IDs.
- Positive appliance quantities.
- Positive custom power ratings.
- Appliance usage hours between 0 and 24.
- Minimum usage hours not exceeding current usage hours.
- Valid essential appliance status.
- Supported optimization strategy values.
- Valid machine learning prediction inputs.
- Valid RAG question length.

### HTTP Status Codes

| HTTP Status | Meaning |
|---|---|
| 200 | Request processed successfully |
| 422 | Invalid request data |
| 429 | External AI usage limit reached |
| 500 | Internal server error |
| 502 | External AI provider error |
| 503 | Service or model unavailable |

## 11. Automated Testing

UnitGuard PK uses Pytest and FastAPI TestClient to verify API functionality.

### API Test Files

| File | Purpose |
|---|---|
| tests/test_api.py | Budget, appliance and optimization API testing |
| tests/test_ml_api.py | Machine learning prediction API testing |
| tests/test_rag_api.py | RAG API validation and error handling |
| tests/test_dual_optimization.py | Dual-strategy optimization and API compatibility testing |

### Dual-Strategy Testing

The additional tests verify:

- Balanced proportional reductions.
- Minimum Hours Reduction.
- Equal achievable electricity savings.
- Essential appliance protection.
- Minimum usage constraints.
- Infeasible targets.
- Zero required savings.
- Multiple appliance quantities.
- Invalid optimization strategies.
- API integration for both strategies.
- Default API strategy compatibility.

### Run API Tests

```cmd
python -m pytest tests/test_api.py tests/test_ml_api.py tests/test_rag_api.py tests/test_dual_optimization.py -q
```

### Run the Complete Project Test Suite

```cmd
python -m pytest -q
```

Automated RAG API tests use mocked assistant responses and do not consume GroqCloud API allowance.

## 12. Production API Integration

The production application combines the React frontend and FastAPI backend into a single deployable service.

Production API requests use the `/api` prefix.

Examples:

```text
/api/health
/api/budget/assess
/api/appliances
/api/plan/optimize
/api/predict/billing
/api/predict/ac
/api/rag/ask
```

The application uses Docker for containerization and Render for online deployment.

For additional information, see [Deployment Documentation](deployment_documentation.md).

## 13. Current Limitations

- Appliance electricity consumption is estimated using constant power ratings and usage hours.
- Actual electricity consumption may vary with appliance efficiency and operating conditions.
- Balanced Reduction does not directly measure household comfort.
- Minimum usage requirements depend on user-provided preferences.
- Machine learning models do not consistently outperform their baselines across all evaluation metrics.
- The AC prediction model requires historical electricity consumption data.
- TF-IDF retrieval depends on word matching and may have difficulty understanding synonyms.
- RAG-generated answers may contain inaccuracies.
- External AI service availability and usage limits may affect the assistant.
- Electricity savings and consumption forecasts are estimates rather than guaranteed outcomes.

## 14. Implementation Files

| File | Purpose |
|---|---|
| app.py | FastAPI application and endpoint definitions |
| production.py | Production frontend and API integration |
| src/budget_assessment.py | Electricity budget assessment |
| src/appliance_manager.py | Appliance management and consumption estimation |
| src/plan_preparation.py | Optimization input preparation |
| src/plan_optimizer.py | Dual-strategy appliance optimization |
| src/prediction.py | Billing-cycle electricity prediction |
| src/appliance_prediction.py | Next-day AC consumption prediction |
| src/rag_documents.py | Knowledge base loading and chunking |
| src/rag_retrieval.py | TF-IDF vectorization and FAISS retrieval |
| src/rag_assistant.py | Knowledge-based answer generation |

---

UnitGuard PK — Intelligent Electricity Consumption and Budget Optimization System
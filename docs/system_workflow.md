# UnitGuard PK — System Workflow

## Budget Assessment and Appliance Plan Preparation

### Budget Assessment

The budget assessment module evaluates whether a household is likely to remain within its electricity consumption target.

The user provides:

- Target electricity units (kWh).
- Already consumed electricity units.
- Number of completed billing days.
- Total billing-cycle duration.

The system calculates average daily consumption, projected final consumption, remaining units, allowable daily consumption and required daily reduction.

### Assessment Signals

| Signal | Meaning |
|---|---|
| Green | Projected consumption is within the target. |
| Red | Projected consumption exceeds the target. |
| Pending | Insufficient consumption history is available. |

The appliance plan maker becomes available when the user receives a red signal and billing days remain.

If the target has already been exceeded, the system informs the user that further reductions can limit additional consumption but cannot restore the original target.

### Appliance Plan Preparation

The plan preparation module connects budget assessment with the appliance manager.

Selected appliances are classified as essential or flexible. Essential appliances are protected from usage reductions.

The system also estimates unaccounted consumption by comparing historical average daily consumption with selected appliance consumption. Any positive difference is treated as protected consumption.

The module calculates:

- Selected appliance consumption.
- Essential and flexible consumption.
- Estimated unaccounted consumption.
- Total protected consumption.
- Allowable flexible consumption.
- Required daily savings.
- Maximum theoretical savings.
- Minimum theoretical final consumption.
- Theoretical feasibility of achieving the target.

### Current Methodology and Limitations

The budget assessment uses a daily-average mathematical baseline as its primary forecasting method. A trained machine learning model provides an additional billing-cycle forecast.

Appliance consumption is estimated using reference or user-provided power ratings, operating hours and quantities. Actual consumption may differ from these estimates.

Unaccounted consumption is protected as a conservative planning assumption.

Theoretical feasibility does not guarantee practical feasibility. The SciPy optimization module applies practical usage constraints and calculates recommended appliance usage reductions.

Machine learning predictions are integrated as additional consumption forecasts and remain separate from appliance usage optimization.

## Appliance Plan Optimization

When the budget assessment generates a red signal during an active billing cycle, the user can select appliances and provide their usage information.

The plan preparation module calculates the required daily savings, protected consumption and available electricity budget.

The optimizer supports two strategies: Balanced Reduction,
which uses proportional mathematical calculations, and
Minimum Hours Reduction, which uses SciPy's `linprog()`
function for constrained linear programming.

### Optimization Constraints

- Reduction hours cannot be negative.
- Essential appliances cannot be reduced.
- Recommended usage cannot fall below the user's specified minimum usage hours.
- Unaccounted household consumption remains protected.

### Optimization Strategies

Balanced Reduction distributes usage reductions proportionally
across available flexible appliance hours.

Minimum Hours Reduction uses SciPy linear programming to
minimize total appliance usage reduction hours.

Both strategies respect essential appliance protection,
minimum usage hours and required electricity savings.

See [Optimization Methodology](optimization_methodology.md)
for mathematical details.
### Infeasible Targets

If the required savings exceed the maximum permitted savings, the optimizer generates the best feasible plan and reports the remaining shortfall.

If the electricity target has already been exceeded, the system cannot reverse previous consumption but can recommend reductions in future usage.

### Final Results

The optimization module calculates:

- Recommended usage hours for each appliance.
- Revised daily electricity consumption.
- Projected final billing-cycle consumption.
- Estimated daily electricity savings.
- Total estimated savings for the remaining billing cycle.
- Practical target feasibility.
- Remaining excess units, if applicable.

### Current Limitations

- Appliance consumption is estimated using power ratings and usage hours.
- Actual appliance consumption may vary.
- Minimum usage hours depend on user preferences.
- The optimizer minimizes reduction hours rather than directly measuring household comfort.
- Machine learning forecasts are available separately and do not directly determine appliance usage reductions.

## Machine Learning Forecasts

UnitGuard PK includes two trained machine learning models developed using Scikit-learn and historical electricity consumption data from the LUMS residential energy dataset.

### Billing-Cycle Prediction

The billing prediction module uses Improved Linear Regression to provide an additional forecast of final billing-cycle electricity consumption.

The model uses six input features, including the daily-average baseline estimate.

The trained model supports 28-day, 30-day and 31-day billing cycles.

The daily-average baseline remains the primary budget assessment method because the trained model does not consistently outperform it across all evaluation metrics.

### AC Consumption Prediction

The AC prediction module uses Linear Regression to provide an additional next-day electricity consumption forecast.

The model uses the following input features:

- Month.
- Day of the week.
- Previous day's AC consumption.
- Previous seven-day average AC consumption.
- Previous day's average temperature.

The previous-day baseline remains the default historical forecasting method.

The model cannot directly predict electricity consumption using only AC tonnage and operating hours. Therefore, appliance usage optimization continues to use wattage-based consumption estimates.

### Model Evaluation

Both machine learning models were evaluated using separate training, validation, chronological test and unseen-household test datasets.

The evaluation metrics include:

- Mean Absolute Error (MAE).
- Root Mean Squared Error (RMSE).
- Coefficient of Determination (R²).

Both selected models provide useful additional forecasts, although their performance relative to their baselines varies across evaluation metrics.

If trained model files are unavailable, the application can continue providing baseline forecasts.

Detailed evaluation results are available in [Model Evaluation](model_evaluation.md).

## RAG Assistant Workflow

UnitGuard PK includes a Retrieval-Augmented Generation (RAG) assistant that answers electricity-related questions using the project's knowledge base.

### Knowledge Base

The knowledge base contains four documents covering:

- Electricity budget assessment.
- Appliance consumption and optimization.
- Machine learning models and their limitations.
- Electricity consumption patterns and dataset insights.

### Retrieval and Answer Generation

The assistant follows these steps:

1. Loads the knowledge base documents.
2. Divides documents into smaller chunks of up to 800 characters with a 100-character overlap.
3. Fits normalized TF-IDF vectors over single words and pairs.
4. Stores document vectors in an in-memory FAISS index.
5. Converts the user's question into a vector using the fitted vocabulary.
6. Retrieves up to three chunks with positive similarity.
7. Combines the retrieved context and question using LangChain.
8. Generates an answer using GPT-OSS-20B through GroqCloud.
9. Returns the generated answer and retrieved source filenames.

The vector index and vectorizer are cached to reduce repeated processing.

### API Integration

The RAG assistant is accessible through the FastAPI endpoints `POST /rag/ask` (complete JSON) and `POST /rag/stream` (retrieved sources followed by text and a terminal event).

The endpoint validates user questions and handles invalid inputs, provider errors, connection failures and API usage limits.

The assistant requires internet connectivity and a valid GroqCloud API key.

### Limitations

- Generated answers may contain inaccuracies.
- The assistant is limited to the available knowledge base.
- Retrieved source filenames do not guarantee that every generated statement is supported.
- External API usage limits may affect availability.
- User questions and retrieved context are transmitted to the external AI provider.
- The assistant does not replace official electricity billing information.

The RAG assistant operates separately from the mathematical budget assessment, machine learning prediction and appliance optimization modules.

For detailed information, see [RAG Documentation](rag_documentation.md).

## Energy Insights and ML Performance Summaries

The project includes structured summaries of existing exploratory data analysis and machine learning evaluation results.

These summaries are stored in `frontend/src/data/projectInsights.json` and support the website's Energy Insights and ML Lab sections.

The summaries include:

- Dataset statistics.
- Monthly electricity consumption trends.
- City-wise consumption comparisons.
- Seasonal consumption patterns.
- Correlations with household and weather factors.
- Machine learning and baseline performance comparisons.

The results describe the analyzed household sample and should not be generalized to all Pakistani households.

Correlation indicates association and does not establish causation.

No additional model training or backend processing is required to display these summaries.

For further information, see [Website Insights Documentation](website_insights.md).

## Implementation Files

| File | Responsibility |
|---|---|
| `src/budget_assessment.py` | Budget calculations, signals and input validation |
| `src/appliance_manager.py` | Appliance selection and consumption estimation |
| `src/plan_preparation.py` | Integration and theoretical feasibility assessment |
| `src/plan_optimizer.py` | Constrained appliance usage optimization |
| `src/prediction.py` | Billing-cycle machine learning prediction |
| `src/appliance_prediction.py` | Next-day AC consumption prediction |
| `src/rag_documents.py` | Document loading and chunking |
| `src/rag_retrieval.py` | TF-IDF and FAISS retrieval |
| `src/rag_assistant.py` | LangChain answer generation and source references |
| `app.py` | FastAPI endpoints and module integration |
| `frontend/src/data/projectInsights.json` | EDA and ML performance summaries |

## Automated Testing

The project uses Pytest to verify calculations, input validation, optimization constraints, prediction functionality and API integration.

| Test File | Responsibility |
|---|---|
| `tests/test_appliance_manager.py` | Appliance management and consumption estimation |
| `tests/test_budget_assessment.py` | Budget assessment and signal validation |
| `tests/test_plan_preparation.py` | Plan preparation and theoretical feasibility |
| `tests/test_plan_optimizer.py` | Optimization constraints and practical feasibility |
| `tests/test_prediction.py` | Billing prediction functionality |
| `tests/test_appliance_prediction.py` | AC prediction functionality |
| `tests/test_bill_calculator.py` | Electricity consumption calculations |
| `tests/test_api.py` | Core FastAPI integration |
| `tests/test_ml_api.py` | Machine learning API integration |
| `tests/test_rag_api.py` | RAG API validation and error handling |

Automated RAG API tests use mocked assistant responses to avoid consuming GroqCloud API allowance.

## Overall System Workflow

The user enters electricity consumption and budget information through the frontend. FastAPI connects the frontend with the relevant backend modules.

The budget assessment module determines whether the user is likely to remain within the electricity target. Machine learning predictions provide additional consumption forecasts.

If the projected consumption exceeds the target and billing days remain, the appliance plan maker becomes available. The optimization module generates personalized usage recommendations while protecting essential appliances and respecting minimum usage requirements.

The final report displays revised consumption estimates, expected electricity savings and target feasibility.

The Energy Insights and ML Lab summaries provide supporting research findings and model evaluation results, while the RAG assistant answers questions using the project knowledge base.
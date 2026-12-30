# UnitGuard PK

## Intelligent Electricity Consumption and Budget Optimization System

UnitGuard PK is a data science project designed to help Pakistani households monitor electricity consumption, predict billing-cycle usage, and manage their electricity unit targets.

## Planned Features

- Billing-cycle electricity consumption prediction.
- Green and red consumption assessment.
- Personalized appliance usage recommendations.
- Appliance-level electricity consumption prediction.
- Optional appliance specifications and wattage.
- Protection of essential appliances.
- Constrained electricity usage optimization.
- Estimated electricity savings and final usage reports.
- Retrieval-Augmented Generation (RAG) assistant.

## Planned Technology Stack

- Python 3.12
- NumPy and Pandas
- Matplotlib and Seaborn
- Scikit-learn
- SciPy
- Jupyter Notebook
- FastAPI
- React
- Git and GitHub
- Vite and Recharts
- LangChain
- Scikit-learn TF-IDF
- FAISS
- GroqCloud (GPT-OSS-20B)
- Pytest

## Planned Data Sources

- LUMS Residential Energy and Weather Data Pakistan (REWD-P)
- K-Electric energy consumption calculator

LUMS data is used for exploratory data analysis and machine learning experiments. K-Electric is the primary reference source for appliance specifications and electricity consumption estimates.

NEECA was investigated as a potential supplementary source, but its interactive appliance calculator was unavailable during data collection.

## Installation

### Prerequisites

- Python 3.12
- Git
- Node.js and npm for frontend development

### Clone the Repository

Copy the repository HTTPS URL from GitHub and run:

    git clone REPOSITORY_URL
    cd UnitGuard-PK

Replace REPOSITORY_URL with the actual repository URL.

### Create a Virtual Environment

    py -3.12 -m venv .venv

### Activate the Environment (Windows CMD)

    .venv\Scripts\activate.bat

### Install Dependencies

    python -m pip install --upgrade pip
    python -m pip install --no-cache-dir -r requirements.txt

### Verify Installation

    python -m pip check

### Launch Jupyter Notebook

    python -m notebook

## Development Workflow

The project uses separate development branches:

- main: Stable and reviewed project version.
- feature/data-ml: Data science and machine learning.
- feature/app-optimization: Application and optimization.

Changes are reviewed and integrated into main through pull requests.

## Team Responsibilities

### Teammate A — Data Science and Machine Learning

- Dataset exploration and preprocessing
- Data visualization
- Feature engineering
- Machine learning training and evaluation
- Prediction modules

### Teammate B — Application and Optimization

- Appliance reference data
- Budget assessment
- Appliance management
- Usage optimization
- Backend and frontend development

Both teammates contribute to testing, documentation, integration and deployment.

## Project Status

Day 1: Repository initialization, dependency configuration, and development environment setup.

- [x] Final dataset documentation
- [x] Household energy data preprocessing
- [x] Weather data preprocessing
- [x] Household metadata preprocessing
- [x] Dataset integration and validation
- [x] Candidate ML dataset preparation
- [x] Appliance selection and category filtering
- [x] Appliance consumption estimation
- [x] Custom wattage support
- [x] Appliance input validation
- [x] Essential appliance classification
- [x] Appliance manager unit testing (58 test cases passed)
- [x] Mathematical budget assessment
- [x] Green and red consumption signals
- [x] Billing-cycle input validation
- [x] Insufficient consumption history handling
- [x] Conditional appliance plan preparation
- [x] Essential and unaccounted consumption protection
- [x] Theoretical feasibility assessment
- [x] Automated budget assessment testing
- [x] Automated plan preparation testing
- [x] SciPy-based appliance usage optimization
- [x] Machine learning prediction integration
- [x] SciPy appliance usage optimization
- [x] Essential appliance protection
- [x] Minimum usage constraints
- [x] Practical feasibility analysis
- [x] Revised electricity consumption estimation
- [x] Automated optimizer testing
- [x] Standalone AC data extraction
- [x] AC data preprocessing and daily aggregation
- [x] AC feature engineering
- [x] AC model training and evaluation
- [x] AC prediction module and automated testing
- [x] Billing consumption prediction API
- [x] AC consumption prediction API
- [x] Missing-model fallback handling
- [x] Automated ML API testing
- [x] React frontend initialization
- [x] Electricity budget input form
- [x] FastAPI frontend integration
- [x] Green/Red assessment dashboard
- [x] Functional appliance plan maker
- [x] Detailed optimization report
- [x] Recharts consumption visualization
- [x] Frontend production build
- [x] RAG knowledge base preparation
- [x] Document loading and chunking
- [x] Lightweight TF-IDF text vectorization
- [x] FAISS similarity-based retrieval
- [x] LangChain answer generation
- [x] RAG source citations
- [x] RAG API integration and automated testing
- [x] Website EDA and ML performance summaries
- [x] RAG documentation
- [x] Lightweight RAG implementation
- [x] TF-IDF retrieval testing
- [x] Lightweight RAG answer generation testing
- [x] Production dependency optimization
- [x] Updated RAG documentation
- [x] Lightweight RAG production verification

## Datasets

UnitGuard PK uses two complementary datasets.

### LUMS Residential Energy and Weather Data – Pakistan

This dataset provides measured household electricity consumption, appliance-level measurements, weather data and household metadata.

Initial audit findings:

- 69 raw energy CSV files.
- 10 identical duplicate files identified.
- 59 unique household files across six cities.
- 6 weather CSV files.
- 1 household metadata workbook.
- 99 standalone AC channels across 43 households.
- 9 combined AC channels identified for exclusion from standalone AC model training.
- One-minute dominant sampling intervals in the inspected samples.

This dataset will support exploratory data analysis and machine learning model training.

Source: https://lei.lums.edu.pk/datasets/residential-energy-and-weather-data-pakistan.html

### K-Electric Appliance Reference Dataset

The reference dataset contains 130 appliance entries across 16 categories.

It has been transformed into a structured nine-column format containing unique appliance IDs, appliance names, specifications, technology labels, reference wattages and source information.

This dataset will support appliance selection and mathematical electricity consumption estimation.

Source: https://ke.com.pk/energy-conservation/energy-consumption-calculator/

Raw datasets are maintained locally and excluded from the repository.

The processed appliance reference dataset (`data/reference/appliance_specifications.csv`) is included for academic project reproducibility. Reference values are attributed to K-Electric. Redistribution permission has not been independently confirmed.

### Processed Dataset Summary

| Dataset | Rows | Columns |
|---|---:|---:|
| Household daily energy | 21,500 | 12 |
| Household quality report | 59 | 14 |
| Daily weather | 3,114 | 10 |
| Household metadata | 59 | 12 |
| Integrated master dataset | 21,500 | 32 |
| Candidate ML dataset | 18,578 | 32 |

The integrated dataset covers 59 households across six Pakistani cities. The candidate ML dataset contains eligible daily observations from 57 households.

Raw and processed LUMS datasets are maintained locally and excluded from GitHub. They can be regenerated using `notebooks/02_data_preprocessing.ipynb`.

For detailed preprocessing methodology and data quality findings, see the [Dataset Description](docs/dataset_description.md).

For detailed information, see:

- [LUMS Dataset Description](docs/dataset_description.md)
- [Appliance Reference Sources](docs/appliance_reference_sources.md)
- [Appliance Manager Documentation](docs/appliance_manager.md)
- [System Workflow](docs/system_workflow.md)

## Application Modules

| Module | Purpose | Status |
|---|---|---|
| Appliance Manager | Appliance selection, power ratings and consumption estimation | Completed |
| Budget Assessment | Consumption projection and target assessment | Completed |
| Plan Preparation | Protected consumption and theoretical feasibility analysis | Completed |
| Plan Optimizer | Constrained appliance usage reduction using SciPy | Completed |
| ML Prediction | Machine learning-based consumption prediction | Completed |
| RAG Assistant | Knowledge-based question answering and source retrieval | Completed |

The application uses a mathematical baseline for primary budget assessment, SciPy for constrained appliance usage optimization and trained machine learning models for additional consumption forecasts. The RAG assistant provides knowledge-based answers to electricity-related questions.

## Automated Testing

UnitGuard PK uses Pytest to verify application functionality, numerical calculations, input validation and module integration.

The completed application test modules cover:

- Appliance selection and consumption estimation.
- Budget assessment and consumption signals.
- Billing-cycle special cases.
- Invalid input handling.
- Essential appliance protection.
- Plan preparation and theoretical feasibility.

Run the completed application tests using:

```bash
python -m pytest tests/test_appliance_manager.py tests/test_budget_assessment.py tests/test_plan_preparation.py -v
```

**Current testing status:** 131 automated application tests passed successfully.

## Exploratory Data Analysis and Feature Engineering

The household electricity dataset has been analyzed to identify consumption patterns and prepare supervised learning examples for billing-cycle prediction.

**Current testing status:** 203 automated tests passed successfully.

### Data Science Progress

| Component | Status |
|---|---|
| Dataset acquisition and exploration | Completed |
| Data cleaning and preprocessing | Completed |
| Weather and household data integration | Completed |
| Exploratory data analysis | Completed |
| Billing-cycle feature engineering | Completed |
| Feature validation | Completed |
| Preliminary baseline evaluation | Completed |
| Machine learning model training | Completed |
| AC-specific model development | Completed |

### Engineered Billing Dataset

- 45,950 supervised learning examples.
- 1,606 constructed billing cycles.
- 54 unique households.
- Five numerical input features.
- One regression target.
- Support for 28-day, 30-day and 31-day billing cycles in the training dataset.

### Preliminary Baseline Results

| Metric | Value |
|---|---:|
| MAE | 60.62 kWh |
| RMSE | 119.38 kWh |
| R² | 0.8366 |

These results represent the mathematical baseline evaluated across the complete engineered dataset. Subsequent machine learning experiments used separate training, validation, chronological test and unseen-household test datasets. See `docs/model_evaluation.md` for independent evaluation results.

### Data Science Implementation Files

| File | Purpose |
|---|---|
| `notebooks/03_data_visualization.ipynb` | Exploratory data analysis and visualizations |
| `notebooks/04_model_training.ipynb` | Feature engineering, validation and baseline evaluation |
| `src/feature_engineering.py` | Reusable billing-cycle feature generation |

For detailed dataset information, see [Dataset Description](docs/dataset_description.md).

## Appliance Usage Optimization

UnitGuard PK uses SciPy linear programming to generate personalized electricity-saving plans when projected consumption exceeds the user's target.

The optimizer considers:

- Appliance power ratings and quantities.
- Current daily usage hours.
- Minimum required usage hours.
- Essential appliance protection.
- Required daily electricity savings.
- Protected unaccounted electricity consumption.

The objective is to achieve the required electricity savings while minimizing total appliance usage reduction hours.

If the target cannot be achieved within the specified constraints, the system recommends maximum feasible savings and reports the remaining shortfall.

### Optimization Outputs

- Recommended usage hours for each appliance.
- Daily electricity savings.
- Total estimated savings for the remaining billing cycle.
- Revised projected electricity consumption.
- Practical target feasibility.
- Remaining excess units, if applicable.

Implementation: `src/plan_optimizer.py`

Testing: `python -m pytest -q`

The test suite covers budget assessment, appliance management, optimization, ML predictions, API integration and RAG error handling.

Appliance consumption estimates are based on power ratings and usage hours. Actual electricity consumption may vary.

## Billing Cycle Prediction Model

Four machine learning model configurations were evaluated using household-based and chronological dataset splitting.

| Model | Validation MAE | RMSE | R² |
|---|---:|---:|---:|
| Daily Average Baseline | 86.1594 | 157.0483 | 0.8562 |
| Linear Regression | 87.5532 | 152.6761 | 0.8641 |
| Random Forest | 119.1343 | 227.2960 | 0.6989 |
| Gradient Boosting | 108.1941 | 216.2723 | 0.7274 |
| Improved Linear Regression | 85.1860 | 150.9774 | 0.8671 |

Improved Linear Regression was selected as the final ML model. It achieved lower RMSE and higher R² than the baseline on both independent test datasets, but slightly higher MAE.

The daily-average baseline remains the primary budget assessment method. The trained model provides an additional electricity consumption forecast.

The trained model is stored in `models/billing_model.joblib`.

The prediction function is implemented in `src/prediction.py`.

## Backend API

The project uses FastAPI to connect the electricity budget assessment, appliance selection and optimization modules with the frontend.

### Start the Backend

```cmd
python -m uvicorn app:app --reload
```

API URL: http://127.0.0.1:8000

Interactive documentation: http://127.0.0.1:8000/docs

### API Endpoints

| Method | Endpoint |
|---|---|
| GET | / |
| GET | /health |
| POST | /budget/assess |
| GET | /appliances/categories |
| GET | /appliances |
| POST | /plan/optimize |
| POST | /predict/billing |
| POST | /predict/ac |
| POST | /rag/ask |

Detailed documentation is available in [API Documentation](docs/api_documentation.md).

### API Testing

```cmd
python -m pytest tests/test_api.py -q
```

The API integration test suite contains 20 automated tests.

### AC Electricity Consumption Prediction

UnitGuard PK includes an appliance-level Linear Regression model trained using historical AC consumption data from the LUMS residential energy dataset.

The final dataset contains 28,740 daily records across 39 households.

| Evaluation Dataset | MAE | RMSE | R² |
|---|---:|---:|---:|
| Validation | 2.0123 | 3.5192 | 0.7482 |
| Chronological test | 1.2213 | 2.1327 | 0.7726 |
| Unseen households | 1.2022 | 2.4228 | 0.8473 |

The model provides an additional next-day AC consumption forecast when historical readings are available. The Previous Day baseline remains the default historical forecasting method.

Wattage-based estimation is used when historical readings are unavailable.

For detailed results, see [Model Evaluation](docs/model_evaluation.md).

## React Frontend

UnitGuard PK provides a responsive electricity management dashboard developed using React, Vite and Recharts.

### Frontend Features

- Electricity budget input form
- Green, Red and Pending assessment signals
- Projected electricity consumption
- Remaining units and allowed daily consumption
- Conditional appliance plan maker
- Appliance category and specification selection
- Custom wattage and quantity inputs
- Essential appliance protection
- Minimum usage hour constraints
- Optimized appliance recommendations
- Electricity savings and feasibility report
- Consumption comparison charts

### Run the Application Locally

Start the backend from the repository root with the Python virtual environment activated:

```bash
python -m uvicorn app:app --reload
```

Start the frontend in a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173/

Backend API documentation: http://127.0.0.1:8000/docs

### Production Build

```bash
cd frontend
npm run build
```

For more information, see [Frontend Documentation](docs/frontend_documentation.md).

## Machine Learning API Integration

UnitGuard PK provides two machine learning prediction endpoints through FastAPI.

| Endpoint | Purpose |
|---|---|
| POST /predict/billing | Predict final billing-cycle consumption |
| POST /predict/ac | Predict next-day AC consumption |

Both endpoints provide a baseline prediction and an additional ML forecast when the trained model is available.

The daily-average baseline remains the primary method for electricity budget assessment. The AC prediction model is an experimental forecasting feature and is separate from appliance usage optimization.

Missing model files are handled through baseline fallback.

The ML prediction endpoints are covered by 11 automated API tests.

For request examples and response details, see [API Documentation](docs/api_documentation.md).

For model performance and limitations, see [Model Evaluation](docs/model_evaluation.md).

## RAG Assistant

UnitGuard PK includes a knowledge-based assistant developed using Scikit-learn TF-IDF, FAISS, LangChain and GPT-OSS-20B through GroqCloud.

The assistant retrieves relevant information from the project knowledge base and generates answers with source references.

### Lightweight RAG Implementation

The original Sentence Transformers embedding model was replaced with TF-IDF to reduce deployment memory requirements.

The updated implementation removes the need for PyTorch and external embedding model downloads while preserving knowledge-based retrieval and answer generation.

Both trained electricity prediction models remain unchanged.

### RAG Configuration

Create a GroqCloud API key at https://console.groq.com/keys.

Copy `.env.example` to `.env` and set the `GROQ_API_KEY` environment variable.

For online deployment, configure the API key through the hosting platform's environment variables.

Never commit the actual API key to GitHub.

The TF-IDF vectorizer and FAISS index are prepared automatically during the first request. Answer generation requires internet connectivity.

For implementation details, see [RAG Documentation](docs/rag_documentation.md).

## Website Energy Insights and ML Lab

The project includes structured EDA and ML evaluation summaries in `frontend/src/data/projectInsights.json`.

These summaries support monthly consumption trends, city comparisons, seasonal analysis, correlation visualizations and model performance comparisons.

See [Website Insights Documentation](docs/website_insights.md).

## Project Limitations

- Electricity consumption estimates may differ from actual usage.
- Machine learning models do not consistently outperform their baselines across all evaluation metrics.
- Dataset findings represent the analyzed households rather than all Pakistani households.
- RAG-generated answers may contain inaccuracies.
- TF-IDF retrieval depends on word matching and may be less effective at understanding synonyms and semantic relationships.
- External AI service availability and usage limits may affect the assistant.

## Complete Website Interface

UnitGuard PK provides five integrated website sections:

| Section | Functionality |
|---|---|
| Dashboard | Electricity budget assessment, consumption forecasts and optimized usage plans |
| Energy Insights | Interactive visualization of historical electricity consumption patterns |
| ML Lab | Model performance comparison and live AC consumption prediction |
| AI Assistant | Knowledge-based electricity guidance using RAG |
| About | Project overview, technologies, team contributions and limitations |

The frontend uses React, Vite, Recharts, Lucide React and responsive CSS. Navigation preserves previously entered information and generated results during the current session.

### Frontend Verification

Run the following commands from the frontend directory:

```bash
npm ci
npm run lint
npm run build
```

During local development, the Vite proxy connects the frontend to the FastAPI backend. Production deployment configuration is handled separately.
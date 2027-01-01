# UnitGuard-PK

### Intelligent Electricity Consumption and Budget Optimization System

UnitGuard-PK is an Introduction to Data Science semester project designed to help Pakistani households monitor electricity consumption, predict billing-cycle usage and manage their electricity unit targets.

The system combines data analysis, machine learning, mathematical optimization and Retrieval-Augmented Generation (RAG) to provide electricity consumption insights and personalized appliance usage recommendations through an interactive website.

**GitHub Repository:** https://github.com/farhan162007/UnitGuard-PK

---

## 1. Project Objectives

- Help households manage their electricity unit targets.
- Predict final billing-cycle electricity consumption.
- Identify historical electricity consumption patterns.
- Generate personalized appliance usage recommendations.
- Protect essential appliances and minimum usage requirements.
- Compare machine learning predictions with mathematical baselines.
- Provide knowledge-based electricity guidance through an AI assistant.
- Present electricity consumption insights through an accessible and interactive interface.

## 2. Key Features

### Electricity Budget Assessment

- Monthly electricity unit target assessment.
- Green, Red and Pending budget signals.
- Remaining electricity budget calculation.
- Mathematical and machine learning consumption forecasts.
- Dynamic interface colours based on budget status.
- Support for different billing-cycle durations.

### Intelligent Appliance Planner

- Conditional appliance usage planning.
- 130 appliance reference entries across 16 categories.
- Appliance-specific icons.
- Appliance category and specification selection.
- Custom wattage and quantity support.
- Dynamic appliance addition, editing and deletion.
- Essential appliance protection.
- Minimum usage hour constraints.
- Balanced Reduction strategy.
- Minimum Hours Reduction strategy.
- Electricity savings and target feasibility reports.

### Energy Insights

- Interactive electricity consumption visualizations.
- Monthly, seasonal and city-wise consumption comparisons.
- Household and weather correlation analysis.
- Consumption distributions and grouped analysis.
- Interactive research filters.
- Enlarged chart views and supported data downloads.
- Historical electricity consumption insights based on measured household data.

### Machine Learning Lab

- Billing-cycle electricity consumption prediction.
- Next-day AC electricity consumption prediction.
- Mathematical baseline comparisons.
- Model performance visualizations.
- Independent chronological and unseen-household evaluation results.
- MAE, RMSE and R² metrics.

### AI Assistant

- Retrieval-Augmented Generation-based electricity guidance.
- Knowledge-based answers using project documentation.
- Progressive response streaming.
- Retrieved source references.
- Safe Markdown rendering.
- Cancellation and retry functionality.
- Error handling for external AI service limitations.

### User Interface

- Responsive React-based interface.
- Permanent red brand identity.
- Dynamic neutral, green and red budget colours.
- Day and Night appearance modes.
- Persistent theme preference using localStorage.
- Transparent official logo with theme-compatible variants.
- Consistent typography, layouts and navigation across both themes.
- Application state preservation when switching themes.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Python 3.12 | Backend and data science development |
| NumPy | Numerical calculations |
| Pandas | Data processing and analysis |
| Matplotlib | Data visualization |
| Seaborn | Statistical visualization |
| Scikit-learn | Machine learning and TF-IDF vectorization |
| SciPy | Constrained mathematical optimization |
| Joblib | Saving and loading trained models |
| Jupyter Notebook | Data exploration and model development |
| FastAPI | Backend API development |
| React | Component-based frontend development |
| Vite | Frontend development and production build |
| JavaScript | Frontend logic and interactions |
| Recharts | Interactive charts |
| Lucide React | Website icons |
| CSS | Responsive styling and theme management |
| localStorage | Theme preference persistence |
| LangChain | RAG answer generation |
| FAISS | Document similarity retrieval |
| GroqCloud | AI model inference |
| GPT-OSS-20B | Knowledge-based answer generation |
| Pytest | Automated testing |
| Docker | Application containerization |
| Render | Online deployment |
| Git and GitHub | Version control and collaboration |

## 4. Data Sources

UnitGuard-PK uses two complementary data sources.

### 4.1 LUMS Residential Energy and Weather Data Pakistan

The LUMS REWD-P dataset provides measured household electricity consumption, appliance-level measurements, weather information and household metadata.

The dataset is used for exploratory data analysis, consumption pattern identification, billing-cycle prediction and appliance-level AC prediction.

#### Initial Dataset Audit

| Component | Count |
|---|---:|
| Raw energy CSV files | 69 |
| Identical duplicate files | 10 |
| Unique household energy files | 59 |
| Pakistani cities | 6 |
| Weather CSV files | 6 |
| Household metadata workbooks | 1 |
| Standalone AC channels | 99 |
| Households containing standalone AC channels | 43 |
| Combined AC channels excluded | 9 |

The dominant sampling interval in the inspected electricity measurements was one minute.

**Source:** [LUMS Residential Energy and Weather Data Pakistan](https://lei.lums.edu.pk/datasets/residential-energy-and-weather-data-pakistan.html)

### 4.2 K-Electric Appliance Reference Dataset

The K-Electric energy consumption calculator is used as the primary reference source for appliance specifications and power ratings.

The prepared reference dataset contains:

- 130 appliance entries.
- 16 appliance categories.
- Unique appliance IDs.
- Appliance specifications.
- Technology classifications.
- Reference power ratings.
- Source information.

The reference dataset is used for appliance selection and mathematical electricity consumption estimation.

**Source:** [K-Electric Energy Consumption Calculator](https://ke.com.pk/energy-conservation/energy-consumption-calculator/)

NEECA was investigated as a supplementary reference source, but its interactive appliance calculator was unavailable during data collection.

### Data Availability

Raw and processed LUMS datasets are maintained locally and excluded from the GitHub repository.

The appliance reference dataset is available at:

`data/reference/appliance_specifications.csv`

Reference values are attributed to K-Electric. Redistribution permission has not been independently confirmed.

The website uses prepared research summaries rather than distributing the complete raw household dataset.

## 5. Data Preprocessing

The household electricity, weather and metadata datasets were cleaned, processed and integrated before analysis and model development.

The preprocessing workflow includes:

1. Dataset acquisition and inspection.
2. Duplicate household file detection.
3. Missing and invalid value identification.
4. Electricity measurement aggregation.
5. Daily weather data preparation.
6. Household metadata cleaning.
7. Dataset integration.
8. Data quality validation.
9. Candidate machine learning dataset preparation.

### Processed Dataset Summary

| Dataset | Rows | Columns |
|---|---:|---:|
| Household daily energy | 21,500 | 12 |
| Household quality report | 59 | 14 |
| Daily weather | 3,114 | 10 |
| Household metadata | 59 | 12 |
| Integrated master dataset | 21,500 | 32 |
| Candidate ML dataset | 18,578 | 32 |

The integrated dataset covers 59 households across six Pakistani cities.

The candidate machine learning dataset contains 18,578 eligible daily observations from 57 households.

Detailed preprocessing information is available in the [Dataset Description](docs/dataset_description.md).

## 6. Exploratory Data Analysis

Exploratory data analysis was performed to understand household electricity consumption patterns and relationships between electricity usage, weather conditions and household characteristics.

### Overall Consumption Statistics

| Statistic | Value |
|---|---:|
| Unique household files | 59 |
| Analyzed households | 57 |
| Cities | 6 |
| Eligible daily observations | 18,578 |
| Mean daily consumption | 17.94 kWh |
| Median daily consumption | 12.30 kWh |

### City-wise Average Daily Consumption

| City | Average Daily Consumption |
|---|---:|
| Lahore | 25.70 kWh |
| Karachi | 23.15 kWh |
| Multan | 18.14 kWh |
| Peshawar | 16.43 kWh |
| Islamabad | 14.87 kWh |
| Skardu | 6.14 kWh |

### Monthly Average Daily Consumption

| Month | Average Daily Consumption |
|---|---:|
| January | 12.09 kWh |
| February | 10.42 kWh |
| March | 10.72 kWh |
| April | 13.57 kWh |
| May | 24.21 kWh |
| June | 30.02 kWh |
| July | 29.56 kWh |
| August | 22.65 kWh |
| September | 23.03 kWh |
| October | 17.41 kWh |
| November | 11.36 kWh |
| December | 11.11 kWh |

### Seasonal Average Daily Consumption

| Season | Average Daily Consumption |
|---|---:|
| Winter | 11.23 kWh |
| Spring | 15.99 kWh |
| Summer | 27.39 kWh |
| Autumn | 17.30 kWh |

### Selected Correlation Results

| Variable | Correlation with Daily Consumption |
|---|---:|
| Temperature | 0.475 |
| Number of ACs | 0.428 |
| Number of fans | 0.342 |
| House area | 0.274 |
| Number of rooms | 0.252 |
| Number of refrigerators | 0.247 |
| Number of residents | 0.006 |
| Humidity | -0.025 |

These findings describe the analyzed household sample and should not be generalized to all Pakistani households.

Correlation indicates association and does not establish causation.

Interactive versions of these findings are available in the Energy Insights section.

Additional research summaries are prepared from processed datasets using the aggregate export workflow. Historical research findings remain independent of an individual user's electricity budget status.

## 7. Machine Learning

UnitGuard-PK includes two trained machine learning models developed using Scikit-learn.

### 7.1 Billing-Cycle Electricity Consumption Prediction

The billing prediction model provides an additional forecast of final electricity consumption during an active billing cycle.

#### Engineered Dataset

- 45,950 supervised learning examples.
- 1,606 constructed billing cycles.
- 54 unique households.
- Support for 28-day, 30-day and 31-day billing cycles.

#### Input Features

- Consumed electricity units.
- Completed billing days.
- Total billing-cycle days.
- Remaining billing days.
- Average daily electricity consumption.
- Mathematical baseline estimate for the improved model.

The regression target is actual remaining electricity consumption.

#### Preliminary Baseline Evaluation

| Metric | Value |
|---|---:|
| MAE | 60.62 kWh |
| RMSE | 119.38 kWh |
| R² | 0.8366 |

These preliminary results were calculated across the complete engineered dataset. Independent evaluation was performed using separate validation and test datasets.

#### Model Comparison

| Model | Validation MAE | RMSE | R² |
|---|---:|---:|---:|
| Daily Average Baseline | 86.1594 | 157.0483 | 0.8562 |
| Linear Regression | 87.5532 | 152.6761 | 0.8641 |
| Random Forest | 119.1343 | 227.2960 | 0.6989 |
| Gradient Boosting | 108.1941 | 216.2723 | 0.7274 |
| Improved Linear Regression | 85.1860 | 150.9774 | 0.8671 |

Improved Linear Regression was selected as the final billing-cycle machine learning model.

#### Independent Test Results

| Dataset | Method | MAE | RMSE | R² |
|---|---|---:|---:|---:|
| Chronological | Baseline | 70.5493 | 125.6041 | 0.8373 |
| Chronological | Improved LR | 70.9401 | 119.2335 | 0.8534 |
| Unseen households | Baseline | 47.8193 | 88.2770 | 0.8589 |
| Unseen households | Improved LR | 48.8104 | 86.3218 | 0.8651 |

The selected model achieved lower RMSE and higher R² on both independent test datasets, although its MAE was slightly higher.

Therefore, the daily-average baseline remains the primary budget assessment method, while the trained model provides an additional forecast.

**Model:** `models/billing_model.joblib`

**Implementation:** `src/prediction.py`

### 7.2 AC Electricity Consumption Prediction

The AC prediction model estimates next-day electricity consumption using historical AC consumption and weather information.

#### Dataset Summary

- 99 standalone AC channels identified during the initial audit.
- 28,740 eligible daily records used in the final dataset.
- 39 households represented in the final dataset.

Combined appliance channels were excluded from standalone AC model development.

#### Input Features

- Month.
- Day of the week.
- Previous day's AC consumption.
- Previous seven-day average AC consumption.
- Previous day's average temperature.

#### Model Comparison

| Model | Validation MAE | RMSE | R² |
|---|---:|---:|---:|
| Previous Day Baseline | 1.8787 | 3.6070 | 0.7354 |
| Linear Regression | 2.0123 | 3.5192 | 0.7482 |
| Gradient Boosting | 2.2448 | 3.7743 | 0.7103 |
| Previous Week Baseline | 2.2616 | 4.1286 | 0.6534 |
| Random Forest | 2.3644 | 3.8479 | 0.6989 |

Linear Regression was selected as the final AC machine learning model.

#### Independent Test Results

| Dataset | Method | MAE | RMSE | R² |
|---|---|---:|---:|---:|
| Chronological | Previous Day Baseline | 1.1663 | 2.3107 | 0.7330 |
| Chronological | Linear Regression | 1.2213 | 2.1327 | 0.7726 |
| Unseen households | Previous Day Baseline | 1.2279 | 2.7631 | 0.8014 |
| Unseen households | Linear Regression | 1.2022 | 2.4228 | 0.8473 |

The previous-day baseline remains the default historical forecasting method.

The trained model provides an additional next-day AC consumption forecast when historical measurements are available.

It does not directly predict consumption from AC tonnage or operating hours. Appliance usage planning uses wattage-based estimates instead.

**Model:** `models/ac_consumption_model.joblib`

**Implementation:** `src/appliance_prediction.py`

### 7.3 Evaluation Metrics

| Metric | Meaning |
|---|---|
| MAE | Average absolute prediction error |
| RMSE | Prediction error with greater emphasis on large errors |
| R² | Proportion of target variation explained by the model |

Both models were evaluated using separate training, validation, chronological test and unseen-household test datasets.

Detailed methodology and results are available in [Model Evaluation](docs/model_evaluation.md).

## 8. Electricity Budget Assessment

The budget assessment module determines whether a household is likely to remain within its electricity consumption target.

### User Inputs

- Target electricity units.
- Already consumed electricity units.
- Completed billing days.
- Total billing-cycle duration.

### Assessment Signals

| Signal | Meaning |
|---|---|
| Green | Projected consumption is within the target |
| Red | Projected consumption exceeds the target |
| Pending | Insufficient consumption history is available |

### Main Calculations

Average daily consumption:

    Average = Consumed Units / Completed Days

Projected final consumption:

    Projection = Average × Billing Cycle Days

Remaining electricity units:

    Remaining Units = Target Units - Consumed Units

Allowed daily consumption:

    Allowed Daily Units = max(0, Remaining Units / Remaining Days)

The application handles special cases, including zero completed days, completed billing cycles and already exceeded electricity targets.

The appliance plan maker becomes available when the assessment is Red and billing days remain.

The interface reflects the current assessment using semantic colours. Theme switching does not affect the underlying assessment or calculations.

**Implementation:** `src/budget_assessment.py`

## 9. Appliance Management

The appliance manager allows users to select household appliances and provide their daily usage information.

Supported inputs include:

- Appliance category.
- Appliance specification.
- Reference power rating.
- Custom wattage.
- Daily usage hours.
- Appliance quantity.
- Essential appliance classification.
- Minimum usage hours.

Daily electricity consumption is calculated as:

    Daily kWh = Power (W) × Quantity × Usage Hours / 1000

Custom wattage takes priority over the reference power rating when provided.

The interface supports dynamic appliance addition, editing and deletion. Appliance-specific icons improve catalogue navigation.

**Implementation:** `src/appliance_manager.py`

## 10. Appliance Usage Optimization

UnitGuard-PK provides two optimization strategies for generating personalized electricity-saving plans.

Both strategies consider:

- Appliance power ratings.
- Appliance quantities.
- Current usage hours.
- Minimum usage requirements.
- Essential appliance protection.
- Required daily electricity savings.
- Protected unaccounted electricity consumption.

Unaccounted consumption is estimated from the positive difference between historical average daily consumption and selected appliance consumption.

This consumption is protected as a conservative planning assumption.

### 10.1 Balanced Reduction

Balanced Reduction distributes electricity-saving recommendations proportionally across the available flexible usage hours of selected appliances.

Available flexibility:

    Flexibility = Current Hours - Minimum Hours

Essential appliances have zero available flexibility.

Maximum possible daily savings:

    Maximum Savings = Sum of (Power × Quantity × Flexibility / 1000)

Reduction ratio:

    Ratio = min(Required Savings, Maximum Savings) / Maximum Savings

If maximum possible savings are zero, the ratio is set to zero.

Recommended usage:

    Recommended Hours = Current Hours - (Flexibility × Ratio)

Balanced Reduction is the default strategy in the website interface.

### 10.2 Minimum Hours Reduction

Minimum Hours Reduction uses SciPy linear programming to minimize the total number of appliance usage hours removed while achieving the required electricity savings.

The optimization objective is:

    Minimize the sum of appliance reduction hours

The constraints ensure that:

- Required achievable electricity savings are obtained.
- Essential appliances are not reduced.
- Reduction hours are non-negative.
- Recommended usage does not fall below minimum usage hours.

This strategy generally prioritizes appliances with higher effective power ratings because they provide greater electricity savings per hour of reduction.

Minimum Hours Reduction remains the default strategy for API requests that do not specify a strategy.

### 10.3 Strategy Comparison

| Property | Balanced Reduction | Minimum Hours Reduction |
|---|---|---|
| Method | Proportional calculation | SciPy linear programming |
| Objective | Distribute flexibility proportionally | Minimize total reduction hours |
| Essential protection | Yes | Yes |
| Minimum hours protection | Yes | Yes |
| Maximum feasible savings | Same | Same |
| Machine learning required | No | No |
| Website default | Yes | No |
| API default | No | Yes |

### 10.4 Mathematical Verification

The balanced reduction formula was independently verified using Pandas in Jupyter Notebook.

For a required daily saving of 3 kWh:

| Appliance | Watts | Current Hours | Minimum Hours |
|---|---:|---:|---:|
| AC | 1200 | 5 | 2 |
| Fan | 100 | 10 | 2 |
| TV | 200 | 5 | 1 |

Maximum possible daily savings:

    5.2 kWh

Balanced reduction ratio:

    3 / 5.2 = 0.576923

#### Recommended Usage Hours

| Appliance | Original | Balanced | Minimum Hours |
|---|---:|---:|---:|
| AC | 5.0000 | 3.2692 | 2.5000 |
| Fan | 10.0000 | 5.3846 | 10.0000 |
| TV | 5.0000 | 2.6923 | 5.0000 |

Both strategies achieve 3 kWh of daily electricity savings before rounding.

However, the distribution of recommended usage hours differs.

### 10.5 Infeasible Targets

If required electricity savings exceed maximum possible savings, both strategies recommend maximum feasible reductions and report the remaining shortfall.

Previously consumed electricity cannot be reversed.

### 10.6 Optimization Outputs

- Selected optimization strategy.
- Original appliance usage hours.
- Recommended appliance usage hours.
- Daily electricity savings.
- Total remaining billing-cycle savings.
- Revised projected electricity consumption.
- Practical target feasibility.
- Remaining excess electricity units.

**Implementation:**

- `src/plan_preparation.py`
- `src/plan_optimizer.py`

For mathematical details, see [Optimization Methodology](docs/optimization_methodology.md).

## 11. System Architecture

The application follows a modular architecture that separates data science, machine learning, mathematical optimization, API communication and frontend presentation.

```mermaid
flowchart TD
    A[React and Vite Frontend] --> B[FastAPI Backend]
    B --> C[Budget Assessment]
    B --> D[Machine Learning Prediction]
    B --> E[Appliance Manager]
    B --> F[RAG Assistant]
    E --> G[Plan Preparation]
    C --> G
    G --> H[Plan Optimizer]
    H --> I[Balanced Reduction]
    H --> J[Minimum Hours Reduction]
    I --> K[Optimization Report]
    J --> K
    K --> A
    D --> A
    F --> A
    C --> A
```

Machine learning forecasts are separate from appliance usage optimization.

The optimization module uses mathematical calculations and user-provided appliance information.

Theme management operates entirely within the frontend and does not modify backend calculations.

## 12. Backend API

The project uses FastAPI to provide communication between the frontend and backend.

### Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Application health check |
| GET | `/appliances/categories` | Appliance categories |
| GET | `/appliances` | Appliance reference entries |
| POST | `/budget/assess` | Electricity budget assessment |
| POST | `/plan/optimize` | Appliance usage optimization |
| POST | `/predict/billing` | Billing-cycle prediction |
| POST | `/predict/ac` | Next-day AC prediction |
| POST | `/rag/ask` | Knowledge-based assistant |

The assistant also supports progressive responses through its streaming implementation.

Interactive API documentation is available through FastAPI Swagger UI when running the backend locally.

See [API Documentation](docs/api_documentation.md) for detailed request and response formats.

## 13. Frontend Development

The frontend is developed using React and Vite, with JavaScript, CSS, Recharts and Lucide React.

### Dashboard

The Dashboard provides electricity budget assessment, baseline and ML forecasts, remaining electricity units and access to conditional appliance planning.

The interface dynamically reflects neutral, safe and exceeding budget states.

### Appliance Planner

The Appliance Planner allows users to select appliances, configure usage information, choose an optimization strategy and generate electricity-saving recommendations.

Balanced Reduction is selected by default.

Changes to appliance inputs or optimization strategy invalidate previous results where necessary to prevent outdated reports.

### Energy Insights

Energy Insights presents historical electricity consumption findings using interactive charts, research filters and prepared statistical summaries.

Research visualizations remain independent of personal budget status.

### ML Lab

The ML Lab presents model comparisons, independent evaluation results and interactive billing-cycle and AC consumption predictions.

### AI Assistant

The AI Assistant provides knowledge-based electricity guidance with progressive responses and retrieved source references.

### About & Sources

This section provides project information, methodology, dataset references and developer credits.

### Day and Night Mode

The frontend supports two appearance modes:

- Night Mode preserves the original dark interface.
- Day Mode provides a light appearance with necessary contrast adjustments.

Both modes maintain the same layouts, typography, component structure, navigation and application functionality.

The selected theme is stored using localStorage, allowing the preference to persist after refreshing or reopening the website.

Switching themes preserves the current application state and does not change electricity budget calculations, predictions or optimization results.

### Official Branding

The official UnitGuard-PK logo uses transparent backgrounds with suitable foreground contrast for both themes.

The original shield, monogram, proportions and red accent are preserved.

The permanent red brand identity remains independent of the dynamic electricity budget colours.

For additional information, see [Frontend Documentation](docs/frontend_documentation.md).

## 14. RAG-Based AI Assistant

UnitGuard-PK includes a Retrieval-Augmented Generation assistant that answers electricity-related questions using the project's knowledge base.

### Technologies

- Scikit-learn TF-IDF.
- FAISS.
- LangChain.
- GroqCloud.
- GPT-OSS-20B.

### Knowledge Base

The knowledge base contains documents covering:

- Electricity budget assessment.
- Appliance consumption and optimization.
- Machine learning models and their limitations.
- Historical electricity consumption insights.
- Both appliance optimization strategies.

### RAG Workflow

```mermaid
flowchart TD
    A[Knowledge Base Documents] --> B[Document Loading]
    B --> C[Text Chunking]
    C --> D[TF-IDF Vectorization]
    D --> E[FAISS Index]
    F[User Question] --> G[Query Vectorization]
    G --> E
    E --> H[Relevant Document Chunks]
    H --> I[LangChain Prompt]
    F --> I
    I --> J[GPT-OSS-20B via GroqCloud]
    J --> K[Answer and Retrieved Source References]
```

### Lightweight RAG Implementation

The original pretrained sentence embedding model was replaced with TF-IDF to reduce deployment memory requirements.

The updated implementation:

- Removes the need for PyTorch.
- Removes external embedding model downloads.
- Uses lightweight text vectorization.
- Uses FAISS similarity-based retrieval.
- Preserves knowledge-based answer generation.
- Returns retrieved source filenames.
- Supports progressive answer streaming.

The TF-IDF vectorizer uses English stop-word removal and unigram and bigram features.

Document vectors are converted into float32 format and stored in a FAISS inner-product index.

The vectorizer and index are prepared automatically during the first retrieval request and cached for subsequent requests.

The assistant requires internet connectivity and a valid GroqCloud API key for answer generation.

### RAG Implementation Files

- `src/rag_documents.py`
- `src/rag_retrieval.py`
- `src/rag_assistant.py`
- `docs/knowledge_base/`

The RAG assistant operates separately from mathematical budget assessment, machine learning prediction and appliance optimization.

Retrieved source filenames do not guarantee that every generated statement is supported.

User questions and retrieved context are transmitted to the external AI provider.

For further information, see [RAG Documentation](docs/rag_documentation.md).

## 15. Repository Structure

```text
UnitGuard-PK/
|
|-- data/
|   |-- raw/
|   |-- processed/
|   |-- reference/
|       |-- appliance_specifications.csv
|
|-- notebooks/
|   |-- 01_data_exploration.ipynb
|   |-- 02_data_preprocessing.ipynb
|   |-- 03_data_visualization.ipynb
|   |-- 04_model_training.ipynb
|   |-- 05_appliance_data_exploration.ipynb
|   |-- 06_appliance_model_training.ipynb
|
|-- src/
|   |-- preprocessing.py
|   |-- feature_engineering.py
|   |-- train_model.py
|   |-- prediction.py
|   |-- bill_calculator.py
|   |-- budget_assessment.py
|   |-- appliance_manager.py
|   |-- prepare_appliance_reference.py
|   |-- plan_preparation.py
|   |-- plan_optimizer.py
|   |-- appliance_preprocessing.py
|   |-- appliance_prediction.py
|   |-- rag_documents.py
|   |-- rag_retrieval.py
|   |-- rag_assistant.py
|
|-- models/
|   |-- billing_model.joblib
|   |-- ac_consumption_model.joblib
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- App.jsx
|   |   |-- Dashboard.jsx
|   |   |-- PlanMaker.jsx
|   |   |-- PlanReport.jsx
|   |   |-- EnergyInsights.jsx
|   |   |-- MLLab.jsx
|   |   |-- AIAssistant.jsx
|   |   |-- About.jsx
|   |   |-- api.js
|   |   |-- App.css
|   |   |-- index.css
|   |   |-- main.jsx
|   |   |-- data/
|   |-- package.json
|   |-- vite.config.js
|
|-- scripts/
|   |-- export_insights.py
|
|-- docs/
|   |-- knowledge_base/
|   |-- dataset_description.md
|   |-- appliance_reference_sources.md
|   |-- appliance_manager.md
|   |-- system_workflow.md
|   |-- optimization_methodology.md
|   |-- model_evaluation.md
|   |-- api_documentation.md
|   |-- frontend_documentation.md
|   |-- rag_documentation.md
|   |-- website_insights.md
|   |-- deployment_documentation.md
|   |-- platform_enhancement_report.md
|
|-- tests/
|-- assets/
|-- reports/
|-- app.py
|-- production.py
|-- requirements.txt
|-- requirements-production.txt
|-- Dockerfile
|-- Dockerfile.backend
|-- .dockerignore
|-- .gitignore
|-- .env.example
|-- README.md
```

This structure highlights the main implementation files rather than listing every component, asset and test file.

Generated datasets and private environment files are maintained locally.

## 16. Installation and Local Setup

### Prerequisites

- Python 3.12.
- Git.
- Node.js and npm.
- GroqCloud API key for the AI Assistant.

### Step 1: Clone the Repository

```cmd
git clone https://github.com/farhan162007/UnitGuard-PK.git
cd UnitGuard-PK
```

### Step 2: Create a Virtual Environment

```cmd
py -3.12 -m venv .venv
```

### Step 3: Activate the Virtual Environment

Windows CMD:

```cmd
.venv\Scripts\activate.bat
```

### Step 4: Install Python Dependencies

```cmd
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python -m pip check
```

### Step 5: Configure the AI Assistant

Create a GroqCloud API key:

https://console.groq.com/keys

Copy the example environment file:

```cmd
copy .env.example .env
```

Open the environment file:

```cmd
notepad .env
```

Set the following variable:

```env
GROQ_API_KEY=your_api_key_here
```

Never commit the actual API key to GitHub.

The core budget assessment, machine learning and optimization features do not require a GroqCloud API key.

### Step 6: Start the Backend

From the repository root:

```cmd
python -m uvicorn app:app --reload
```

Backend URL:

http://127.0.0.1:8000

Interactive API documentation:

http://127.0.0.1:8000/docs

### Step 7: Start the Frontend

Open a separate terminal in the repository root:

```cmd
cd frontend
npm ci
npm run dev
```

Open the frontend URL displayed by Vite, normally:

http://localhost:5173/

The Vite development proxy forwards frontend API requests to the FastAPI backend.

### Step 8: Launch Jupyter Notebook

From the repository root with the virtual environment activated:

```cmd
python -m notebook
```

The original LUMS dataset is required to reproduce the complete preprocessing and model training workflow.

The included trained model files allow prediction features to run without retraining.

### Optional Research Summary Export

When the required processed datasets are available locally, additional research summaries can be generated using:

```cmd
python scripts/export_insights.py
```

See the [Platform Enhancement Report](docs/platform_enhancement_report.md) for detailed export requirements and limitations.

## 17. Automated Testing

UnitGuard-PK uses automated testing to verify numerical calculations, application functionality, input validation and module integration.

The automated test suite covers:

- Electricity consumption calculations.
- Appliance management.
- Budget assessment.
- Billing-cycle special cases.
- Plan preparation.
- Essential appliance protection.
- Minimum usage constraints.
- Both optimization strategies.
- Practical feasibility analysis.
- Invalid optimization strategies.
- API backward compatibility.
- Billing and AC predictions.
- FastAPI integration.
- Missing-model fallback.
- RAG API validation and error handling.
- Streaming and appliance planning regressions.
- Research summary export validation.

### Backend Tests

From the repository root:

```cmd
python -m pytest tests -q
```

### Dual-Strategy Tests

```cmd
python -m pytest tests/test_dual_optimization.py -v
```

Automated RAG API tests use mocked assistant responses and do not consume GroqCloud API allowance.

### Frontend Verification

From the frontend directory:

```cmd
npm ci
npm run lint
node --test
npm run build
```

The production build is generated inside:

`frontend/dist/`

### Theme Verification

Both Day and Night modes should be checked for:

- Correct background and text contrast.
- Neutral, green and red budget states.
- Transparent logo visibility.
- Theme preference persistence.
- Application state preservation.
- Chart and form readability.
- Responsive layout consistency.
- Existing functionality.

Current test totals should be obtained by running the test suite rather than relying on historical test counts.

## 18. Deployment

UnitGuard-PK uses Docker for containerization and Render for online deployment.

The production application combines the React frontend and FastAPI backend into a single deployable service.

### Deployment Components

- Docker multi-stage build.
- React production build.
- FastAPI production application.
- Trained machine learning models.
- Appliance reference dataset.
- RAG knowledge base.
- Lightweight production dependencies.

The production application serves frontend files and routes API requests through the `/api` prefix.

The GroqCloud API key is configured through the hosting platform's environment variables.

### Live Website

The application is hosted on Render.

Initial requests may take longer if the hosting service has entered an inactive state.

The latest production version should be verified against the deployed commit and corresponding release tag.

Detailed deployment information is available in [Deployment Documentation](docs/deployment_documentation.md).

## 19. Documentation

| Document | Purpose |
|---|---|
| [Dataset Description](docs/dataset_description.md) | Dataset audit and preprocessing |
| [Appliance Reference Sources](docs/appliance_reference_sources.md) | Appliance reference data |
| [Appliance Manager](docs/appliance_manager.md) | Appliance selection and estimation |
| [System Workflow](docs/system_workflow.md) | Application architecture |
| [Optimization Methodology](docs/optimization_methodology.md) | Mathematical optimization |
| [Model Evaluation](docs/model_evaluation.md) | Machine learning experiments |
| [API Documentation](docs/api_documentation.md) | Backend endpoints |
| [Frontend Documentation](docs/frontend_documentation.md) | Website structure and functionality |
| [RAG Documentation](docs/rag_documentation.md) | Knowledge retrieval and generation |
| [Website Insights](docs/website_insights.md) | EDA and model summaries |
| [Deployment Documentation](docs/deployment_documentation.md) | Production configuration |
| [Platform Enhancement Report](docs/platform_enhancement_report.md) | Platform improvements and verification |

## 20. Development Workflow

The project was developed collaboratively using Git and GitHub.

### Primary Development Branches

| Branch | Purpose |
|---|---|
| main | Stable and reviewed project version |
| feature/data-ml | Data science and machine learning development |
| feature/app-optimization | Application and optimization development |

Temporary enhancement branches are used for isolated improvements, testing and review before integration into the stable branch.

Completed enhancement branches may be removed after successful integration and production verification.

Release tags preserve important project milestones.

Both teammates contributed to testing, documentation, integration and deployment.

## 21. Team Members

### Farhan Ashraf

**Teammate A — Data Science and Machine Learning**

Responsibilities:

- Dataset acquisition and exploration.
- Data cleaning and preprocessing.
- Weather and household data integration.
- Exploratory data analysis.
- Data visualization.
- Feature engineering.
- Billing-cycle machine learning model development.
- AC machine learning model development.
- Model evaluation and prediction modules.
- RAG knowledge base and retrieval development.
- Independent mathematical verification.
- Optimization methodology documentation.
- Technical documentation.
- Platform testing and verification.

### Muhammad Ebad Tariq

**Teammate B — Application and Optimization**

Responsibilities:

- Appliance reference dataset preparation.
- Electricity budget assessment.
- Appliance management.
- Plan preparation.
- Mathematical usage optimization.
- Dual-strategy optimization implementation.
- FastAPI backend development.
- React frontend development.
- Interactive dashboard and reports.
- Automated application and API testing.
- Application integration and deployment.
- Platform enhancement integration and documentation.

Both teammates collaborated on project planning, verification, documentation and final integration.

## 22. Project Status

### Data Science

- [x] Dataset acquisition and auditing
- [x] Duplicate detection
- [x] Data cleaning and preprocessing
- [x] Weather and household data integration
- [x] Exploratory data analysis
- [x] Feature engineering
- [x] Billing-cycle model development
- [x] AC model development
- [x] Independent model evaluation
- [x] Trained model integration

### Application Development

- [x] Electricity budget assessment
- [x] Appliance reference dataset
- [x] Appliance management
- [x] Conditional plan preparation
- [x] Essential appliance protection
- [x] Minimum usage constraints
- [x] Minimum Hours Reduction
- [x] Balanced Reduction
- [x] Practical feasibility assessment
- [x] Electricity savings reports
- [x] FastAPI integration
- [x] React and Vite frontend
- [x] Interactive Energy Insights
- [x] Machine Learning Lab

### Platform Enhancements

- [x] Improved responsive interface
- [x] Dynamic appliance management
- [x] Appliance-specific icons
- [x] Extended research visualizations
- [x] Dynamic budget status colours
- [x] Official brand identity
- [x] Day and Night mode implementation
- [x] Persistent theme preference
- [x] Transparent logo variants

### RAG Assistant

- [x] Knowledge base preparation
- [x] Document loading and chunking
- [x] TF-IDF vectorization
- [x] FAISS similarity retrieval
- [x] LangChain answer generation
- [x] Retrieved source references
- [x] RAG API integration
- [x] Lightweight production implementation
- [x] Progressive response streaming
- [x] Cancellation and retry functionality

### Academic and Release Status

- [x] Original semester project implementation
- [x] Original production deployment
- [x] Academic project submission

The original academic project has been completed. Subsequent platform enhancements extend the existing application without replacing its original data science methodology or technology stack.

Verification of the latest enhancement release is performed before production deployment and release tagging.

## 23. Project Limitations

- Appliance consumption estimates assume constant power ratings.
- Actual electricity consumption may vary with appliance efficiency and operating conditions.
- Machine learning models do not consistently outperform their baselines across all evaluation metrics.
- Historical dataset findings represent the analyzed households rather than all Pakistani households.
- Correlation does not establish causation.
- The AC prediction model requires historical consumption measurements.
- Balanced Reduction does not directly measure household comfort.
- Minimum usage requirements depend on user-provided preferences.
- Unaccounted electricity consumption is protected as a conservative assumption.
- Electricity savings are estimates rather than guaranteed outcomes.
- RAG-generated answers may contain inaccuracies.
- TF-IDF retrieval may be less effective at understanding synonyms and semantic relationships.
- External AI service availability and usage limits may affect the assistant.
- Hosting service limitations may affect response times.
- The application does not replace official electricity billing information.
- The application does not directly collect real-time smart meter readings.

## 24. Future Improvements

Possible future extensions include:

- Integration with smart electricity meters.
- Real-time household consumption monitoring.
- Electricity tariff and estimated bill calculations.
- Personalized appliance usage preferences.
- Additional appliance-level prediction models.
- Larger and more diverse household datasets.
- Improved semantic document retrieval.
- User accounts and historical consumption tracking.

These extensions are not part of the current implementation.

## 25. Conclusion

UnitGuard-PK demonstrates how data science, machine learning, mathematical optimization and artificial intelligence can be combined to support household electricity management.

The project provides historical consumption insights, additional machine learning forecasts, personalized appliance usage recommendations and knowledge-based assistance through a unified website.

The two optimization strategies allow users to choose between proportional appliance reductions and minimizing total usage reduction hours while protecting essential appliances and minimum usage requirements.

The responsive interface, dynamic budget colours and Day/Night appearance modes provide a consistent and accessible user experience while preserving the original React and Vite architecture.

The system is intended as an academic decision-support tool that helps users make more informed electricity consumption decisions.

---

**UnitGuard-PK — Intelligent Electricity Consumption and Budget Optimization System**

**Introduction to Data Science Semester Project**

Developed by Farhan Ashraf and Muhammad Ebad Tariq.
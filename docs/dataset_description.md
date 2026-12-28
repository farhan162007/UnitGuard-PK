\# Dataset Description



\## 1. Dataset Source



UnitGuard PK uses the Residential Energy and Weather Data – Pakistan (REWD-P) dataset provided by the LUMS Energy Institute.



Source: https://lei.lums.edu.pk/datasets/residential-energy-and-weather-data-pakistan.html



The dataset contains household electricity measurements, weather information and household metadata from different cities in Pakistan.



\## 2. Dataset Structure



| Dataset component | Count |

|---|---:|

| Raw energy CSV files | 69 |

| Duplicate energy files | 10 |

| Unique household energy files | 59 |

| Weather CSV files | 6 |

| Household metadata workbooks | 1 |



Ten duplicate files were identified in the Peshawar dataset through byte-level file comparison.



These duplicate files are excluded programmatically without modifying the original dataset.



\## 3. Household Coverage



The dataset covers Lahore, Karachi, Islamabad, Multan, Peshawar and Skardu.



All 59 unique household files contain exactly one household usage column.



Three naming variations were identified:



\- `Usage (kW)`

\- `Usage..kW.`

\- `Usage\_kW`



These columns will be standardized to `usage\_kw` during preprocessing.



\## 4. Appliance-Level Data



The initial audit identified 99 standalone AC channels across 43 households.



| City | Standalone AC channels |

|---|---:|

| Lahore | 27 |

| Karachi | 23 |

| Peshawar | 21 |

| Multan | 19 |

| Islamabad | 9 |

| Skardu | 0 |

| Total | 99 |



Nine combined AC channels were identified. These channels will be excluded from standalone AC model training because they measure multiple appliances together.



The final number of usable channels will depend on data quality checks.



\## 5. Timestamp Inspection



The first 1,000 records of each household file were inspected.



All 59 household files had a dominant sampling interval of one minute. No invalid timestamps were detected in the inspected samples.



Complete timestamp sequences, missing intervals and duplicate timestamps will be checked during preprocessing.



\## 6. Household Metadata and Weather Data



Household metadata contains household characteristics and appliance counts.



The Air Conditioners column provides the number of installed ACs. One missing value was identified in this column during the initial inspection.



Individual AC tonnage, technology and rated wattage cannot be determined from the inspected AC metadata.



Weather data contains temperature, humidity, precipitation, wind speed, pressure and solar radiation measurements.



Weather units, coverage and timestamp alignment will be verified during preprocessing.



\## 7. Planned Preprocessing



\- Standardize column names and timestamps.

\- Identify missing and invalid measurements.

\- Detect duplicate timestamps and incomplete recording intervals.

\- Convert power measurements into energy consumption after verifying measurement definitions.

\- Aggregate minute-level measurements into daily consumption.

\- Prepare relevant weather and household features.

\- Prepare separate datasets for household and AC model training.



\## 8. Role in UnitGuard PK



The LUMS dataset will support exploratory data analysis and Scikit-learn model training for household electricity consumption and experimental AC consumption prediction.



Model performance will be evaluated before integration into the application.



\## 9. Data Availability and Limitations



The raw LUMS dataset is maintained locally and excluded from the GitHub repository.



Redistribution permission remains unconfirmed.



The initial audit supports further preprocessing and investigation but does not establish complete data quality or final model accuracy.

## Data Preprocessing and Integration

The household electricity dataset was processed using reusable Python functions developed with Pandas and NumPy. All 59 unique household files were processed successfully.

### Household Energy Preprocessing

- Standardized different electricity usage column names.
- Converted timestamps into datetime format.
- Checked missing values, duplicate timestamps and invalid readings.
- Aggregated minute-level power readings into estimated daily energy consumption.
- Identified incomplete days and completely zero consumption days.
- Preserved data quality information for each household.

Daily energy consumption was estimated by dividing each minute-level power reading in kW by 60 and summing the resulting values. This assumes each reading represents the corresponding one-minute interval.

### Preprocessing Results

| Indicator | Result |
|---|---:|
| Successfully processed households | 59 |
| Failed household files | 0 |
| Total household-day records | 21,500 |
| Complete days | 18,912 |
| Incomplete days | 2,588 |
| Completely zero days | 334 |
| Days without valid power readings | 640 |
| Days with negative readings | 0 |
| Duplicate household-date records | 0 |
| Candidate ML records | 18,578 |
| Eligible ML households | 57 |

### Weather Preprocessing

Hourly weather observations from six cities were aggregated into daily weather records. Average, minimum and maximum temperature and average humidity were calculated.

The processed weather dataset contains 3,114 complete city-day records, with 519 records per city. No missing weather values or duplicate city-date records were found in the selected daily weather features.

### Household Metadata Preprocessing

Selected household characteristics were standardized, and household identifiers were converted into a consistent format.

One household contains missing values across seven selected numerical features. These values were preserved for appropriate handling during model training.

### Dataset Integration

The electricity and weather datasets were merged using city and date. Household metadata was then merged using household identifier and city.

Both merges achieved complete matching without losing any electricity records.

The integrated master dataset contains 21,500 rows and 32 columns.

### Machine Learning Eligibility

The primary candidate dataset includes complete days with 1,440 valid minute-level power readings, nonzero daily consumption and no negative power readings.

Two households, lahore_House7 and skardu_House59, had no eligible complete days. Both were retained in the master dataset but excluded from the primary candidate dataset.

The final candidate dataset contains 18,578 daily records from 57 households across six cities.

Completely zero days were provisionally excluded because their underlying cause could not be confirmed.

Historical features and billing-cycle windows will be constructed with attention to missing dates and prediction-time feature availability to prevent data leakage.

### Processed Dataset Storage

The processed datasets are stored locally in the `data/processed/` directory:

- `household_daily_energy.csv`
- `household_quality_report.csv`
- `daily_weather.csv`
- `household_metadata.csv`
- `master_dataset.csv`
- `ml_candidate_dataset.csv`

Raw and processed LUMS datasets are excluded from the public repository because redistribution permission has not been independently confirmed.

The preprocessing notebook and source code provide the workflow required to regenerate the processed datasets locally.

## Exploratory Data Analysis

Exploratory data analysis was performed on 18,578 valid household-day records from 57 households across six cities.

Ten visualizations were created to analyze:

- Daily electricity consumption distribution and extreme values.
- Household-wise and city-wise consumption.
- Monthly and seasonal consumption patterns.
- Temperature and humidity relationships with consumption.
- AC ownership and electricity consumption.
- Correlation between numerical features.

### Major Findings

- Average daily electricity consumption: 17.94 kWh.
- Median daily electricity consumption: 12.30 kWh.
- Highest average city consumption: Lahore (25.70 kWh).
- Lowest average city consumption: Skardu (6.14 kWh).
- Highest average monthly consumption: June (30.02 kWh).
- Lowest average monthly consumption: February (10.42 kWh).
- Average summer consumption: 27.39 kWh.
- Average winter consumption: 11.23 kWh.
- Temperature and AC count have correlations of 0.475 and 0.428 with daily electricity consumption, respectively.

These findings represent the sampled households and should not be generalized to the entire Pakistani population.

## Billing Cycle Feature Engineering

Historical daily electricity consumption was transformed into supervised learning examples for billing-cycle prediction.

Continuous valid periods were identified before constructing 28-day, 30-day and 31-day billing cycles. Each cycle was divided into multiple prediction checkpoints.

### Engineered Dataset

| Property | Value |
|---|---|
| Generated examples | 45,950 |
| Constructed billing cycles | 1,606 |
| Unique households | 54 |
| Total columns | 9 |
| Input features | 5 |
| Target variables | 1 |
| Identification columns | 3 |
| Duplicate records | 0 |

### Input Features

- consumed_units
- days_passed
- billing_days
- remaining_days
- average_daily_units

### Target Variable

- remaining_units_actual

### Identification Columns

- household
- cycle_start
- cycle_end

Identification columns are retained for dataset splitting and evaluation rather than direct model training.

### Feature Engineering Improvement

The initial fixed-window approach generated 41,550 examples from 53 households. After identifying continuous valid periods before constructing billing cycles, the dataset increased to 45,950 examples from 54 households without relaxing the original quality requirements.

### Preliminary Baseline Evaluation

| Metric | Result |
|---|---:|
| MAE | 60.62 kWh |
| RMSE | 119.38 kWh |
| R² | 0.8366 |

These metrics were calculated across the complete generated dataset using the daily-average mathematical baseline. They are preliminary reference values, not held-out machine learning results.

Chronological and unseen-household evaluations will be used to prevent data leakage from overlapping billing periods.

The generated dataset is stored locally at `data/processed/billing_cycle_features.csv` and excluded from GitHub.


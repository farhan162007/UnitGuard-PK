# Appliance Reference Sources

## Purpose

UnitGuard PK uses appliance reference specifications to estimate household electricity consumption and generate personalized electricity-saving plans.

## Source 1: NEECA

**Organization:** National Energy Efficiency and Conservation Authority, Pakistan

**URL:**
https://neeca.gov.pk/Detail/NmYyYTUyMGItOWZhNS00ODRhLTg2MzItMjQ1YTk5NWM5ZWNl

### Purpose

- Appliance energy consumption estimation.
- Energy efficiency comparison.
- Cross-verification of appliance specifications.

### Verification Status

The official NEECA website was accessible, but the interactive appliance calculator did not load.

The LESCO Bill Estimator was also inspected. It estimates electricity bills based on consumed units, connection type, load and other charges. However, it does not provide appliance-level power ratings.

Therefore, NEECA could not be used to verify appliance specifications during data collection.

NEECA remains a potential supplementary reference source but is not used in the current appliance reference dataset.

## Source 2: K-Electric

**Organization:** K-Electric

**URL:**
https://ke.com.pk/energy-conservation/energy-consumption-calculator/

### Purpose

- Reference appliance power ratings.
- Conventional and inverter AC specifications.
- Household appliance consumption estimation.

### Verification Status

A total of 130 appliance entries were collected from the official K-Electric Energy Consumption Calculator and manually cross-checked by the team.

The original dataset contains appliance categories, appliance names and reference power ratings.

Some appliance names appear multiple times with different wattages. These entries were rechecked against the original source and retained.

K-Electric is the primary reference source for appliance specifications in UnitGuard PK.

## Reference Selection Policy

1. Prefer user-provided appliance wattage.
2. Otherwise, use matching verified specifications.
3. Use clearly labelled reference defaults when exact specifications are unavailable.
4. Record the source of each reference value.
5. Document differences between sources instead of averaging conflicting values without justification.
6. Do not fabricate missing specifications.

## Consumption Calculation

Daily consumption (kWh) = (Power in watts × Usage hours × Quantity) / 1000

This calculation assumes constant power consumption during the specified usage period.

For example, an appliance rated at 1,000 watts operating for three hours per day consumes an estimated 3 kWh of electricity per day.

## Limitations

Reference power ratings are estimates and may differ from actual appliance consumption.

Actual consumption depends on appliance efficiency, operating conditions, age and usage patterns.

Appliances such as inverter air conditioners and refrigerators may consume varying amounts of power during operation.

Reference specifications are separate from the measured LUMS dataset used for machine learning.

Cross-verification of appliance power ratings through NEECA could not be completed because its interactive calculator did not load.

## Reuse and Attribution

Official source links are retained in the project documentation and processed reference dataset.

All reference values are attributed to their original source.

Explicit permission for bulk redistribution has not been independently confirmed.

## Verification Details

**Access date:** 27 December 2026

### NEECA Findings

The official website loaded, but the interactive appliance calculator was unavailable.

### LESCO Findings

The Bill Estimator was accessible but does not provide appliance-level power ratings.

### K-Electric Findings

Published calculator information supports household appliance power ratings and different AC specifications.

The team manually cross-checked the collected entries against the available K-Electric calculator information.

### Differences Between Sources

NEECA appliance specifications could not be retrieved, so a direct numerical comparison with K-Electric was not possible.

The LESCO Bill Estimator focuses on electricity bill calculation, while the K-Electric Energy Consumption Calculator supports appliance-level consumption estimation.

K-Electric serves as the primary appliance reference source. NEECA remains a potential supplementary source.

## Reference Dataset Preparation

The original appliance data was transformed using Python and Pandas.

The preparation script is located at:

`src/prepare_appliance_reference.py`

The final reference dataset is located at:

`data/reference/appliance_specifications.csv`

The preparation process includes:

- Standardizing column names.
- Generating unique appliance identifiers.
- Extracting available appliance specifications.
- Identifying appliance technology.
- Adding source attribution and access dates.
- Validating data completeness and power ratings.

The final reference dataset contains 130 entries and nine columns.

Original appliance names and power ratings were preserved.

Repeated appliance names with different verified power ratings were retained.

Automatically extracted specifications and technology labels were reviewed by the team.

The reference dataset supports appliance selection and mathematical electricity consumption estimation. It is not used as measured machine learning training data.

## Reference Dataset Finalization

The reference dataset contains 130 appliance entries across 16 categories and nine columns.

All appliance identifiers are unique. No missing values or non-positive power ratings were found.

The original power ratings were preserved during data transformation.

Validation is performed before saving the final reference dataset.

Appliance specifications and technology labels were reviewed against available source information.

Repeated appliance names with different power ratings are retained. The application uses appliance IDs and descriptive display labels to distinguish these entries.

The reference power ratings support mathematical consumption estimation. Actual appliance consumption may vary according to operating conditions.

## Final Reference Dataset Audit

The appliance reference dataset was prepared using the K-Electric Energy Consumption Calculator.

**Source:**
https://ke.com.pk/energy-conservation/energy-consumption-calculator/

The original dataset contains 130 appliance entries and three columns. The transformed dataset contains 130 entries across 16 appliance categories and nine columns.

### Validation Results

| Validation | Result |
|---|---|
| Unique appliance IDs | 130 |
| Missing values | 0 |
| Non-positive wattages | 0 |
| Repeated display names | 0 |
| Original wattage preservation | Passed |
| Pre-save validation | Passed |
| Post-save validation | Passed |

All six AC entries have tonnage specifications. Technology labels are assigned where supported by source information.

Repeated appliance names with different wattages are retained and distinguished through unique appliance IDs and display names.

Some specifications and technology labels remain Not Specified because the information was unavailable or was not extracted.

## Application Usage

The reference dataset supports appliance selection and electricity consumption estimation using appliance wattage, operating hours and quantity.

Users can select appliances from available categories and specifications. They can also provide custom wattage when the actual power rating of an appliance is known.

The application gives priority to user-provided wattage over reference wattage.

The estimated appliance consumption is used by the plan preparation and SciPy optimization modules to generate personalized electricity-saving recommendations.

Essential appliances and minimum usage requirements are protected during optimization.

Reference wattages are estimates and may differ from actual operating consumption.

## Relationship with Machine Learning

The K-Electric appliance reference dataset and the LUMS residential energy dataset serve different purposes.

| Dataset | Purpose |
|---|---|
| K-Electric appliance reference dataset | Appliance selection, wattage-based consumption estimation and usage optimization |
| LUMS residential energy dataset | Exploratory data analysis, billing-cycle prediction and historical AC consumption prediction |

The K-Electric reference dataset is not treated as measured electricity consumption data for machine learning training.

The trained AC prediction model requires historical consumption information and cannot directly predict consumption using only appliance tonnage and operating hours.

Therefore, the appliance optimizer continues to use reference or user-provided wattages rather than the historical AC prediction model.

## Implementation Files

| File | Responsibility |
|---|---|
| `data/reference/appliance_specifications.csv` | Processed appliance reference dataset |
| `src/prepare_appliance_reference.py` | Reference dataset preparation and validation |
| `src/appliance_manager.py` | Appliance selection and consumption estimation |
| `src/plan_preparation.py` | Appliance usage and savings calculations |
| `src/plan_optimizer.py` | Constrained appliance usage optimization |
| `tests/test_appliance_manager.py` | Appliance management and estimation testing |

## Data Availability

The original reference data is maintained locally and excluded from the repository.

The processed appliance reference dataset is available at `data/reference/appliance_specifications.csv` for academic project reproducibility.

Reference values are attributed to K-Electric. Redistribution permission has not been independently confirmed.

The preparation script allows the transformed dataset to be reproduced from the original input file.
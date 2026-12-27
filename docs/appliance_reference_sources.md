
# Appliance Reference Sources

## Purpose

UnitGuard PK uses appliance reference specifications
to estimate household electricity consumption and
generate personalized electricity-saving plans.

## Source 1: NEECA

Organization: National Energy Efficiency and
Conservation Authority, Pakistan

URL:
https://neeca.gov.pk/Detail/NmYyYTUyMGItOWZhNS00ODRhLTg2MzItMjQ1YTk5NWM5ZWNl

Purpose:
- Appliance energy consumption estimation
- Energy efficiency comparison
- Cross-verification of appliance specifications

Verification status:

The official NEECA website was accessible, but the
interactive appliance calculator did not load.

The LESCO Bill Estimator was also inspected.
It estimates electricity bills based on consumed
units, connection type, load and other charges.
However, it does not provide appliance-level
power ratings.

Therefore, NEECA could not be used to verify
appliance specifications at this stage.

## Source 2: K-Electric

Organization: K-Electric

URL:
https://ke.com.pk/energy-conservation/energy-consumption-calculator/

Purpose:
- Reference appliance power ratings
- Conventional and inverter AC specifications
- Household appliance consumption estimation

Verification status:

A total of 130 appliance entries were collected
from the official K-Electric Energy Consumption
Calculator and manually cross-checked by the team.

The original dataset contains appliance categories,
appliance names and reference power ratings.

Some appliance names appear multiple times with
different wattages. These entries were rechecked
against the original source and retained.

K-Electric is the primary reference source for
appliance specifications in UnitGuard PK.


## Reference Selection Policy

1. Prefer user-provided appliance wattage.
2. Otherwise, use matching verified specifications.
3. Use clearly labelled reference defaults when
   exact specifications are unavailable.
4. Record the source of each reference value.
5. Document differences between sources instead
   of averaging conflicting values without justification.
6. Do not fabricate missing specifications.

## Consumption Calculation

Daily consumption (kWh) =
(Power in watts * Usage hours * Quantity) / 1000

This calculation assumes constant power consumption
during the specified usage period.

## Limitations

Reference power ratings are estimates and may differ
from actual appliance consumption.

Actual consumption depends on appliance efficiency,
operating conditions, age and usage patterns.

Appliances such as inverter air conditioners and
refrigerators may consume varying amounts of power
during operation.

Reference specifications are separate from the
measured LUMS dataset used for machine learning.

Cross-verification of appliance power ratings
through NEECA could not be completed because
its interactive calculator did not load.

## Reuse and Attribution

Official source links will be retained.

Explicit permission for bulk redistribution has not
yet been established.

All reference values will be attributed to their
original sources.

## Verification Details

Access date: 27 December 2026

NEECA findings:
The official website loaded, but the interactive
appliance calculator was unavailable.

LESCO findings:
The Bill Estimator was accessible but does not
provide appliance-level power ratings.

K-Electric findings:
Published calculator information supports household
appliance power ratings and different AC
specifications. Independent manual verification
by the team is pending.

Differences between sources:
NEECA appliance specifications could not be
retrieved, so a direct numerical comparison
with K-Electric was not possible.

The LESCO Bill Estimator focuses on electricity
bill calculation, while the K-Electric Energy
Consumption Calculator supports appliance-level
consumption estimation.

K-Electric will serve as the primary appliance
reference source. NEECA will remain a potential
supplementary source.



## Reference Dataset Preparation

The original appliance data was transformed using
Python and Pandas.

The preparation script is located at:

src/prepare_appliance_reference.py

The final reference dataset is located at:

data/reference/appliance_specifications.csv

The preparation process includes:

- Standardizing column names
- Generating unique appliance identifiers
- Extracting available appliance specifications
- Identifying appliance technology
- Adding source attribution and access dates
- Validating data completeness and power ratings

The final reference dataset contains 130 entries
and nine columns.

Original appliance names and power ratings were
preserved.

Repeated appliance names with different verified
power ratings were retained.

Automatically extracted specifications and technology
labels were reviewed by the team.

The reference dataset supports appliance selection
and mathematical electricity consumption estimation.
It is not used as measured ML training data.


## Reference Dataset Finalization

The reference dataset contains 130 appliance entries
and nine columns.

All appliance identifiers are unique. No missing
values or non-positive power ratings were found.

The original power ratings were preserved during
data transformation.

Validation is performed before saving the final
reference dataset.

Appliance specifications and technology labels were
reviewed against available source information.

Repeated appliance names with different power
ratings are retained. The application will use
appliance IDs and descriptive display labels to
distinguish these entries.

The reference power ratings will support mathematical
consumption estimation. Actual appliance consumption
may vary according to operating conditions.


## Final Reference Dataset Audit

The appliance reference dataset was prepared using the K-Electric Energy Consumption Calculator.

Source: https://ke.com.pk/energy-conservation/energy-consumption-calculator/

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

### Application Usage

The reference dataset will support appliance selection and electricity consumption estimation using appliance wattage, operating hours and quantity.

Reference wattages are estimates and may differ from actual operating consumption.

This dataset will not be treated as measured electricity consumption data for machine learning training.
### Data Availability

The original reference data is maintained locally and excluded from the repository.

The processed appliance reference dataset is available at
`data/reference/appliance_specifications.csv` for academic project reproducibility.

Reference values are attributed to K-Electric. Redistribution permission
has not been independently confirmed.

The preparation script allows the transformed dataset to be reproduced
from the original input file.
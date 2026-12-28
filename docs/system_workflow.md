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

The current budget assessment uses a daily-average mathematical baseline rather than a trained machine learning model.

Appliance consumption is estimated using reference or user-provided power ratings, operating hours and quantities. Actual consumption may differ from these estimates.

Unaccounted consumption is protected as a conservative planning assumption.

Theoretical feasibility does not guarantee practical feasibility. The SciPy optimization module will introduce practical usage constraints and calculate recommended appliance usage reductions.

Machine learning predictions will be integrated in later development stages.

### Implementation Files

| File | Responsibility |
|---|---|
| `src/budget_assessment.py` | Budget calculations, signals and input validation |
| `src/appliance_manager.py` | Appliance selection and consumption estimation |
| `src/plan_preparation.py` | Integration and theoretical feasibility assessment |
| `tests/test_budget_assessment.py` | Automated budget assessment tests |
| `tests/test_plan_preparation.py` | Automated integration tests |
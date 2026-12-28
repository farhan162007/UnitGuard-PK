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


## Appliance Plan Optimization

When the budget assessment generates a red signal during
an active billing cycle, the user can select appliances
and provide their usage information.

The plan preparation module calculates the required daily
savings, protected consumption and available electricity
budget.

The optimization module then uses SciPy's linprog function
to determine the recommended reduction in appliance usage.

### Optimization Constraints

- Reduction hours cannot be negative.
- Essential appliances cannot be reduced.
- Recommended usage cannot fall below the user's specified
  minimum usage hours.
- Unaccounted household consumption remains protected.

### Optimization Objective

The objective is to minimize total appliance usage reduction
hours while achieving the required daily electricity savings,
where possible.

### Infeasible Targets

If the required savings exceed the maximum permitted savings,
the optimizer generates the best feasible plan and reports
the remaining shortfall.

If the electricity target has already been exceeded, the
system cannot reverse previous consumption but can recommend
reductions in future usage.

### Final Results

The optimization module calculates revised daily consumption,
projected final billing-cycle consumption, estimated savings
and target feasibility.

### Current Limitations

- Appliance consumption is estimated using power ratings
  and usage hours.
- Actual appliance consumption may vary.
- Minimum usage hours depend on user preferences.
- The optimizer minimizes reduction hours rather than
  directly measuring household comfort.
- The current optimizer uses mathematical consumption
  estimates. ML integration is planned for later development.
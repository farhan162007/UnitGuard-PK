
# Appliance Manager

## Overview

The appliance manager handles appliance selection,
electricity consumption estimation, input validation,
and essential appliance classification in UnitGuard PK.

It uses the processed appliance reference dataset
containing 130 appliance options across 16 categories.

## Files

- `src/appliance_manager.py`
- `data/reference/appliance_specifications.csv`
- `tests/test_appliance_manager.py`

## Main Functions

| Function | Purpose |
|---|---|
| load_appliances() | Loads the appliance reference dataset |
| get_categories() | Returns available appliance categories |
| get_appliances_by_category() | Filters appliances by category |
| get_display_names() | Generates appliance names with wattages |
| get_appliance_by_id() | Retrieves an appliance using its ID |
| validate_power() | Validates appliance wattage |
| validate_hours() | Validates daily usage hours |
| validate_quantity() | Validates appliance quantity |
| validate_essential() | Validates essential appliance status |
| get_power_watts() | Selects reference or custom wattage |
| calculate_daily_units() | Calculates daily electricity units |
| estimate_appliance_usage() | Estimates individual appliance usage |
| estimate_multiple_appliances() | Estimates combined appliance consumption |

## Consumption Formula

Daily electricity consumption is estimated using:

Daily Units = (Power in Watts × Hours × Quantity) / 1000

For example, a 1200 W appliance operating for five
hours consumes an estimated 6 kWh.

## Wattage Selection

The appliance manager uses the following priority:

1. User-provided custom wattage.
2. Selected appliance reference wattage.

Custom wattage allows users to enter the power rating
of their actual appliance.

## Input Validation

- Power must be positive and finite.
- Daily usage hours must be between 0 and 24.
- Quantity must be a positive whole number.
- Appliance IDs must exist in the reference dataset.
- Essential status must be True or False.

Invalid values are rejected through validation errors.

## Essential Appliance Classification

Users can mark appliances as essential.

The appliance manager separates consumption into:

- Essential daily consumption.
- Flexible daily consumption.
- Total daily consumption.

The future plan optimizer will use this classification
to protect essential appliance usage while reducing
eligible flexible consumption.

## Example Usage

```python
from src.appliance_manager import (
    load_appliances,
    get_appliances_by_category,
    estimate_appliance_usage
)

appliances = load_appliances()

acs = get_appliances_by_category(appliances, "AC")

ac_id = acs.iloc[0]["appliance_id"]

result = estimate_appliance_usage(
    appliances,
    appliance_id=ac_id,
    hours=5,
    quantity=1,
    custom_watts=1200,
    essential=False
)

print(result)
```

Expected estimated daily consumption: 6 kWh.

## Testing

The appliance manager has 26 test functions covering
58 individual test cases.

Tests cover dataset loading, appliance selection,
input validation, wattage selection, consumption
calculations and essential appliance classification.

Run tests from the project root:

```bash
python -m pytest tests/test_appliance_manager.py -v
```

Verification result: 58 passed.

## Limitations

- Reference wattages are estimates.
- Actual consumption depends on appliance conditions,
  efficiency and operating behaviour.
- Rated power may differ from average operating power.
- Essential appliance classification is implemented,
  but optimization constraints will be enforced later.
- Machine learning predictions are not yet integrated.
- The appliance reference values are attributed to
  K-Electric. Redistribution permission has not been
  independently confirmed.

## Future Integration

The appliance manager will support:

- FastAPI backend.
- React appliance selection interface.
- SciPy consumption optimization.
- Validated appliance-level ML predictions.
- Final electricity usage reports.

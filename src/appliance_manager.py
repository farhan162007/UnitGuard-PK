
import pandas as pd
import math
from pathlib import Path


# Dataset path
project_root = Path(__file__).resolve().parent.parent

reference_file = (
    project_root / "data" / "reference"
    / "appliance_specifications.csv"
)


# 1. Load appliance dataset
def load_appliances():

    return pd.read_csv(reference_file)


# 2. Get available categories
def get_categories(df):

    return sorted(df["category"].unique())


# 3. Filter appliances by category
def get_appliances_by_category(df, category):

    result = df[df["category"] == category]

    return result.copy()


# 4. Generate appliance display names
def get_display_names(df):

    names = []

    for index, row in df.iterrows():

        name = row["appliance_name"]
        watts = row["power_watts"]

        display_name = f"{name} ({watts:g} W)"

        names.append(display_name)

    return names


# 5. Find appliance by ID
def get_appliance_by_id(df, appliance_id):

    result = df[df["appliance_id"] == appliance_id]

    if result.empty:
        return None

    return result.iloc[0].to_dict()


# 6. Validate power
def validate_power(power_watts):

    if isinstance(power_watts, bool):
        raise ValueError("Power must be numerical.")

    try:
        power_watts = float(power_watts)

    except (ValueError, TypeError, OverflowError):
        raise ValueError("Power must be numerical.")

    if not math.isfinite(power_watts):
        raise ValueError("Power must be finite.")

    if power_watts <= 0:
        raise ValueError("Power must be greater than zero.")

    return power_watts


# 7. Validate daily usage hours
def validate_hours(hours):

    if isinstance(hours, bool):
        raise ValueError("Hours must be numerical.")

    try:
        hours = float(hours)

    except (ValueError, TypeError, OverflowError):
        raise ValueError("Hours must be numerical.")

    if not math.isfinite(hours):
        raise ValueError("Hours must be finite.")

    if hours < 0 or hours > 24:
        raise ValueError("Hours must be between 0 and 24.")

    return hours


# 8. Validate appliance quantity
def validate_quantity(quantity):

    if isinstance(quantity, bool):
        raise ValueError("Quantity must be a whole number.")

    try:
        quantity = float(quantity)

    except (ValueError, TypeError, OverflowError):
        raise ValueError("Quantity must be numerical.")

    if not math.isfinite(quantity):
        raise ValueError("Quantity must be finite.")

    if quantity < 1 or not quantity.is_integer():
        raise ValueError(
            "Quantity must be a positive whole number."
        )

    return int(quantity)


# 9. Validate essential appliance status
def validate_essential(essential):

    if not isinstance(essential, bool):
        raise ValueError("Essential must be True or False.")

    return essential


# 10. Select reference or custom wattage
def get_power_watts(df, appliance_id, custom_watts=None):

    appliance = get_appliance_by_id(df, appliance_id)

    if appliance is None:
        raise ValueError("Appliance not found.")

    if custom_watts is not None:
        return validate_power(custom_watts)

    return validate_power(appliance["power_watts"])


# 11. Calculate daily electricity units
def calculate_daily_units(power_watts, hours, quantity=1):

    power_watts = validate_power(power_watts)
    hours = validate_hours(hours)
    quantity = validate_quantity(quantity)

    units = power_watts * hours * quantity / 1000

    if not math.isfinite(units):
        raise ValueError("Calculated consumption is too large.")

    return units


# 12. Estimate individual appliance consumption
def estimate_appliance_usage(
    df,
    appliance_id,
    hours,
    quantity=1,
    custom_watts=None,
    essential=False
):

    appliance = get_appliance_by_id(df, appliance_id)

    if appliance is None:
        raise ValueError("Appliance not found.")

    hours = validate_hours(hours)
    quantity = validate_quantity(quantity)
    essential = validate_essential(essential)

    power = get_power_watts(
        df, appliance_id, custom_watts
    )

    daily_units = calculate_daily_units(
        power, hours, quantity
    )

    if custom_watts is not None:
        power_source = "Custom"

    else:
        power_source = "Reference"

    result = {
        "appliance_id": appliance_id,
        "appliance_name": appliance["appliance_name"],
        "category": appliance["category"],
        "specification": appliance["specification"],
        "technology": appliance["technology"],
        "power_watts": power,
        "power_source": power_source,
        "hours_per_day": hours,
        "quantity": quantity,
        "essential": essential,
        "daily_units": daily_units
    }

    return result


# 13. Estimate consumption of multiple appliances
def estimate_multiple_appliances(df, selected_appliances):

    results = []

    total_daily_units = 0
    essential_daily_units = 0
    flexible_daily_units = 0

    for appliance in selected_appliances:

        result = estimate_appliance_usage(
            df,
            appliance_id=appliance["appliance_id"],
            hours=appliance["hours"],
            quantity=appliance.get("quantity", 1),
            custom_watts=appliance.get("custom_watts"),
            essential=appliance.get("essential", False)
        )

        results.append(result)

        total_daily_units += result["daily_units"]

        if result["essential"]:
            essential_daily_units += result["daily_units"]

        else:
            flexible_daily_units += result["daily_units"]

    if not math.isfinite(total_daily_units):
        raise ValueError("Total consumption is too large.")

    report = {
        "appliances": results,
        "total_daily_units": total_daily_units,
        "essential_daily_units": essential_daily_units,
        "flexible_daily_units": flexible_daily_units
    }

    return report

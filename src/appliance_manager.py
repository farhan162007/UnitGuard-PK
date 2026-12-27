
import pandas as pd
from pathlib import Path


# Define dataset path
project_root = Path(__file__).resolve().parent.parent

reference_file = (
    project_root / "data" / "reference"
    / "appliance_specifications.csv"
)


# 1. Load appliance dataset
def load_appliances():

    df = pd.read_csv(reference_file)

    return df


# 2. Get available categories
def get_categories(df):

    categories = df["category"].unique()

    return sorted(categories)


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


# 5. Find appliance by its unique ID
def get_appliance_by_id(df, appliance_id):

    result = df[df["appliance_id"] == appliance_id]

    if result.empty:
        return None

    return result.iloc[0].to_dict()


# 6. Select reference or custom wattage
def get_power_watts(df, appliance_id, custom_watts=None):

    appliance = get_appliance_by_id(df, appliance_id)

    if appliance is None:
        raise ValueError("Appliance not found.")

    if custom_watts is not None:
        return float(custom_watts)

    return float(appliance["power_watts"])


# 7. Calculate daily electricity units
def calculate_daily_units(power_watts, hours, quantity=1):

    units = power_watts * hours * quantity / 1000

    return units


# 8. Estimate appliance consumption
def estimate_appliance_usage(
    df,
    appliance_id,
    hours,
    quantity=1,
    custom_watts=None
):

    appliance = get_appliance_by_id(df, appliance_id)

    if appliance is None:
        raise ValueError("Appliance not found.")

    power = get_power_watts(
        df, appliance_id, custom_watts
    )

    daily_units = calculate_daily_units(
        power, hours, quantity
    )

    result = {
        "appliance_id": appliance_id,
        "appliance_name": appliance["appliance_name"],
        "power_watts": power,
        "hours_per_day": hours,
        "quantity": quantity,
        "daily_units": daily_units
    }

    return result


# Test all functions
if __name__ == "__main__":

    appliances = load_appliances()

    print("Dataset shape:", appliances.shape)

    print("\nAvailable categories:")
    print(get_categories(appliances))

    # Filter AC appliances
    acs = get_appliances_by_category(appliances, "AC")

    print("\nAvailable ACs:")

    for name in get_display_names(acs):
        print(name)

    # Select an appliance
    first_id = appliances.iloc[0]["appliance_id"]

    print("\nSelected appliance:")
    print(get_appliance_by_id(appliances, first_id))

    # Verify previous functions
    assert len(appliances) == 130

    assert len(get_categories(appliances)) == 16

    assert len(acs) == 6

    assert len(set(get_display_names(appliances))) == 130

    assert get_appliance_by_id(
        appliances, "INVALID"
    ) is None

    print("\nAll appliance selection tests passed.")

    # Test consumption calculations
    print("\nConsumption calculation tests:")

    print("Test 1:", calculate_daily_units(1200, 5))

    print("Test 2:", calculate_daily_units(100, 8, 3))

    print("Test 3:", calculate_daily_units(1500, 0))

    # Select an AC
    ac_id = acs.iloc[0]["appliance_id"]

    print("\nReference wattage:")
    print(get_power_watts(appliances, ac_id))

    print("\nCustom wattage:")
    print(get_power_watts(appliances, ac_id, 1100))

    # Generate appliance usage report
    result = estimate_appliance_usage(
        appliances,
        ac_id,
        hours=5,
        quantity=1,
        custom_watts=1100
    )

    print("\nAppliance usage report:")

    for key, value in result.items():
        print(key, ":", value)

    # Verify consumption calculations
    assert calculate_daily_units(1200, 5) == 6.0

    assert calculate_daily_units(100, 8, 3) == 2.4

    assert calculate_daily_units(1500, 0) == 0.0

    assert get_power_watts(
        appliances, ac_id, 1100
    ) == 1100

    assert result["daily_units"] == 5.5

    print("\nAll consumption tests passed.")


from pathlib import Path
import pandas as pd
import re

project_root = Path(__file__).resolve().parent.parent

input_file = (
    project_root / "data" / "raw"
    / "appliance_power_ratings.csv"
)

output_file = (
    project_root / "data" / "reference"
    / "appliance_specifications.csv"
)

df = pd.read_csv(input_file)

print("Original dataset shape:", df.shape)
 

df = df.rename(columns={
    "Appliance Type": "category",
    "Appliance Name": "appliance_name",
    "Power (W)": "power_watts"
})

df["category"] = df["category"].str.strip()

df["appliance_name"] = (
    df["appliance_name"].str.strip()
)

df["power_watts"] = pd.to_numeric(
    df["power_watts"],
    errors="raise"
)

print(df.head())



df.insert(
    0,
    "appliance_id",
    [
        f"APP{i:03d}"
        for i in range(1, len(df) + 1)
    ]
)

print(df[["appliance_id", "appliance_name"]].head())


def extract_specification(name):

    patterns = [
        r"\d+(?:\.\d+)?\s*ton\b",
        r"\d+(?:\.\d+)?\s*hp\b",
        r"\d+(?:\.\d+)?\s*kg\b",
        r"\d+(?:\.\d+)?\s*w\b",
        r"\d+(?:\.\d+)?\s*(?:inch|inches)\b"
    ]

    for pattern in patterns:

        match = re.search(
            pattern,
            name,
            flags=re.IGNORECASE
        )

        if match:
            return match.group().strip()

    return "Not Specified"


df["specification"] = df["appliance_name"].apply(
    extract_specification
)



def identify_technology(name):

    name = name.lower()

    if re.search(
        r"\b(?:non[- ]?inverter|conventional)\b",
        name
    ):
        return "Conventional"

    elif "inverter" in name:
        return "Inverter"

    elif "bldc" in name:
        return "BLDC"

    elif "energy-efficient" in name or "energy efficient" in name:
        return "Energy Efficient"

    elif "qled" in name:
        return "QLED"

    elif "oled" in name:
        return "OLED"

    elif re.search(r"\bled\b", name):
        return "LED"

    elif "plasma" in name:
        return "Plasma"

    else:
        return "Not Specified"


df["technology"] = df["appliance_name"].apply(
    identify_technology
)



df["source_name"] = "K-Electric"

df["source_url"] = (
    "https://ke.com.pk/energy-conservation/"
    "energy-consumption-calculator/"
)

df["access_date"] = "2026-12-27"


final_columns = [
    "appliance_id",
    "category",
    "appliance_name",
    "specification",
    "technology",
    "power_watts",
    "source_name",
    "source_url",
    "access_date"
]

df = df[final_columns]

output_file.parent.mkdir(
    parents=True,
    exist_ok=True
)

df.to_csv(output_file, index=False)

print("Final dataset shape:", df.shape)
print("Reference dataset created successfully.")



reference_df = pd.read_csv(output_file)

assert len(reference_df) == 130

assert reference_df.shape[1] == 9

assert reference_df["appliance_id"].is_unique

assert not reference_df.isna().any().any()

print(
    reference_df.loc[
        reference_df["power_watts"] <= 0,
        ["appliance_id", "appliance_name", "power_watts"]
    ]
)

assert reference_df["power_watts"].tolist() == (
    pd.read_csv(input_file)["Power (W)"].tolist()
)

print("\nAll validation checks passed.")

print("\nAppliance categories:")
print(reference_df["category"].value_counts())

print("\nMissing values:")
print(reference_df.isna().sum())


repeated_names = reference_df.loc[
    reference_df.duplicated(
        subset=["category", "appliance_name"],
        keep=False
    ),
    [
        "appliance_id",
        "category",
        "appliance_name",
        "power_watts"
    ]
]

print("\nRepeated appliance names:")
print(repeated_names.to_string(index=False))



print("\nExtracted appliance information:")

print(
    reference_df[
        [
            "appliance_name",
            "specification",
            "technology",
            "power_watts"
        ]
    ].to_string(index=False)
)

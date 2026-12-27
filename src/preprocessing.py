import pandas as pd
import numpy as np

USAGE_COLUMNS = [
    "Usage (kW)",
    "Usage..kW.",
    "Usage_kW"
]
def load_household(file):

    columns = pd.read_csv(file, nrows=0).columns

    usage_column = None

    for column in USAGE_COLUMNS:
        if column in columns:
            usage_column = column
            break

    if usage_column is None:
        raise ValueError("Usage column not found.")

    df = pd.read_csv(
        file,
        usecols=["datetime", usage_column]
    )

    df = df.rename(columns={
        usage_column: "usage_kw"
    })

    return df

def clean_household(df):

    df = df.copy()

    df["datetime"] = pd.to_datetime(
        df["datetime"],
        format="mixed",
        errors="coerce"
    )

    df["usage_kw"] = pd.to_numeric(
        df["usage_kw"],
        errors="coerce"
    )

    df["usage_kw"] = df["usage_kw"].replace(
        [np.inf, -np.inf], np.nan
    )

    quality = {
        "original_rows": len(df),
        "invalid_timestamps": df["datetime"].isna().sum(),
        "missing_power": df["usage_kw"].isna().sum(),
        "negative_power": (df["usage_kw"] < 0).sum()
    }

    df = df.dropna(subset=["datetime"])

    quality["duplicate_rows"] = df.duplicated().sum()

    df = df.drop_duplicates()

    duplicate_times = df["datetime"].duplicated(
        keep=False
    )

    quality["conflicting_timestamp_rows"] = (
        duplicate_times.sum()
    )

    df.loc[duplicate_times, "usage_kw"] = np.nan

    df = df.drop_duplicates(subset=["datetime"])

    off_grid = (
        df["datetime"] != df["datetime"].dt.floor("min")
    )

    quality["off_grid_timestamps"] = off_grid.sum()

    df = df[~off_grid].copy()

    df = df.sort_values("datetime")

    df = df.reset_index(drop=True)

    return df, quality

def aggregate_daily(df, file):

    df = df.copy()

    if df.empty:
        raise ValueError("No usable timestamps.")

    df["date"] = df["datetime"].dt.normalize()

    df["energy_kwh"] = df["usage_kw"] / 60

    df["negative_reading"] = df["usage_kw"] < 0

    df["zero_reading"] = df["usage_kw"] == 0

    daily_df = df.groupby("date").agg(
        daily_kwh=("energy_kwh", "sum"),
        average_power_kw=("usage_kw", "mean"),
        maximum_power_kw=("usage_kw", "max"),
        recorded_minutes=("usage_kw", "count"),
        negative_minutes=("negative_reading", "sum"),
        zero_minutes=("zero_reading", "sum")
    )

    all_dates = pd.date_range(
        start=df["date"].min(),
        end=df["date"].max(),
        freq="D"
    )

    daily_df = daily_df.reindex(all_dates)

    daily_df.index.name = "date"

    daily_df = daily_df.reset_index()

    count_columns = [
        "recorded_minutes",
        "negative_minutes",
        "zero_minutes"
    ]

    for column in count_columns:
        daily_df[column] = (
            daily_df[column].fillna(0).astype(int)
        )

    daily_df.loc[
        daily_df["recorded_minutes"] == 0,
        "daily_kwh"
    ] = np.nan

    daily_df["missing_minutes"] = (
        1440 - daily_df["recorded_minutes"]
    )

    daily_df["complete_day"] = (
        daily_df["recorded_minutes"] == 1440
    )

    daily_df["zero_day"] = (
        daily_df["zero_minutes"] == 1440
    )

    daily_df["household"] = file.stem

    daily_df["city"] = file.parent.name

    return daily_df

def preprocess_household(file):

    df = load_household(file)

    df, quality = clean_household(df)

    daily_df = aggregate_daily(df, file)

    quality["household"] = file.stem

    quality["city"] = file.parent.name

    quality["daily_records"] = len(daily_df)

    quality["complete_days"] = (
        daily_df["complete_day"].sum()
    )

    quality["zero_days"] = (
        daily_df["zero_day"].sum()
    )

    quality["incomplete_days"] = (
        (~daily_df["complete_day"]).sum()
    )

    quality["missing_minutes"] = (
        daily_df["missing_minutes"].sum()
    )

    return daily_df, quality
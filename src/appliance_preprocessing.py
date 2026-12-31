
import pandas as pd
import numpy as np

def preprocess_ac(file, channel):
    df = pd.read_csv(file, usecols=["datetime", channel])
    df = df.rename(columns={channel: "power_kw"})

    df["datetime"] = pd.to_datetime(
        df["datetime"], format="mixed", errors="coerce"
    )
    df["power_kw"] = pd.to_numeric(df["power_kw"], errors="coerce")

    df = df.dropna(subset=["datetime"]).drop_duplicates()

    df.loc[df["datetime"].duplicated(keep=False), "power_kw"] = np.nan
    df = df.drop_duplicates(subset=["datetime"])

    df = df[df["datetime"] == df["datetime"].dt.floor("min")]
    df["power_kw"] = df["power_kw"].replace([np.inf, -np.inf], np.nan)
    df.loc[df["power_kw"] < 0, "power_kw"] = np.nan

    df["date"] = df["datetime"].dt.normalize()
    df["energy_kwh"] = df["power_kw"] / 60

    daily = df.groupby("date").agg(
        daily_kwh=("energy_kwh", "sum"),
        recorded_minutes=("power_kw", "count")
    )

    daily = daily.asfreq("D")
    daily["recorded_minutes"] = daily["recorded_minutes"].fillna(0)
    daily.loc[daily["recorded_minutes"] == 0, "daily_kwh"] = np.nan

    daily["missing_minutes"] = 1440 - daily["recorded_minutes"]
    daily["complete_day"] = daily["recorded_minutes"] == 1440

    return daily.reset_index()

import pandas as pd


def create_billing_features(df):
    records = []

    for household, group in df.groupby("household"):

        group = group.sort_values("date")

        breaks = (
            (~group["valid_day"]) |
            (group["date"].diff().dt.days != 1)
        )

        group = group.assign(period=breaks.cumsum())
        group = group[group["valid_day"]]

        for _, period in group.groupby("period"):

            for billing_days in [28, 30, 31]:

                for start in range(0, len(period) - billing_days + 1,
                                   billing_days):

                    cycle = period.iloc[start:start + billing_days]

                    total_units = cycle["daily_kwh"].sum()

                    for days_passed in range(1, billing_days):

                        consumed = cycle["daily_kwh"].iloc[:days_passed].sum()

                        records.append({
                            "household": household,
                            "cycle_start": cycle["date"].iloc[0],
                            "cycle_end": cycle["date"].iloc[-1],
                            "consumed_units": consumed,
                            "days_passed": days_passed,
                            "billing_days": billing_days,
                            "remaining_days": billing_days - days_passed,
                            "average_daily_units": consumed / days_passed,
                            "remaining_units_actual": total_units - consumed
                        })

    return pd.DataFrame(records)
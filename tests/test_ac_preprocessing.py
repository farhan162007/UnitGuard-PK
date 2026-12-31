import pandas as pd
import pytest

from src.appliance_preprocessing import preprocess_ac


@pytest.mark.parametrize("columns", [["datetime", "AC"], ["AC", "datetime"]])
def test_ac_power_is_selected_by_name(tmp_path, columns):
    source = tmp_path / "minutes.csv"
    pd.DataFrame({
        "datetime": pd.date_range("2024-01-01", periods=1440, freq="min"),
        "AC": 1.0,
    })[columns].to_csv(source, index=False)
    daily = preprocess_ac(source, "AC")
    assert len(daily) == 1
    assert daily.loc[0, "complete_day"]
    assert daily.loc[0, "daily_kwh"] == pytest.approx(24.0)

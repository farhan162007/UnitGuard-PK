import json

import numpy as np
import pandas as pd
import pytest

from scripts.export_insights import FACTORS, distribution, export


def test_sparse_bins_and_box():
    frame = pd.DataFrame({"household": list("abcdef"), "daily_kwh": [1, 1, 1, 1, 1, 50]})
    charts = {}
    distribution(frame, "sample", "Days", charts)
    rows = charts["sample"]["rows"]
    assert len(rows) == 40
    assert rows[0][1] == 5
    assert rows[-1][1] is None
    assert charts["sample"]["box"] == [1] * 5


def test_no_inputs(tmp_path):
    with pytest.raises(ValueError, match="No charts"):
        export(tmp_path)


def test_bad_numeric_input(tmp_path):
    ids = np.arange(18578)
    frame = pd.DataFrame({key: ids % 6 for key in FACTORS})
    frame["household"] = ids % 57
    frame["daily_kwh"] = np.inf
    frame.to_csv(tmp_path / "ml_candidate_dataset.csv", index=False)
    with pytest.raises(ValueError, match="Non-finite"):
        export(tmp_path)


def test_group_counts_and_missing_metadata(tmp_path):
    ids = np.arange(18578)
    frame = pd.DataFrame({key: ids % 5 for key in FACTORS})
    frame["household"] = ids % 57
    frame.loc[frame.household == 0, "residents"] = np.nan
    frame.to_csv(tmp_path / "ml_candidate_dataset.csv", index=False)
    result = export(tmp_path)
    assert len(result["Residents"]["rows"]) == 5
    assert all(row[3] == 56 for row in result["Residents"]["rows"])
    assert len(result["Links with Daily use"]["rows"]) == 9


def test_documented_totals():
    from pathlib import Path
    folder = Path(__file__).resolve().parents[1] / "frontend/src/data"
    r = json.loads((folder / "research.json").read_text())
    data = json.loads((folder / "projectInsights.json").read_text())
    assert sum(row[1] for row in r["acCities"]) == r["channels"] == 99
    assert r["audit"][-1][1] == data["dataset"]["validDailyRecords"]
    for name in ("billingModel", "acModel"):
        total = sum(data[name][field] for field in ("trainingRecords", "validationRecords",
                                                   "chronologicalTestRecords", "unseenTestRecords"))
        if name == "billingModel":
            assert total + r["excluded"] == r["billingWindows"][-1][1]
        else:
            assert total == r["acRecords"][-1][1]

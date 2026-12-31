import pytest
from fastapi.testclient import TestClient

from app import app

client = TestClient(app)


@pytest.mark.parametrize("strategy", ["balanced", "minimum_hours"])
def test_duplicate_specs_with_quantity_override_and_lock(strategy):
    rows = [
        dict(appliance_id="APP014", hours=10, quantity=3, min_hours=2),
        dict(appliance_id="APP014", hours=1, custom_watts=500, essential=True),
        dict(appliance_id="APP004", hours=4, min_hours=1),
    ]
    body = dict(target_units=200, consumed_units=160, days_passed=20,
                selected_appliances=rows, strategy=strategy)
    response = client.post("/plan/optimize", json=body)
    assert response.status_code == 200
    result = response.json()
    fan, protected, ac = result["appliances"]
    assert fan["daily_units"] == 2.4 and fan["quantity"] == 3
    assert protected["recommended_hours"] == 1 and protected["daily_savings"] == 0
    assert protected["power_watts"] == 500
    assert fan["original_hours"] == 10 and ac["original_hours"] == 4
    assert 2 <= fan["recommended_hours"] <= 10
    assert 1 <= ac["recommended_hours"] <= 4
    assert fan["daily_savings"] == pytest.approx((10 - fan["recommended_hours"]) * 0.24)
    assert ac["recommended_hours"] == pytest.approx(1 if strategy == "minimum_hours" else 4 - 3 * 4 / 5.52)
    assert result["total_remaining_savings"] == pytest.approx(40)
    assert result["revised_final_units"] == pytest.approx(200)
    assert result["target_met"]

    body["selected_appliances"] = rows[:1]
    limited = client.post("/plan/optimize", json=body).json()
    assert not limited["target_met"]
    assert limited["total_remaining_savings"] == pytest.approx(19.2)
    assert limited["revised_final_units"] == pytest.approx(220.8)

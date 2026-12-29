
import pytest
from src.appliance_prediction import predict_ac, MODEL_PATH


def test_baseline():
    result = predict_ac(6, 2, 5, 4, 35)
    assert result["baseline_prediction"] == 5


@pytest.mark.skipif(
    not MODEL_PATH.exists(), reason="Model unavailable"
)
def test_ml_prediction():
    result = predict_ac(6, 2, 5, 4, 35)
    assert result["ml_prediction"] == pytest.approx(4.56, abs=0.01)


def test_invalid_month():
    with pytest.raises(ValueError):
        predict_ac(13, 2, 5, 4, 35)


def test_invalid_weekday():
    with pytest.raises(ValueError):
        predict_ac(6, 7, 5, 4, 35)


def test_negative_consumption():
    with pytest.raises(ValueError):
        predict_ac(6, 2, -5, 4, 35)


def test_invalid_temperature():
    with pytest.raises(ValueError):
        predict_ac(6, 2, 5, 4, float("nan"))


def test_missing_model(monkeypatch, tmp_path):
    monkeypatch.setattr(
        "src.appliance_prediction.MODEL_PATH",
        tmp_path / "missing.joblib"
    )

    result = predict_ac(6, 2, 5, 4, 35)

    assert result["baseline_prediction"] == 5
    assert result["ml_prediction"] is None

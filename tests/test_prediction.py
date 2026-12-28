import pytest
from src.prediction import predict_consumption


def test_normal_prediction():
    assert predict_consumption(150, 20, 30) >= 150


def test_no_history():
    assert predict_consumption(0, 0, 30) is None


def test_completed_cycle():
    assert predict_consumption(250, 30, 30) == 250


def test_unsupported_cycle():
    assert predict_consumption(150, 20, 29) is None


def test_invalid_input():
    with pytest.raises(ValueError):
        predict_consumption(-100, 20, 30)
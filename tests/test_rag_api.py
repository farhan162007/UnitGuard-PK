
import pytest
import httpx
import app as app_module

from fastapi.testclient import TestClient
from groq import RateLimitError, APIConnectionError, APIStatusError

client = TestClient(app_module.app)


def test_rag_success(monkeypatch):
    def fake_answer(question):
        return {
            "answer": "Essential appliances are protected.",
            "sources": ["appliance_consumption.md"]
        }

    monkeypatch.setattr(app_module, "answer_question", fake_answer)

    response = client.post("/rag/ask", json={
        "question": "Are essential appliances protected?"
    })

    assert response.status_code == 200
    assert response.json() == fake_answer("")


@pytest.mark.parametrize("data", [
    {"question": ""},
    {"question": "x" * 501},
    {},
    {"question": 123}
])
def test_invalid_question(data, monkeypatch):
    def fake_answer(question):
        pytest.fail("Invalid request reached the assistant")

    monkeypatch.setattr(app_module, "answer_question", fake_answer)

    response = client.post("/rag/ask", json=data)

    assert response.status_code == 422


def test_blank_question(monkeypatch):
    def fake_answer(question):
        raise ValueError("Question cannot be empty.")

    monkeypatch.setattr(app_module, "answer_question", fake_answer)

    response = client.post("/rag/ask", json={"question": "   "})

    assert response.status_code == 422


request = httpx.Request("POST", "https://example.com")


@pytest.mark.parametrize("error, status", [
    (RateLimitError(
        "Rate limit",
        response=httpx.Response(429, request=request),
        body=None
    ), 429),
    (APIConnectionError(request=request), 503),
    (APIStatusError(
        "Provider error",
        response=httpx.Response(500, request=request),
        body=None
    ), 502),
    (RuntimeError("Internal error"), 500)
])
def test_rag_errors(error, status, monkeypatch):
    def fake_answer(question):
        raise error

    monkeypatch.setattr(app_module, "answer_question", fake_answer)

    response = client.post("/rag/ask", json={
        "question": "How can I save electricity?"
    })

    assert response.status_code == status
    assert response.json()["detail"]


def test_missing_credentials_is_service_unavailable(monkeypatch):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    response = client.post("/rag/ask", json={"question": "How do I save energy?"})
    assert response.status_code == 503
    assert "GROQ_API_KEY" not in response.text

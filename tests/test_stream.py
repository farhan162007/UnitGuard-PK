import asyncio
from types import SimpleNamespace

import httpx
import pytest
from fastapi.testclient import TestClient
from groq import RateLimitError

import app
from src import rag_assistant

client = TestClient(app.app)
question = {"question": "How are essential appliances protected?"}


@pytest.mark.parametrize("value", [None, " ", "", "x" * 501, 42])
def test_invalid(value):
    assert client.post("/rag/stream", json={"question": value}).status_code == 422


def test_missing_config(monkeypatch):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    assert client.post("/rag/stream", json=question).status_code == 503


class FakeModel:
    closed = False

    def __init__(self, finish="stop"):
        self.finish = finish

    async def astream(self, messages):
        try:
            yield SimpleNamespace(content="One\n", response_metadata={})
            if isinstance(self.finish, Exception):
                raise self.finish
            yield SimpleNamespace(content="**two**", response_metadata={"finish_reason": self.finish})
        finally:
            self.closed = True


@pytest.mark.parametrize("finish", ["stop", "length", None, RuntimeError("private"),
    RateLimitError("private", response=httpx.Response(
        429, request=httpx.Request("POST", "https://example.org")), body=None)])
def test_retrieval_and_stream(monkeypatch, finish):
    model = FakeModel(finish)
    monkeypatch.setenv("GROQ_API_KEY", "mock")
    monkeypatch.setattr(rag_assistant, "ChatGroq", lambda **kwargs: model)
    docs = rag_assistant.retrieve_documents(question["question"])
    assert docs
    response = client.post("/rag/stream", json=question)
    assert response.headers["content-type"].startswith("text/event-stream")
    frames = response.text.strip().split("\n\n")
    assert frames[0] == app.event("sources", list(dict.fromkeys(d["source"] for d in docs))).strip()
    assert frames[1] == app.event("delta", "One\n").strip()
    assert frames[-1].startswith("event: done" if finish == "stop" else "event: error")
    assert "private" not in response.text
    assert model.closed


def test_cancel_after_first_delta():
    async def run():
        model = FakeModel()
        events = app.answer_events(model, [], [])
        await anext(events)
        assert "One" in await anext(events)
        assert not model.closed
        await events.aclose()
        assert model.closed
    asyncio.run(run())


def test_unsupported_question_has_no_invented_context(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "mock")
    monkeypatch.setattr(rag_assistant, "ChatGroq", lambda **kwargs: FakeModel())
    _, messages, sources = rag_assistant.prepare_answer("Xyzzqv?")
    assert sources == []
    assert "context is insufficient" in messages[0].content
    assert "Do not invent facts, statistics or electricity prices" in messages[0].content
    assert "Source:" not in messages[1].content

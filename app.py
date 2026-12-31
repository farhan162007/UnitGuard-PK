from typing import Literal
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from src.budget_assessment import assess_budget
from src.appliance_manager import load_appliances
from src.plan_optimizer import generate_optimized_plan
from src.prediction import predict_consumption
from src.appliance_prediction import predict_ac
import json
from contextlib import aclosing
from fastapi.responses import StreamingResponse
from groq import RateLimitError, APIConnectionError, APIStatusError
from src.rag_assistant import answer_question, prepare_answer, MissingCredentials

app = FastAPI(
    title="UnitGuard PK",
    description="Electricity Consumption and Budget Optimization API",
    version="1.0.0"
)


class BudgetRequest(BaseModel):
    target_units: float = Field(gt=0, strict=True)
    consumed_units: float = Field(ge=0, strict=True)
    days_passed: int = Field(ge=0, strict=True)
    billing_days: int = Field(default=30, gt=0, strict=True)


class ApplianceRequest(BaseModel):
    appliance_id: str
    hours: float = Field(ge=0, le=24, strict=True)
    quantity: int = Field(default=1, gt=0, strict=True)
    essential: bool = Field(default=False, strict=True)
    custom_watts: float | None = Field(
        default=None, gt=0, strict=True
    )
    min_hours: float = Field(default=0, ge=0, le=24, strict=True)


class PlanRequest(BudgetRequest):
    selected_appliances: list[ApplianceRequest]
    strategy: Literal["balanced", "minimum_hours"] = "minimum_hours"


class RAGRequest(BaseModel):
    question: str = Field(min_length=1, max_length=500)


@app.get("/")
def home():
    return {
        "name": "UnitGuard PK",
        "message": "Welcome to UnitGuard PK API"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/budget/assess")
def budget_assessment(data: BudgetRequest):
    try:
        return assess_budget(
            data.target_units,
            data.consumed_units,
            data.days_passed,
            data.billing_days
        )

    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))


@app.get("/appliances/categories")
def appliance_categories():
    df = load_appliances()

    categories = sorted(df["category"].unique().tolist())

    return {"categories": categories}


@app.get("/appliances")
def appliances(category: str | None = None):
    df = load_appliances()

    if category is not None:
        df = df[df["category"] == category]

    columns = [
        "appliance_id",
        "category",
        "appliance_name",
        "specification",
        "technology",
        "power_watts"
    ]

    return {
        "count": len(df),
        "appliances": df.loc[:, columns].to_dict(orient="records")
    }


@app.post("/plan/optimize")
def optimize_plan(data: PlanRequest):
    selected = [
        item.model_dump()
        for item in data.selected_appliances
    ]

    try:
        return generate_optimized_plan(
            data.target_units,
            data.consumed_units,
            data.days_passed,
            selected,
            data.billing_days,
            data.strategy
        )

    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    except RuntimeError:
        raise HTTPException(
            status_code=500,
            detail="Unable to generate optimization plan."
        )


@app.post("/predict/billing")
def billing_prediction(data: BudgetRequest):
    try:
        result = assess_budget(
            data.target_units,
            data.consumed_units,
            data.days_passed,
            data.billing_days
        )

        try:
            prediction = predict_consumption(
                data.consumed_units,
                data.days_passed,
                data.billing_days
            )
        except FileNotFoundError:
            prediction = None

        return {
            "baseline_prediction": result["projected_units"],
            "ml_prediction": prediction,
            "signal": result["signal"]
        }

    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    except FileNotFoundError:
        raise HTTPException(status_code=503, detail="ML model unavailable")


class ACPredictionRequest(BaseModel):
    month: int = Field(ge=1, le=12, strict=True)
    day_of_week: int = Field(ge=0, le=6, strict=True)
    previous_day_kwh: float = Field(ge=0, strict=True)
    previous_week_avg: float = Field(ge=0, strict=True)
    previous_day_temp: float = Field(strict=True)


@app.post("/predict/ac")
def ac_prediction(data: ACPredictionRequest):
    try:
        return predict_ac(
            data.month,
            data.day_of_week,
            data.previous_day_kwh,
            data.previous_week_avg,
            data.previous_day_temp
        )

    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))


@app.post("/rag/ask")
def ask_rag(data: RAGRequest):
    try:
        return answer_question(data.question.strip())
    except MissingCredentials:
        raise HTTPException(503, "The assistant is not configured on this server.")

    except ValueError as error:
        raise HTTPException(422, str(error))

    except RateLimitError:
        raise HTTPException(429, "AI usage limit reached. Try again later.")

    except APIConnectionError:
        raise HTTPException(503, "AI service is temporarily unavailable.")

    except APIStatusError:
        raise HTTPException(502, "AI provider could not complete the request.")

    except Exception:
        raise HTTPException(500, "Unable to generate an answer.")

def event(kind, value=None):
    return f"event: {kind}\ndata: {json.dumps(value)}\n\n"


async def answer_events(model, messages, sources):
    yield event("sources", sources)
    has_text = False
    finish = None
    try:
        # Closing the iterator also releases the provider stream on cancellation.
        async with aclosing(model.astream(messages)) as chunks:
            async for chunk in chunks:
                finish = chunk.response_metadata.get("finish_reason") or finish
                if chunk.content:
                    has_text |= bool(chunk.content.strip())
                    yield event("delta", chunk.content)
    except RateLimitError:
        yield event("error", "AI usage limit reached. Try again later.")
    except APIConnectionError:
        yield event("error", "Connection to the AI service was lost.")
    except Exception:
        yield event("error", "The provider could not finish this answer.")
    else:
        if has_text and finish == "stop":
            yield event("done")
        else:
            yield event("error", "Incomplete answer. Try a shorter question.")


@app.post("/rag/stream", response_class=StreamingResponse)
def stream_rag(data: RAGRequest):
    question = data.question.strip()
    if not question:
        raise HTTPException(422, "Question cannot be empty.")
    try:
        model, messages, sources = prepare_answer(question)
    except MissingCredentials:
        raise HTTPException(503, "The assistant is not configured on this server.")
    except Exception:
        raise HTTPException(503, "Unable to prepare the assistant.")

    return StreamingResponse(
        answer_events(model, messages, sources),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no"},
    )


from fastapi import FastAPI

app = FastAPI(
    title="UnitGuard PK",
    description="Electricity Consumption and Budget Optimization API",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "name": "UnitGuard PK",
        "message": "Welcome to UnitGuard PK API"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}

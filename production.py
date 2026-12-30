from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from app import app

production_app = FastAPI(title="UnitGuard PK")

production_app.mount("/api", app)

frontend_path = Path(__file__).parent / "frontend" / "dist"

production_app.mount(
    "/",
    StaticFiles(directory=frontend_path, html=True),
    name="frontend"
)
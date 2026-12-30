FROM node:26 AS frontend

WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ .
RUN npm run build


FROM python:3.12-slim AS backend

WORKDIR /app

ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

COPY requirements-production.txt .

RUN pip install --no-cache-dir torch==2.16.0 --index-url https://download.pytorch.org/whl/cpu

RUN pip install --no-cache-dir -r requirements-production.txt

COPY app.py production.py ./
COPY src/ src/
COPY models/ models/
COPY data/reference/ data/reference/
COPY docs/knowledge_base/ docs/knowledge_base/

COPY --from=frontend /frontend/dist frontend/dist

EXPOSE 8000

CMD ["sh", "-c", "python -m uvicorn production:production_app --host 0.0.0.0 --port ${PORT:-8000}"]
FROM node:26-slim AS frontend

WORKDIR /frontend

COPY frontend/package*.json ./
RUN --mount=type=secret,id=trust \
    if [ -f /run/secrets/trust ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/trust; fi && npm ci

COPY frontend/ .
RUN npm run build


FROM scratch AS bundle
WORKDIR /app
COPY app.py production.py ./
COPY src/ src/
COPY models/ models/
COPY data/reference/ data/reference/
COPY docs/knowledge_base/ docs/knowledge_base/

COPY --from=frontend /frontend/dist frontend/dist

FROM python:3.12-slim AS backend

WORKDIR /app

ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

COPY requirements-production.txt .

RUN --mount=type=secret,id=trust \
    if [ -f /run/secrets/trust ]; then export PIP_CERT=/run/secrets/trust; fi && pip install --no-cache-dir -r requirements-production.txt

COPY --from=bundle /app/ /app/

EXPOSE 8000

CMD ["sh", "-c", "python -m uvicorn production:production_app --host 0.0.0.0 --port ${PORT:-8000}"]
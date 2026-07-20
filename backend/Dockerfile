# ── Backend Dockerfile ─────────────────────────────────────────────────────
# Build context MUST be the project root (set in docker-compose.yml):
#   build:
#     context: .
#     dockerfile: backend/Dockerfile

FROM python:3.11-slim

WORKDIR /app

# Install system libraries required by PyMuPDF (fitz)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libfreetype6-dev \
    libharfbuzz-dev \
    libffi-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies first (better layer caching)
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the backend application source into /app
COPY backend/ .

# Copy the ai_engine module so it is importable as `ai_engine`
COPY ai_engine/ ./ai_engine/

# Ensure ai_engine can be imported from /app
ENV PYTHONPATH=/app

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

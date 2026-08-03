FROM python:3.12-slim

WORKDIR /app

# Copy requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend app code
COPY app /app/app

# Set PYTHONPATH so 'app.main' module can be resolved if needed
ENV PYTHONPATH=/app

# Expose port 8000
EXPOSE 8000

# Command to run FastAPI app using uvicorn
# Render provides PORT env var at runtime; default to 8000 for local dev
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]

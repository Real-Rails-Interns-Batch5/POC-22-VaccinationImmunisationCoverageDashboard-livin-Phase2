# Vaccination & Immunisation Coverage Dashboard

Real Rails Intelligence Library for public health monitoring and immunisation coverage visibility.

## Current Status

Fully completed and operational. The FastAPI backend serves vaccination intelligence cleanly, and the Next.js frontend is integrated with a modern operational dashboard featuring live KPI counters for overall coverage, high-risk regions, missed-dose pressure, and herd gap, responsive Recharts visualisations for trends and completion funnels, and a granular regional coverage view that reacts instantly to multi-state dropdown filters for district, vaccine, cohort, and year.

The application is fully containerised and can be spun up with a single `docker-compose up --build` command.

## Overview

- Project ID: Vaccination & Immunisation Coverage Dashboard
- Rail Category: Immunisation
- Data Sources: WHO/UNICEF estimates, Saudi MOH EPI reports, UAE HAAD vaccination data, Qatar NHRI statistics, and CDC global immunisation data
- Core objective: monitor immunisation coverage rates, identify missed-dose pressure, and support public health coordination before gaps become outbreak windows

## Architecture

### Backend
- Location: [backend](backend)
- Runtime: FastAPI + Uvicorn (Python 3.12)
- Port: 8000
- Primary endpoints:
  - `GET /health`
  - `GET /api/vaccination-data`

### Frontend
- Location: [app](app)
- Runtime: Next.js 16 + React 19 + TypeScript + Tailwind CSS v4 + Recharts + Leaflet
- Port: 3000
- Output mode: `standalone` (optimised for Docker)
- Layout: two-column experience with a dominant map and analytics view plus a compact intelligence sidebar

## Visual Identity

The interface uses the Real Rails DNA palette:

- Background: `#021827` (Custom Deep DNA Maritime)
- Surface: `#0B1117`
- Accent primary: `#FBBF24`
- Accent secondary: `#F59E0B`
- Borders: `#1F2937`

The design emphasizes subtle glassmorphism, clean typography, and a high-signal dashboard feel tailored for monitoring and triage.

## Features

### Main stage
- Interactive regional coverage map with year-based coverage values
- Coverage trend chart comparing current performance against herd-immunity thresholds
- Vaccine completion funnel for key immunisation pathways
- Catch-up cohort performance chart for vulnerable groups
- Missed-dose alert panel highlighting regions needing attention

### Intelligence sidebar
- KPI summary cards for overall coverage, high-risk regions, missed-dose pressure, and herd gap
- "Why this matters" explanation for regional immunisation intelligence
- Governance context covering WHO/UNICEF, national health authorities, and public health coordination
- Functional filters for district, vaccine, cohort, and year
- Download action for sample data

## Screenshots

### Regional coverage map
![Regional coverage map](screenshots/regional-coverage-map.png)

### Coverage KPI cards
![Coverage KPI cards](screenshots/coverage-kpi-cards.png)

### Coverage trend and cohort insights
![Coverage trend and cohort insights](screenshots/coverage-trend-cohort-insights.png)

### Missed-dose alert view
![Missed-dose alert view](screenshots/missed-dose-alert-view.png)

## Running the project

### Option 1 — Docker (recommended)

> Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) to be running.

**1. Configure environment variables**

Copy the example env file and fill in your API keys:

```bash
cp .env.example .env
```

Edit `.env` and set your values:

```env
NEXT_PUBLIC_MAPBOX_API_KEY=your_mapbox_api_key_here
DATA_API_KEY=your_data_api_key_here
```

**2. Build and start all services**

```bash
docker-compose up --build
```

This single command builds and starts both services:

| Service  | URL                          |
|----------|------------------------------|
| Frontend | http://localhost:3000        |
| Backend  | http://localhost:8000        |
| API docs | http://localhost:8000/docs   |
| Health   | http://localhost:8000/health |

**3. Stop the stack**

```bash
docker-compose down
```

### Option 2 — Local development

**Backend**

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

**Frontend**

```bash
npm install
npm run dev
```

Open http://localhost:3000 to view the dashboard.

## Docker architecture

```text
docker-compose.yml          # Orchestrates frontend + backend services
Dockerfile                  # Multi-stage Next.js frontend image
  └── Stage 1 (deps)        # Install npm dependencies
  └── Stage 2 (builder)     # next build → produces .next/standalone
  └── Stage 3 (runner)      # Lightweight Alpine image, runs node server.js
backend/
  └── Dockerfile            # Python 3.12-slim FastAPI image
  └── requirements.txt      # fastapi[standard], uvicorn, pydantic
.env.example                # Environment variable template
.dockerignore               # Excludes node_modules, .venv, .next, etc.
```

## Project structure

```text
app/                # Next.js dashboard UI
  components/       # React components (dashboard, Leaflet map)
  lib/              # TypeScript types and mock data
backend/
  app/              # FastAPI application
    main.py         # API routes and Pydantic models
    mock_data.json  # Static vaccination intelligence data
  Dockerfile        # Backend container image
  requirements.txt  # Python dependencies
screenshots/        # Dashboard screenshots
Dockerfile          # Frontend multi-stage container image
docker-compose.yml  # Full-stack orchestration
.env.example        # Environment variable template
```

## Environment variables

| Variable                    | Used by  | Description                          |
|-----------------------------|----------|--------------------------------------|
| `NEXT_PUBLIC_MAPBOX_API_KEY`| Frontend | Mapbox API key for map tile rendering|
| `DATA_API_KEY`              | Backend  | Key for any external data API access |

## Mock data and fallback

The backend serves structured mock immunisation intelligence data. If the backend is unreachable, the frontend automatically falls back to local mock data embedded in the application, keeping the dashboard interactive for demos and walkthroughs.

## Security and guardrails

- All secrets are loaded from `.env` at runtime — never hardcoded
- `.env` is listed in `.gitignore` and `.dockerignore`
- CORS is scoped to the frontend origin only
- Data schemas are validated with FastAPI/Pydantic
- Docker images are based on minimal `alpine` / `slim` base images

## Next steps

Potential extensions include:
- live data ingestion from public health sources
- richer geographic map overlays
- historical trend forecasting
- expanded cohort and district drill-downs
- Kubernetes deployment manifests (Helm chart)

---

Built with the Real Rails Protocol for public health infrastructure intelligence.

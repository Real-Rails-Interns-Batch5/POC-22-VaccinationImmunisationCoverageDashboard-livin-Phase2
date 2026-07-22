# Vaccination & Immunisation Coverage Dashboard

Real Rails Intelligence Library for public health monitoring and immunisation coverage visibility.

## Current Status

Fully completed and operational. The FastAPI backend serves vaccination intelligence cleanly, and the Next.js frontend is integrated with a modern operational dashboard featuring live KPI counters for overall coverage, high-risk regions, missed-dose pressure, and herd gap, responsive Recharts visualisations for trends and completion funnels, and a granular regional coverage view that reacts instantly to multi-state dropdown filters for district, vaccine, cohort, and year.

This project is a production-style demo application for tracking vaccination coverage across regions, surfacing missed-dose risk, and highlighting coverage gaps that can impact regional biosecurity readiness. The experience combines a FastAPI backend with a Next.js dashboard styled with the requested Real Rails visual language: dark fintech-style surfaces, cyan and indigo accents, and a 70/30 split between the main operational view and the intelligence sidebar.

## Overview

- Project ID: Vaccination & Immunisation Coverage Dashboard
- Rail Category: Immunisation
- Data Sources: WHO/UNICEF estimates, Saudi MOH EPI reports, UAE HAAD vaccination data, Qatar NHRI statistics, and CDC global immunisation data
- Core objective: monitor immunisation coverage rates, identify missed-dose pressure, and support public health coordination before gaps become outbreak windows

## Architecture

### Backend
- Location: [backend](backend)
- Runtime: FastAPI
- Port: 8000
- Primary endpoints:
  - GET /health
  - GET /api/vaccination-data

### Frontend
- Location: [app](app)
- Runtime: Next.js + React + TypeScript + Tailwind CSS + Recharts + Leaflet
- Port: 3000
- Layout: two-column experience with a dominant map and analytics view plus a compact intelligence sidebar

## Visual Identity

The interface uses the Real Rails DNA palette:

- Background: #021827 (Custom Deep DNA Maritime)
- Surface: #0B1117
- Accent primary: #FBBF24
- Accent secondary: #F59E0B
- Borders: #1F2937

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
- “Why this matters” explanation for regional immunisation intelligence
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

### Backend

From the repository root:

```bash
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

The API will be available at:
- http://127.0.0.1:8000/health
- http://127.0.0.1:8000/docs

### Frontend

From the repository root:

```bash
npm install
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open http://127.0.0.1:3000 to view the dashboard.

## Mock data and fallback

The backend serves structured mock immunisation intelligence data and is designed to fall back to local mock content if the live data layer is unavailable. This keeps the dashboard interactive for demos and walkthroughs.

## Security and guardrails

- Environment-based configuration is preferred for external services
- No hardcoded secrets are used in app logic
- CORS is enabled for local frontend-to-backend communication
- Data schemas are validated with FastAPI/Pydantic

## Project structure

```text
app/                # Next.js dashboard UI
backend/            # FastAPI backend and mock data
screenshots/        # Dashboard screenshots
```

## Next steps

Potential extensions include:
- live data ingestion from public health sources
- richer geographic map overlays
- historical trend forecasting
- expanded cohort and district drill-downs

---

Built with the Real Rails Protocol for public health infrastructure intelligence.

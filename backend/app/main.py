from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict
import json
import os
from pathlib import Path

app = FastAPI(title="Vaccination Intelligence API")

# Read allowed origins from env (comma-separated) — set this on Render
# e.g. CORS_ORIGINS=https://your-frontend.onrender.com
_default_origins = "http://localhost:3000,http://127.0.0.1:3000"
allowed_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", _default_origins).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_FILE = Path(__file__).resolve().parent / "mock_data.json"

class Vaccine(BaseModel):
    name: str
    value: int

class Region(BaseModel):
    id: str
    name: str
    district: str
    coverage: float
    lat: float
    lng: float
    missedDoses: float
    herdThreshold: int
    risk: str
    completionRate: int
    priority: str
    cohortFocus: List[str]
    vaccines: List[Vaccine]
    coverageByYear: Dict[str, float]

class DashboardData(BaseModel):
    title: str
    subtitle: str
    summary: Dict[str, float]
    insight: Dict[str, str]
    regions: List[Region]
    timeline: List[Dict[str, float | str]]
    funnel: List[Dict[str, int | str]]
    cohorts: List[Dict[str, float | str]]
    districts: List[str]
    vaccines: List[str]
    cohortsFilter: List[str]
    years: List[str]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/vaccination-data", response_model=DashboardData)
def vaccination_data():
    with DATA_FILE.open("r", encoding="utf-8") as handle:
        return json.load(handle)


@app.get("/api/regions")
def get_regions():
    """List all regions with summary stats."""
    with DATA_FILE.open("r", encoding="utf-8") as handle:
        data = json.load(handle)
    return {
        "count": len(data["regions"]),
        "regions": [
            {
                "id": r["id"],
                "name": r["name"],
                "district": r["district"],
                "coverage": r["coverage"],
                "risk": r["risk"],
            }
            for r in data["regions"]
        ],
    }


@app.get("/api/regions/{region_id}")
def get_region(region_id: str):
    """Get detailed data for a specific region."""
    with DATA_FILE.open("r", encoding="utf-8") as handle:
        data = json.load(handle)
    region = next((r for r in data["regions"] if r["id"] == region_id), None)
    if not region:
        raise HTTPException(status_code=404, detail=f"Region '{region_id}' not found")
    return region


@app.get("/api/summary")
def get_summary():
    """Get dashboard summary stats."""
    with DATA_FILE.open("r", encoding="utf-8") as handle:
        data = json.load(handle)
    return data["summary"]


@app.get("/api/filters")
def get_filters():
    """Get available filter options (districts, vaccines, cohorts, years)."""
    with DATA_FILE.open("r", encoding="utf-8") as handle:
        data = json.load(handle)
    return {
        "districts": data["districts"],
        "vaccines": data["vaccines"],
        "cohorts": data["cohortsFilter"],
        "years": data["years"],
    }


@app.get("/api/insights")
def get_insights():
    """Get insight and governance information."""
    with DATA_FILE.open("r", encoding="utf-8") as handle:
        data = json.load(handle)
    return data["insight"]


@app.get("/api/timeline")
def get_timeline():
    """Get coverage trend over years."""
    with DATA_FILE.open("r", encoding="utf-8") as handle:
        data = json.load(handle)
    return data["timeline"]


@app.get("/api/funnel")
def get_funnel():
    """Get vaccine completion funnel by dose."""
    with DATA_FILE.open("r", encoding="utf-8") as handle:
        data = json.load(handle)
    return data["funnel"]


@app.get("/api/cohorts")
def get_cohorts():
    """Get catch-up cohort performance data."""
    with DATA_FILE.open("r", encoding="utf-8") as handle:
        data = json.load(handle)
    return data["cohorts"]

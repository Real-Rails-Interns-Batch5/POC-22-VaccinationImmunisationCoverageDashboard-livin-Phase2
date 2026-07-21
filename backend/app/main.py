from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict
import json
from pathlib import Path

app = FastAPI(title="Vaccination Intelligence API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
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

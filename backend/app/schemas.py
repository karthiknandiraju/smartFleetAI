from pydantic import BaseModel, Field
from typing import List, Optional


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1)
    fleet_context: Optional[dict] = None


class ChatResponse(BaseModel):
    answer: str


class RouteRequest(BaseModel):
    vehicle_id: str
    origin: str
    destination: str
    fuel_level: float
    traffic_level: str
    driver_score: float
    maintenance_risk: float


class RouteResponse(BaseModel):
    recommendation: str
    risk_flag: str
    next_action: str


class KPI(BaseModel):
    title: str
    value: str
    trend: str


class DashboardResponse(BaseModel):
    kpis: List[KPI]
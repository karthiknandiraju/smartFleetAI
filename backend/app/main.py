from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.schemas import (
    ChatRequest,
    ChatResponse,
    RouteRequest,
    RouteResponse,
    DashboardResponse,
    KPI,
)
from app.prompts import SYSTEM_PROMPT
from app.llm import ask_ollama


app = FastAPI(title="SmartFleet AI Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for prototype only
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/dashboard", response_model=DashboardResponse)
def get_dashboard():
    return DashboardResponse(
        kpis=[
            KPI(title="Fuel Cost Reduction", value="22%", trend="up"),
            KPI(title="Delivery Time Improvement", value="18%", trend="up"),
            KPI(title="Vehicle Utilization", value="84%", trend="up"),
            KPI(title="Carbon Emissions", value="14%", trend="up"),
        ]
    )


@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    context = req.fleet_context or {}

    user_prompt = f"""
Question:
{req.question}

Fleet context:
{context}

Please answer as SmartFleet AI for a logistics manager to improve vehicle performance and fuel efficiency with optimal routes.

"""

    answer = await ask_ollama(SYSTEM_PROMPT, user_prompt)
    return ChatResponse(answer=answer)


@app.post("/api/route/recommendation", response_model=RouteResponse)
def route_recommendation(req: RouteRequest):
    """
    Simple rule-based PoC endpoint.
    Later, replace with RL or optimization engine output.
    """
    risk_flag = "LOW"
    recommendation = "Proceed with primary route"
    next_action = "Monitor traffic every 15 minutes"

    if req.maintenance_risk > 0.75:
        risk_flag = "HIGH"
        recommendation = "Avoid long-haul assignment and schedule maintenance inspection"
        next_action = "Send vehicle to service center within 24 hours"
    elif req.traffic_level.lower() == "high" and req.fuel_level < 30:
        risk_flag = "MEDIUM"
        recommendation = "Use alternate low-congestion route and refuel at nearest partner station"
        next_action = "Recalculate ETA and notify dispatcher"
    elif req.driver_score < 70:
        risk_flag = "MEDIUM"
        recommendation = "Assign standard route with safety monitoring enabled"
        next_action = "Flag driver coaching review"

    return RouteResponse(
        recommendation=recommendation,
        risk_flag=risk_flag,
        next_action=next_action,
    )
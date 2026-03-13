const API_BASE = "http://127.0.0.1:8000";

export async function fetchDashboard() {
  const res = await fetch(`${API_BASE}/api/dashboard`);
  if (!res.ok) throw new Error("Failed to load dashboard");
  return res.json();
}

export async function askSmartFleet(question) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      question,
      fleet_context: {
        active_vehicles: "",
        average_delivery_delay_minutes: "",
        region: "",
        fuel_spend_trend: ""
      }
    })
  });

  if (!res.ok) throw new Error("Failed to get AI response");
  return res.json();
}

export async function getRouteRecommendation(payload) {
  const res = await fetch(`${API_BASE}/api/route/recommendation`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) throw new Error("Failed to get route recommendation");
  return res.json();
}
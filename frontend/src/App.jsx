import React, { useEffect, useState } from "react";
import { fetchDashboard, askSmartFleet, getRouteRecommendation } from "./api";
import "./styles.css";

function KPIBox({ title, value, trend }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <p className="kpi-value">{value}</p>
      <span className={`trend ${trend}`}>{trend}</span>
    </div>
  );
}

export default function App() {
  const [kpis, setKpis] = useState([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const [routeInput, setRouteInput] = useState({
    vehicle_id: "",
    origin: "",
    destination: "",
    fuel_level: "",
    traffic_level: "",
    driver_score: "",
    maintenance_risk: ""
  });

  const [routeResult, setRouteResult] = useState(null);

  useEffect(() => {
    fetchDashboard()
      .then((data) => setKpis(data.kpis))
      .catch((err) => console.error(err));
  }, []);

  const handleAsk = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer("");

    try {
      const data = await askSmartFleet(question);
      setAnswer(data.answer);
    } catch (err) {
      setAnswer("Error: unable to get AI response.");
    } finally {
      setLoading(false);
    }
  };

  const handleRouteCheck = async () => {
    try {
      const data = await getRouteRecommendation(routeInput);
      setRouteResult(data);
    } catch (err) {
      setRouteResult({
        recommendation: "Error getting recommendation",
        risk_flag: "UNKNOWN",
        next_action: "Check backend"
      });
    }
  };

  const updateRouteInput = (field, value) => {
    setRouteInput((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>SmartFleet AI</h1>
          <p>AI-powered fleet optimization platform</p>
        </div>
        <button className="primary-btn">Live Fleet Status</button>
      </header>

      <section className="grid">
        {kpis.map((kpi, idx) => (
          <KPIBox key={idx} title={kpi.title} value={kpi.value} trend={kpi.trend} />
        ))}
      </section>

      <section className="two-col">
        <div className="card large">
          <h2>AI Fleet Assistant</h2>
          <p>Ask operational questions like delay analysis, fuel reduction, or compliance reporting.</p>

          <textarea
            rows="6"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Please provide below fleet context:
                    - City:
                    - Traffic situation:
                    - Average delivery delay (minutes):
                    - Fuel spend trend: %"
          />

          <button className="primary-btn" onClick={handleAsk} disabled={loading}>
            {loading ? "Thinking..." : "Ask SmartFleet AI"}
          </button>

          <div className="response-box">
            <h3>Assistant Response</h3>
            <pre>{answer || "No response yet."}</pre>
          </div>
        </div>

        <div className="card large">
          <h2>Route Recommendation Demo</h2>

          <div className="form-grid">
            <input
              value={routeInput.vehicle_id}
              onChange={(e) => updateRouteInput("vehicle_id", e.target.value)}
              placeholder="Vehicle ID"
            />
            <input
              value={routeInput.origin}
              onChange={(e) => updateRouteInput("origin", e.target.value)}
              placeholder="Origin"
            />
            <input
              value={routeInput.destination}
              onChange={(e) => updateRouteInput("destination", e.target.value)}
              placeholder="Destination"
            />
            <input
              type="number"
              value={routeInput.fuel_level}
              onChange={(e) => updateRouteInput("fuel_level", Number(e.target.value))}
              placeholder="Fuel level %"
            />
            <select
              value={routeInput.traffic_level}
              onChange={(e) => updateRouteInput("traffic_level", e.target.value)}
                style={{color: routeInput.traffic_level === "" ? "#9ca3af" : "#111827"}}
            >
              <option value="" disabled>
                <span style={{ color: "red" }}>Vehicle Risk</span>
              </option>
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>
            <input
              type="number"
              value={routeInput.driver_score}
              onChange={(e) => updateRouteInput("driver_score", Number(e.target.value))}
              placeholder="Driver score %"
            />
            <input
              type="number"
              step="0.01"
              value={routeInput.maintenance_risk}
              onChange={(e) => updateRouteInput("maintenance_risk", Number(e.target.value))}
              placeholder="Maintenance risk 0 - 1"
            />
          </div>

          <button className="primary-btn" onClick={handleRouteCheck}>
            Generate Recommendation
          </button>
          <div className="response-box">
            <h3>Route Output</h3>

            {!routeResult && <p>No recommendation generated yet.</p>}

            {routeResult && (
              <div className="route-result">

                <div className="result-card">
                  <h4>Recommendation</h4>
                  <p>{routeResult.recommendation}</p>
                </div>

                <div className="result-card">
                  <h4>Risk Level</h4>
                  <p className={`risk ${routeResult.risk_flag.toLowerCase()}`}>
                    {routeResult.risk_flag}
                  </p>
                </div>

                <div className="result-card">
                  <h4>Next Action</h4>
                  <p>{routeResult.next_action}</p>
                </div>

              </div>
            )}
          </div>

        </div>
      </section>
    </div>
  );
}
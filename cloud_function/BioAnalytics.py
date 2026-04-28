"""
Project Annapoorna — BioAnalytics.py (GCP Cloud Function)
==========================================================
Central Intelligence Agency — Batch Fleet Processing

POST /bio_analytics
Body: { "fleet": [ { "id", "crop_type", "temp", "hours" }, ... ] }

Returns: { "results": [ ...per-truck analysis ], "fleet_summary": {...} }
"""
import json, math, functions_framework
from flask import Request

PRODUCE_SPECS = {
    "Tomato":        dict(coeff=1.2, q10=2.5, ref_temp=13, shelf=72,  moisture=False, ethylene=False, weight=2000, co2e=0.87),
    "Mango":         dict(coeff=1.5, q10=2.8, ref_temp=12, shelf=168, moisture=False, ethylene=False, weight=1500, co2e=0.72),
    "Leafy Greens":  dict(coeff=2.0, q10=3.0, ref_temp=2,  shelf=24,  moisture=True,  ethylene=False, weight=800,  co2e=0.45),
    "Grapes":        dict(coeff=1.8, q10=2.6, ref_temp=0,  shelf=240, moisture=True,  ethylene=False, weight=1200, co2e=0.95),
    "Mushrooms":     dict(coeff=2.2, q10=3.2, ref_temp=2,  shelf=12,  moisture=True,  ethylene=False, weight=500,  co2e=2.13),
    "Pomegranate":   dict(coeff=1.3, q10=2.2, ref_temp=5,  shelf=480, moisture=True,  ethylene=False, weight=1800, co2e=0.68),
    "Banana":        dict(coeff=1.6, q10=2.4, ref_temp=14, shelf=120, moisture=False, ethylene=True,  weight=2500, co2e=0.48),
    "Avocado":       dict(coeff=1.4, q10=2.6, ref_temp=7,  shelf=96,  moisture=False, ethylene=True,  weight=1000, co2e=0.85),
    "Onion":         dict(coeff=1.0, q10=2.0, ref_temp=5,  shelf=720, moisture=False, ethylene=False, weight=3000, co2e=0.38),
    "Potato":        dict(coeff=1.1, q10=2.1, ref_temp=4,  shelf=480, moisture=False, ethylene=False, weight=3000, co2e=0.46),
    "Capsicum":      dict(coeff=1.7, q10=2.7, ref_temp=8,  shelf=96,  moisture=False, ethylene=False, weight=1000, co2e=0.81),
    "Cucumber":      dict(coeff=1.9, q10=2.9, ref_temp=10, shelf=48,  moisture=True,  ethylene=False, weight=1200, co2e=0.67),
}

SENSOR_LO, SENSOR_HI = -20, 65
TRANSIT_W = 1.5


def _analyse_truck(t: dict) -> dict:
    crop_type = t.get("crop_type", "")
    temp      = float(t.get("temp", 25))
    hours     = float(t.get("hours", 0))
    truck_id  = t.get("id", "unknown")

    # Sensor fault
    if temp < SENSOR_LO or temp > SENSOR_HI:
        return {"id": truck_id, "sensor_fault": True, "status": "Sensor Maintenance Required", "temperature": temp}

    spec = PRODUCE_SPECS.get(crop_type)
    if not spec:
        return {"id": truck_id, "error": f"Unknown crop_type '{crop_type}'"}

    risk_score   = round(temp * spec["coeff"] + hours * TRANSIT_W, 1)
    rate_factor  = math.pow(spec["q10"], (temp - spec["ref_temp"]) / 10)
    adj_shelf    = spec["shelf"] / max(rate_factor, 0.01)
    remaining    = max(0.0, round(adj_shelf - hours, 1))
    frac_lost    = max(0.0, min(1.0, 1 - remaining / spec["shelf"]))
    co2e_at_risk = round(spec["weight"] * spec["co2e"] * frac_lost, 1)
    ai_conf      = min(97, round(76 + risk_score * 0.22))
    status       = "Stable" if risk_score < 30 else ("Warning" if risk_score <= 70 else "Critical")

    return {
        "id":           truck_id,
        "sensor_fault": False,
        "crop_type":    crop_type,
        "risk_score":   risk_score,
        "status":       status,
        "remaining_shelf_life_h": remaining,
        "co2e_at_risk_kg":        co2e_at_risk,
        "ai_confidence_pct":      ai_conf,
        "alerts": {
            "moisture_risk":      spec["moisture"],
            "ventilation_needed": spec["ethylene"],
        },
    }


@functions_framework.http
def bio_analytics(request: Request):
    hdrs = {
        "Access-Control-Allow-Origin":  "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
    }
    if request.method == "OPTIONS":
        return ("", 204, hdrs)

    payload = request.get_json(force=True, silent=True) or {}
    fleet   = payload.get("fleet", [])

    if not isinstance(fleet, list) or len(fleet) == 0:
        return (json.dumps({"error": "'fleet' must be a non-empty list"}), 400, {**hdrs, "Content-Type":"application/json"})

    results  = [_analyse_truck(t) for t in fleet]
    statuses = [r.get("status") for r in results if not r.get("sensor_fault") and "error" not in r]

    summary = {
        "total":    len(results),
        "stable":   statuses.count("Stable"),
        "warning":  statuses.count("Warning"),
        "critical": statuses.count("Critical"),
        "faults":   sum(1 for r in results if r.get("sensor_fault")),
        "total_co2e_at_risk_kg": round(sum(r.get("co2e_at_risk_kg", 0) for r in results), 1),
    }

    return (json.dumps({"results": results, "fleet_summary": summary}), 200, {**hdrs, "Content-Type":"application/json"})

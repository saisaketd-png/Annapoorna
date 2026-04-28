"""
Project Annapoorna — Central Intelligence Agency (GCP Cloud Function)
====================================================================
Bio-Decay Engine v3 · Q10 Respiration Formula · Moisture & Ethylene Logic

Deploy:
  gcloud functions deploy bio_decay_engine \
    --runtime python311 --trigger-http --allow-unauthenticated \
    --region us-central1 --entry-point bio_decay_engine

POST { "crop_type", "temp", "hours" }  →  Full analysis JSON
"""

import json, math, functions_framework
from flask import Request

# ── Produce dictionary (Biotech-calibrated Q10 constants) ─────────────────
PRODUCE_SPECS = {
    "Tomato":        dict(coeff=1.2, q10=2.5, ref_temp=13, shelf_life=72,  moisture=False, ethylene_blocker=False, weight_kg=2000, co2e=0.87),
    "Mango":         dict(coeff=1.5, q10=2.8, ref_temp=12, shelf_life=168, moisture=False, ethylene_blocker=False, weight_kg=1500, co2e=0.72),
    "Leafy Greens":  dict(coeff=2.0, q10=3.0, ref_temp=2,  shelf_life=24,  moisture=True,  ethylene_blocker=False, weight_kg=800,  co2e=0.45),
    "Grapes":        dict(coeff=1.8, q10=2.6, ref_temp=0,  shelf_life=240, moisture=True,  ethylene_blocker=False, weight_kg=1200, co2e=0.95),
    "Mushrooms":     dict(coeff=2.2, q10=3.2, ref_temp=2,  shelf_life=12,  moisture=True,  ethylene_blocker=False, weight_kg=500,  co2e=2.13),
    "Pomegranate":   dict(coeff=1.3, q10=2.2, ref_temp=5,  shelf_life=480, moisture=True,  ethylene_blocker=False, weight_kg=1800, co2e=0.68),
    "Banana":        dict(coeff=1.6, q10=2.4, ref_temp=14, shelf_life=120, moisture=False, ethylene_blocker=True,  weight_kg=2500, co2e=0.48),
    "Avocado":       dict(coeff=1.4, q10=2.6, ref_temp=7,  shelf_life=96,  moisture=False, ethylene_blocker=True,  weight_kg=1000, co2e=0.85),
}

TRANSIT_WEIGHT      = 1.5
SENSOR_FAULT_LOW    = -20
SENSOR_FAULT_HIGH   = 65


def _risk_score(coeff: float, temp: float, hours: float) -> float:
    return round(temp * coeff + hours * TRANSIT_WEIGHT, 1)


def _q10_shelf_life(spec: dict, temp: float, hours: float) -> float:
    """Remaining shelf life using Q10 respiration constant."""
    rate_factor = math.pow(spec["q10"], (temp - spec["ref_temp"]) / 10)
    adjusted    = spec["shelf_life"] / max(rate_factor, 0.01)
    return max(0.0, round(adjusted - hours, 1))


def _carbon_wasted(spec: dict, temp: float, hours: float) -> float:
    remaining   = _q10_shelf_life(spec, temp, hours)
    frac_lost   = max(0.0, min(1.0, 1 - remaining / spec["shelf_life"]))
    return round(spec["weight_kg"] * spec["co2e"] * frac_lost, 1)


def _ai_confidence(risk_score: float) -> int:
    return min(97, round(76 + risk_score * 0.22))


@functions_framework.http
def bio_decay_engine(request: Request):
    headers = {
        "Access-Control-Allow-Origin":  "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
    }
    if request.method == "OPTIONS":
        return ("", 204, headers)
    if request.method != "POST":
        return (json.dumps({"error": "POST only"}), 405, {**headers, "Content-Type": "application/json"})

    payload    = request.get_json(force=True, silent=True) or {}
    crop_type  = payload.get("crop_type", "")
    temp       = payload.get("temp")
    hours      = payload.get("hours")

    # ── Validate ────────────────────────────────────────────────────────────
    errors = []
    if not crop_type:                              errors.append("'crop_type' required.")
    if crop_type and crop_type not in PRODUCE_SPECS: errors.append(f"Unknown crop_type. Valid: {list(PRODUCE_SPECS)}")
    if temp  is None:                              errors.append("'temp' required.")
    if hours is None:                              errors.append("'hours' required.")
    if temp  is not None and not isinstance(temp,  (int, float)): errors.append("'temp' must be numeric.")
    if hours is not None and not isinstance(hours, (int, float)): errors.append("'hours' must be numeric.")
    if errors:
        return (json.dumps({"errors": errors}), 400, {**headers, "Content-Type": "application/json"})

    temp, hours = float(temp), float(hours)
    spec = PRODUCE_SPECS[crop_type]

    # ── Sensor fault detection ───────────────────────────────────────────────
    if temp < SENSOR_FAULT_LOW or temp > SENSOR_FAULT_HIGH:
        result = {
            "sensor_fault": True,
            "status": "Sensor Maintenance Required",
            "crop_type": crop_type,
            "temperature_reading": temp,
            "message": f"Temperature {temp}°C is physically implausible. Sensor fault detected.",
        }
        return (json.dumps(result), 200, {**headers, "Content-Type": "application/json"})

    # ── Core calculations ────────────────────────────────────────────────────
    risk_score         = _risk_score(spec["coeff"], temp, hours)
    remaining_hours    = _q10_shelf_life(spec, temp, hours)
    co2e_at_risk       = _carbon_wasted(spec, temp, hours)
    ai_conf            = _ai_confidence(risk_score)
    status             = "Stable" if risk_score < 30 else "Warning" if risk_score <= 70 else "Critical"
    frac_lost          = max(0, min(1, 1 - remaining_hours / spec["shelf_life"]))

    result = {
        "sensor_fault":      False,
        "risk_score":        risk_score,
        "status":            status,
        "crop_type":         crop_type,
        "coefficient":       spec["coeff"],
        "temperature":       temp,
        "transit_hours":     hours,
        "breakdown": {
            "temp_component":    round(temp  * spec["coeff"], 2),
            "transit_component": round(hours * TRANSIT_WEIGHT, 2),
        },
        "q10_analysis": {
            "q10_constant":       spec["q10"],
            "reference_temp_c":   spec["ref_temp"],
            "base_shelf_life_h":  spec["shelf_life"],
            "remaining_hours":    remaining_hours,
            "fraction_lost":      round(frac_lost, 3),
        },
        "carbon_impact": {
            "co2e_at_risk_kg":    co2e_at_risk,
            "total_co2e_kg":      round(spec["weight_kg"] * spec["co2e"], 1),
        },
        "ai_prediction": {
            "confidence_pct":     ai_conf,
            "spoils_in_hours":    remaining_hours,
        },
        "alerts": {
            "moisture_sensitive":  spec["moisture"],
            "ethylene_blocker":    spec["ethylene_blocker"],
            "ventilation_needed":  spec["ethylene_blocker"],
        },
        "shipment_meta": {
            "weight_kg":          spec["weight_kg"],
        },
    }
    return (json.dumps(result), 200, {**headers, "Content-Type": "application/json"})

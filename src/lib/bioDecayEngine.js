/**
 * Project Annapoorna — Bio-Decay Engine v3
 * =========================================
 * Q10 Respiration Formula (Biotech calibration):
 *   RemainingShelfLife = BaseShelfLife / Q10^((T_actual - T_ref) / 10)
 *
 * Primary Risk Score (backward-compatible):
 *   RiskScore = (Temperature × CropCoefficient) + (TransitHours × 1.5)
 *
 * Moisture Sensitivity: Grapes, Mushrooms, Pomegranate
 * Ethylene Blockers (Ventilation Alert): Banana, Avocado
 * Sensor Fault: temp < -20°C or > 65°C
 */

export const PRODUCE_SPECS = {
  Tomato:        { coeff:1.2, q10:2.5, refTemp:13, baseShelfLife:72,  moistureSensitive:false, ethyleneBlocker:false, weightKg:2000, co2ePerKg:0.87 },
  Mango:         { coeff:1.5, q10:2.8, refTemp:12, baseShelfLife:168, moistureSensitive:false, ethyleneBlocker:false, weightKg:1500, co2ePerKg:0.72 },
  'Leafy Greens':{ coeff:2.0, q10:3.0, refTemp:2,  baseShelfLife:24,  moistureSensitive:true,  ethyleneBlocker:false, weightKg:800,  co2ePerKg:0.45 },
  Grapes:        { coeff:1.8, q10:2.6, refTemp:0,  baseShelfLife:240, moistureSensitive:true,  ethyleneBlocker:false, weightKg:1200, co2ePerKg:0.95 },
  Mushrooms:     { coeff:2.2, q10:3.2, refTemp:2,  baseShelfLife:12,  moistureSensitive:true,  ethyleneBlocker:false, weightKg:500,  co2ePerKg:2.13 },
  Pomegranate:   { coeff:1.3, q10:2.2, refTemp:5,  baseShelfLife:480, moistureSensitive:true,  ethyleneBlocker:false, weightKg:1800, co2ePerKg:0.68 },
  Banana:        { coeff:1.6, q10:2.4, refTemp:14, baseShelfLife:120, moistureSensitive:false, ethyleneBlocker:true,  weightKg:2500, co2ePerKg:0.48 },
  Avocado:       { coeff:1.4, q10:2.6, refTemp:7,  baseShelfLife:96,  moistureSensitive:false, ethyleneBlocker:true,  weightKg:1000, co2ePerKg:0.85 },
};

export const TRANSIT_WEIGHT = 1.5;

export const SENSOR_FAULT_LOW  = -20;
export const SENSOR_FAULT_HIGH = 65;

/** Detect broken sensor readings */
export function isSensorFault(temperature) {
  return temperature < SENSOR_FAULT_LOW || temperature > SENSOR_FAULT_HIGH;
}

/** Primary risk score (formula-compatible with GCF) */
export function calculateRiskScore(cropType, temperature, transitHours) {
  if (isSensorFault(temperature)) return null; // fault — no score
  const coeff = PRODUCE_SPECS[cropType]?.coeff ?? 1.0;
  return Math.round((temperature * coeff + transitHours * TRANSIT_WEIGHT) * 10) / 10;
}

/** Q10-based remaining shelf life (hours) */
export function remainingShelfLife(cropType, temperature, transitHours) {
  const spec = PRODUCE_SPECS[cropType];
  if (!spec || isSensorFault(temperature)) return null;
  const rateFactor = Math.pow(spec.q10, (temperature - spec.refTemp) / 10);
  const adjusted   = spec.baseShelfLife / Math.max(rateFactor, 0.01);
  return Math.max(0, Math.round((adjusted - transitHours) * 10) / 10);
}

/** Risk level classification */
export function getRiskLevel(score) {
  if (score === null) return { label:'Sensor Fault', color:'#a78bfa', tailwind:'violet' };
  if (score < 30)    return { label:'Stable',       color:'#10b981', tailwind:'emerald' };
  if (score <= 70)   return { label:'Warning',      color:'#f59e0b', tailwind:'amber'  };
  return                    { label:'Critical',     color:'#f43f5e', tailwind:'rose'   };
}

/** AI Spoilage Prediction (Vertex AI simulation) */
export function getAIPrediction(cropType, temperature, transitHours, riskScore) {
  const remaining = remainingShelfLife(cropType, temperature, transitHours);
  if (remaining === null) return null;
  const baseConf  = 76;
  const boost     = riskScore ? Math.min(20, riskScore * 0.22) : 0;
  const confidence = Math.round(baseConf + boost);
  return { confidence, remainingHours: remaining };
}

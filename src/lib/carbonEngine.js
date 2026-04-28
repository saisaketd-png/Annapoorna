import { PRODUCE_SPECS, remainingShelfLife } from './bioDecayEngine';

/**
 * Calculate potential CO2e wasted if the shipment fully spoils.
 * CO2e_wasted = weightKg × co2ePerKg × fractionLost
 * fractionLost = 1 - (remainingLife / baseShelfLife)  clamped [0,1]
 */
export function carbonWasted(cropType, temperature, transitHours) {
  const spec = PRODUCE_SPECS[cropType];
  if (!spec) return 0;
  const remaining = remainingShelfLife(cropType, temperature, transitHours) ?? spec.baseShelfLife;
  const fractionLost = Math.max(0, Math.min(1, 1 - remaining / spec.baseShelfLife));
  return Math.round(spec.weightKg * spec.co2ePerKg * fractionLost * 10) / 10;
}

/** Total potential CO2e of an entire intact shipment */
export function totalCarbonFootprint(cropType) {
  const spec = PRODUCE_SPECS[cropType];
  if (!spec) return 0;
  return Math.round(spec.weightKg * spec.co2ePerKg * 10) / 10;
}

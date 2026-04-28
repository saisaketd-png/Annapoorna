// Mandi (wholesale market) price data — Karnataka agricultural corridor
// Prices in ₹ per kg

export const MANDI_RATES = {
  Tomato:        { primary:{ market:'Bengaluru KR Market',        price:28 }, alt:{ market:'Kolar APMC',         price:25, distKm:45 } },
  Mango:         { primary:{ market:'Bengaluru Electronic City',   price:65 }, alt:{ market:'Hosur Agri Market',  price:58, distKm:30 } },
  'Leafy Greens':{ primary:{ market:'Bengaluru Yeshwanthpur',      price:22 }, alt:{ market:'Kolar APMC',         price:19, distKm:38 } },
  Grapes:        { primary:{ market:'Bengaluru KR Market',         price:85 }, alt:{ market:'Hosur Agri Market',  price:76, distKm:25 } },
  Mushrooms:     { primary:{ market:'Bengaluru Electronic City',   price:120 },alt:{ market:'Malur Cold Market',  price:105, distKm:20 } },
  Pomegranate:   { primary:{ market:'Bengaluru Yeshwanthpur',      price:70 }, alt:{ market:'Kolar APMC',         price:62, distKm:42 } },
  Banana:        { primary:{ market:'Bengaluru KR Market',         price:32 }, alt:{ market:'Hosur Agri Market',  price:28, distKm:28 } },
  Avocado:       { primary:{ market:'Bengaluru Electronic City',   price:180 },alt:{ market:'Malur Cold Market',  price:160, distKm:22 } },
};

/**
 * Compare primary vs alternative market economics.
 * Returns revenue comparison when a shipment is at risk.
 *
 * @param {string} cropType
 * @param {number} weightKg
 * @param {number} decayFraction  0–1 (estimated fraction that will be lost)
 * @returns {{ primaryRevenue, altRevenue, netSaving, altMarket, distKm }}
 */
export function mandiOptimize(cropType, weightKg, decayFraction) {
  const rates = MANDI_RATES[cropType];
  if (!rates) return null;

  const primaryRevenue = rates.primary.price * weightKg * (1 - decayFraction); // partial loss
  const altRevenue     = rates.alt.price    * weightKg;                        // full crop saved
  const netSaving      = Math.round(altRevenue - primaryRevenue);

  return {
    primaryRevenue: Math.round(primaryRevenue),
    altRevenue:     Math.round(altRevenue),
    netSaving,
    altMarket: rates.alt.market,
    distKm:    rates.alt.distKm,
    priceDiff: Math.round(((rates.primary.price - rates.alt.price) / rates.primary.price) * 100),
  };
}

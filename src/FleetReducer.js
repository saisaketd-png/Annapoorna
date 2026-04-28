import { INITIAL_SHIPMENTS } from './data/shipments';
import { calculateRiskScore, isSensorFault } from './lib/bioDecayEngine';

// ── Action types ─────────────────────────────────────────────────────────────
export const A = {
  TICK:            'TICK',
  ADD_SHIPMENT:    'ADD_SHIPMENT',
  SET_LANGUAGE:    'SET_LANGUAGE',
  SET_WEATHER:     'SET_WEATHER',
  OPEN_REROUTE:    'OPEN_REROUTE',
  CONFIRM_REROUTE: 'CONFIRM_REROUTE',
  DISMISS_REROUTE: 'DISMISS_REROUTE',
  TRIGGER_DELAY:   'TRIGGER_DELAY',
};

// ── Cold storage options (Karnataka) ─────────────────────────────────────────
const COLD_STORES = [
  { name: 'Whitefield Cold Chain Hub',    distKm: 12, capacity: '500 MT' },
  { name: 'Hoskote Processing Centre',    distKm: 18, capacity: '320 MT' },
  { name: 'Anekal Agri-Park',            distKm: 24, capacity: '800 MT' },
];

// ── Initial state ─────────────────────────────────────────────────────────────
export const initialState = {
  shipments: INITIAL_SHIPMENTS.map(s => ({
    ...s,
    tempHistory: Array(20).fill(s.temperature),
    signal:      85 + Math.floor(Math.random() * 15),
    battery:     60 + Math.floor(Math.random() * 35),
    trafficDelay: 0,
  })),
  weather:           { temp: 32, condition: 'Partly Cloudy', humidity: 68 },
  weatherMultiplier: 1.0,
  language:          'en',
  rerouting:         null,   // { shipmentId, options }
  elapsed:           0,
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function tickShipment(s, weatherMultiplier) {
  const delta    = (Math.random() - 0.5) * 2 * weatherMultiplier;
  const newTemp  = Math.round((s.temperature + delta) * 10) / 10;
  const newHours = s.transitHours + 5 / 3600;
  const fault    = Math.random() < 0.02 ? true : isSensorFault(newTemp);
  const displayT = fault
    ? (Math.random() < 0.5 ? -25 : 70)
    : newTemp;
  return {
    ...s,
    temperature:  displayT,
    transitHours: newHours,
    sensorFault:  fault,
    signal:       Math.max(10, s.signal  - (Math.random() < 0.1 ? 1 : 0)),
    battery:      Math.max(5,  s.battery - (Math.random() < 0.15 ? 1 : 0)),
    tempHistory:  [...s.tempHistory.slice(-19), displayT],
  };
}

// ── Reducer ───────────────────────────────────────────────────────────────────
export function fleetReducer(state, action) {
  switch (action.type) {
    case A.TICK: {
      const updated = state.shipments.map(s => tickShipment(s, state.weatherMultiplier));
      // Auto-open reroute if a new Critical truck appears and not already rerouting
      const newCritical = updated.find(s => {
        const sc = calculateRiskScore(s.crop, s.temperature, s.transitHours);
        return sc !== null && sc > 70 && !s.rerouteActive && !s.sensorFault;
      });
      return {
        ...state,
        shipments: updated,
        elapsed:   state.elapsed + 5,
        rerouting: (!state.rerouting && newCritical)
          ? { shipmentId: newCritical.id, options: COLD_STORES }
          : state.rerouting,
      };
    }
    case A.ADD_SHIPMENT:
      return {
        ...state,
        shipments: [...state.shipments, {
          ...action.payload,
          tempHistory:  Array(20).fill(action.payload.temperature),
          signal:       95,
          battery:      100,
          trafficDelay: 0,
          rerouteActive: false,
          sensorFault:  false,
        }],
      };
    case A.SET_LANGUAGE:
      return { ...state, language: action.payload };
    case A.SET_WEATHER:
      return {
        ...state,
        weather:           action.payload,
        weatherMultiplier: action.payload.temp > 35 ? 1.15 : 1.0,
      };
    case A.OPEN_REROUTE:
      return { ...state, rerouting: { shipmentId: action.payload, options: COLD_STORES } };
    case A.CONFIRM_REROUTE:
      return {
        ...state,
        rerouting: null,
        shipments: state.shipments.map(s =>
          s.id === action.payload
            ? { ...s, rerouteActive: true, rerouteMarket: action.store }
            : s
        ),
      };
    case A.DISMISS_REROUTE:
      return { ...state, rerouting: null };
    case A.TRIGGER_DELAY:
      return {
        ...state,
        shipments: state.shipments.map(s =>
          s.id === action.payload
            ? { ...s, transitHours: s.transitHours + 0.75, trafficDelay: s.trafficDelay + 0.75 }
            : s
        ),
      };
    default:
      return state;
  }
}

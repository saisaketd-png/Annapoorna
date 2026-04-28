import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Navigation, Thermometer, Clock, Cpu, Brain, Leaf, Wifi, Battery, RotateCcw, CheckCircle } from 'lucide-react';
import { NeumorphicCard, FleetDial, RiskRing, STATUS_COLORS } from '../../NeumorphicComponents';
import TruckCard from '../bento/TruckCard';
import { calculateRiskScore, getRiskLevel, isSensorFault, getAIPrediction, PRODUCE_SPECS } from '../../lib/bioDecayEngine';
import { carbonWasted } from '../../lib/carbonEngine';
import { NEAREST_PROCESSING_UNITS } from '../../data/shipments';
import { A } from '../../FleetReducer';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const LEVEL_COLORS = { Stable:'#10B981', Warning:'#F59E0B', Critical:'#EF4444', 'Sensor Fault':'#8B5CF6' };
const FRUIT_EMOJIS = { Tomato:'🍅',Mango:'🥭','Leafy Greens':'🥬',Grapes:'🍇',Mushrooms:'🍄',Pomegranate:'🍎',Banana:'🍌',Avocado:'🥑',Onion:'🧅',Potato:'🥔',Capsicum:'🫑',Cucumber:'🥒','Sweet Corn':'🌽' };

function makeTruckIcon(level, selected) {
  const c = LEVEL_COLORS[level] ?? '#10B981';
  const ring = selected ? `0 0 0 4px ${c}, 0 6px 20px ${c}88` : `0 6px 18px ${c}66`;
  return L.divIcon({
    className:'',
    html:`<div style="width:40px;height:40px;border-radius:50%;background:${c}22;border:3px solid ${c};box-shadow:${ring};display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer;transition:all .2s">🚛</div>`,
    iconSize:[40,40], iconAnchor:[20,20],
  });
}

function Recenter({ pos }) {
  const map = useMap();
  useEffect(() => { map.setView(pos, 10, { animate:true }); }, [pos, map]);
  return null;
}

/* ── Truck Detail Panel ─────────────────────────────────────────────────── */
function TruckDetailPanel({ shipment, onClose, onReroute }) {
  const fault = shipment.sensorFault || isSensorFault(shipment.temperature);
  const score = fault ? null : calculateRiskScore(shipment.crop, shipment.temperature, shipment.transitHours);
  const { label, color } = getRiskLevel(score);
  const sc   = STATUS_COLORS[label] ?? STATUS_COLORS.Stable;
  const ai   = (!fault && score !== null) ? getAIPrediction(shipment.crop, shipment.temperature, shipment.transitHours, score) : null;
  const co2  = fault ? 0 : carbonWasted(shipment.crop, shipment.temperature, shipment.transitHours);
  const spec = PRODUCE_SPECS[shipment.crop];
  const isCritical = label === 'Critical';
  const emoji = FRUIT_EMOJIS[shipment.crop] ?? '📦';

  const rows = [
    { icon:<Thermometer size={13}/>, label:'Temperature',   value:`${shipment.temperature}°C`,                        color: shipment.temperature > 35 ? '#ef4444' : 'var(--text)' },
    { icon:<Clock size={13}/>,       label:'Transit Time',  value:`${shipment.transitHours.toFixed(2)} hrs`,          color:'var(--text)' },
    { icon:<Leaf size={13}/>,        label:'CO₂e at Risk',  value:`${co2} kg`,                                        color:'#10b981' },
    { icon:<Wifi size={13}/>,        label:'Signal',        value:`${shipment.signal ?? '—'}%`,                       color: (shipment.signal ?? 100) > 50 ? '#10b981' : '#ef4444' },
    { icon:<Battery size={13}/>,     label:'Battery',       value:`${shipment.battery ?? '—'}%`,                      color: (shipment.battery ?? 100) > 30 ? '#10b981' : '#ef4444' },
  ];
  if (spec) rows.push({ icon:<Brain size={13}/>, label:'Base Shelf Life', value:`${spec.baseShelfLife}h`, color:'#6366f1' });

  return (
    <motion.div
      initial={{ x: '110%', opacity: 0 }}
      animate={{ x: 0,      opacity: 1 }}
      exit={{    x: '110%', opacity: 0 }}
      transition={{ type:'spring', stiffness:300, damping:30 }}
      style={{
        position:'absolute', top:0, right:0, bottom:0, width:300,
        zIndex:2000, display:'flex', flexDirection:'column',
        background:'var(--bg-card)',
        boxShadow:'-8px 0 32px rgba(0,0,0,.15), var(--sh-out)',
        borderRadius:'0 16px 16px 0',
        overflowY:'auto',
      }}
    >
      {/* Header */}
      <div style={{ padding:'16px 18px 0', display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <motion.span animate={isCritical ? { scale:[1,1.15,1] } : {}} transition={{ duration:1.5, repeat:Infinity }} style={{ fontSize:38, filter:'drop-shadow(0 4px 8px rgba(0,0,0,.2))' }}>{emoji}</motion.span>
          <div>
            <div style={{ fontWeight:800, fontSize:14, color:'var(--text)' }}>{shipment.truckLabel}</div>
            <div style={{ fontSize:10, color:'var(--text-muted)' }}>{shipment.id}</div>
          </div>
        </div>
        <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', padding:4, borderRadius:8, display:'flex' }}>
          <X size={16}/>
        </button>
      </div>

      {/* Status badge */}
      <div style={{ padding:'10px 18px', flexShrink:0 }}>
        <span style={{ padding:'4px 12px', borderRadius:99, fontSize:11, fontWeight:700, background:`${sc.from}22`, color:sc.text, border:`1px solid ${sc.from}44` }}>
          {label}
        </span>
        {fault && <span style={{ marginLeft:8, fontSize:11, color:'#8b5cf6', fontWeight:600 }}>⚠ Sensor Fault — reading implausible</span>}
      </div>

      {/* Risk Ring + Score */}
      <div className="neu-in" style={{ margin:'0 14px 12px', padding:16, display:'flex', alignItems:'center', gap:16, flexShrink:0 }}>
        <RiskRing score={score ?? 0} size={80} />
        <div>
          <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:4 }}>Risk Score</div>
          <div style={{ fontSize:22, fontWeight:800, color }}>
            {score ?? 'N/A'}
            <span style={{ fontSize:11, fontWeight:400, color:'var(--text-muted)', marginLeft:4 }}>/ 100</span>
          </div>
          {ai && (
            <div style={{ fontSize:10.5, color:sc.text, fontWeight:600, marginTop:4 }}>
              🧠 {ai.confidence}% · {ai.remainingHours}h left
            </div>
          )}
        </div>
      </div>

      {/* Route */}
      <div className="neu-in" style={{ margin:'0 14px 12px', padding:'10px 14px', flexShrink:0 }}>
        <div style={{ fontSize:10, color:'var(--text-muted)', marginBottom:5, letterSpacing:'0.06em', textTransform:'uppercase' }}>Route</div>
        <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:11.5, color:'var(--text)', fontWeight:600 }}>
          <Navigation size={11} color={color} />
          {shipment.origin}
        </div>
        <div style={{ marginLeft:19, borderLeft:`2px dashed ${color}55`, height:14 }} />
        <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:11.5, color:'var(--text)', fontWeight:600, marginLeft:2 }}>
          📍 {shipment.destination}
        </div>
        <div style={{ marginTop:6, fontSize:10.5, color:'var(--text-muted)' }}>Driver: <strong style={{ color:'var(--text)' }}>{shipment.driver}</strong></div>
      </div>

      {/* Metrics grid */}
      <div style={{ margin:'0 14px 12px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, flexShrink:0 }}>
        {rows.map(r => (
          <div key={r.label} className="neu-in" style={{ padding:'9px 11px' }}>
            <div style={{ display:'flex', alignItems:'center', gap:5, color:'var(--text-muted)', fontSize:9.5, marginBottom:4 }}>{r.icon}{r.label}</div>
            <div style={{ fontWeight:800, fontSize:13, color:r.color }}>{r.value}</div>
          </div>
        ))}
      </div>

      {/* Crop bio */}
      {spec && (
        <div className="neu-in" style={{ margin:'0 14px 12px', padding:'10px 14px', flexShrink:0 }}>
          <div style={{ fontSize:10, color:'var(--text-muted)', marginBottom:6, letterSpacing:'0.06em', textTransform:'uppercase' }}>Bio Profile</div>
          <div style={{ display:'flex', gap:12, flexWrap:'wrap', fontSize:11 }}>
            <span>Q₁₀ <strong style={{ color:'var(--text)' }}>{spec.q10}</strong></span>
            <span>Coeff <strong style={{ color:'var(--text)' }}>{spec.coeff}</strong></span>
            <span>Ref <strong style={{ color:'var(--text)' }}>{spec.refTemp}°C</strong></span>
            {spec.moistureSensitive && <span style={{ color:'#7dd3fc' }}>💧 Moisture risk</span>}
            {spec.ethyleneBlocker   && <span style={{ color:'#fde68a' }}>⚡ Ventilation</span>}
          </div>
        </div>
      )}

      {/* Traffic delay + reroute CTAs */}
      <div style={{ padding:'0 14px 18px', display:'flex', flexDirection:'column', gap:8, marginTop:'auto', flexShrink:0 }}>
        {isCritical && !shipment.rerouteActive && (
          <motion.button
            whileTap={{ scale:.96 }}
            onClick={() => onReroute(shipment.id)}
            style={{ width:'100%', padding:'11px 0', borderRadius:12, border:'2px solid #ef4444', background:'rgba(239,68,68,.1)', color:'#ef4444', fontWeight:800, fontSize:12, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:7 }}
          >
            <RotateCcw size={13}/> Auto-Reroute to Nearest Unit
          </motion.button>
        )}
        {shipment.rerouteActive && (
          <div style={{ padding:'9px 12px', borderRadius:10, background:'rgba(16,185,129,.1)', border:'1px solid #10b981', fontSize:11, color:'#10b981', fontWeight:700, display:'flex', alignItems:'center', gap:6 }}>
            <CheckCircle size={13}/> Rerouted → {NEAREST_PROCESSING_UNITS[shipment.id] ?? 'Processing Unit'}
          </div>
        )}
        <motion.button
          whileTap={{ scale:.95 }}
          onClick={onClose}
          className="neu-in"
          style={{ width:'100%', padding:'10px 0', borderRadius:12, border:'none', background:'transparent', color:'var(--text-muted)', fontSize:12, cursor:'pointer', fontWeight:600 }}
        >
          Close Panel
        </motion.button>
      </div>
    </motion.div>
  );
}

/* ── ESG Mini ──────────────────────────────────────────────────────────────── */
function EsgMini({ shipments }) {
  const co2 = shipments.reduce((a,s) => a + carbonWasted(s.crop, s.temperature, s.transitHours), 0);
  const stableCount = shipments.filter(s => {
    if (s.sensorFault) return false;
    const sc = calculateRiskScore(s.crop, s.temperature, s.transitHours);
    return sc !== null && sc < 30;
  }).length;
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:10, height:'100%' }}>
      <div style={{ fontSize:11, fontWeight:700, color:'var(--text-muted)', letterSpacing:'0.06em', textTransform:'uppercase' }}>ESG Snapshot</div>
      {[
        { emoji:'🌱', label:'CO₂ at Risk', value:`${Math.round(co2)} kg`, color:'#ef4444' },
        { emoji:'✅', label:'Stable Trucks', value:`${stableCount}/${shipments.length}`, color:'#10b981' },
      ].map(item => (
        <div key={item.label} className="neu-in" style={{ padding:'12px 14px', display:'flex', alignItems:'center', gap:12 }}>
          <span style={{ fontSize:24 }}>{item.emoji}</span>
          <div>
            <div style={{ fontSize:10, color:'var(--text-muted)' }}>{item.label}</div>
            <div style={{ fontSize:18, fontWeight:800, color:item.color }}>{item.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Main FleetCommand ─────────────────────────────────────────────────────── */
export default function FleetCommand({ state, dispatch, t, isDark }) {
  const { shipments, weatherMultiplier } = state;
  const [selectedId, setSelectedId] = useState(null);
  const mapCenter = [13.18, 78.18];

  const selectedShipment = shipments.find(s => s.id === selectedId) ?? null;

  const healthIndex = (() => {
    const valid = shipments.filter(s => !s.sensorFault && !isSensorFault(s.temperature));
    if (!valid.length) return 50;
    const avg = valid.reduce((a, s) => a + (calculateRiskScore(s.crop, s.temperature, s.transitHours) ?? 50), 0) / valid.length;
    return Math.max(0, Math.min(100, Math.round(100 - avg)));
  })();

  const TILE_URL = isDark
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  return (
    <div style={{ flex:1, minHeight:0, display:'flex', flexDirection:'column', gap:10 }}>
      {/* Row 1 — Map + Dial + ESG */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 220px 220px', gap:10, height:'52%', minHeight:0 }}>

        {/* MAP with overlay detail panel */}
        <NeumorphicCard delay={0} style={{ overflow:'hidden', padding:0, position:'relative' }}>
          {/* Label */}
          <div style={{ position:'absolute', top:12, left:12, zIndex:1000, padding:'6px 13px', borderRadius:10, background:'var(--bg-card)', boxShadow:'var(--sh-out-sm)', fontSize:11, fontWeight:600, color:'var(--text-muted)', display:'flex', alignItems:'center', gap:6 }}>
            📍 Karnataka Agri Corridor
          </div>
          {/* Live badge */}
          <motion.div style={{ position:'absolute', top:12, right:12, zIndex:1000, padding:'6px 12px', borderRadius:10, background:'var(--bg-card)', boxShadow:'var(--sh-out-sm)', fontSize:11, color:'#10b981', fontWeight:700, display:'flex', alignItems:'center', gap:5 }}
            animate={{ boxShadow:['var(--sh-out-sm)','var(--sh-out-sm), 0 0 12px #10b98144','var(--sh-out-sm)'] }} transition={{ duration:2, repeat:Infinity }}>
            <motion.div style={{ width:7, height:7, borderRadius:'50%', background:'#10b981' }} animate={{ opacity:[1,.2,1] }} transition={{ duration:1.2, repeat:Infinity }} />
            LIVE · click a truck
          </motion.div>

          <MapContainer center={mapCenter} zoom={10} style={{ width:'100%', height:'100%' }} zoomControl={false} attributionControl={false}>
            <TileLayer url={TILE_URL} />
            <Recenter pos={mapCenter} />
            {shipments.map(s => {
              const fault = s.sensorFault || isSensorFault(s.temperature);
              const sc    = fault ? null : calculateRiskScore(s.crop, s.temperature, s.transitHours);
              const level = sc === null ? 'Sensor Fault' : sc < 30 ? 'Stable' : sc <= 70 ? 'Warning' : 'Critical';
              return (
                <Marker
                  key={s.id}
                  position={[s.lat, s.lng]}
                  icon={makeTruckIcon(level, selectedId === s.id)}
                  eventHandlers={{ click: () => setSelectedId(prev => prev === s.id ? null : s.id) }}
                />
              );
            })}
          </MapContainer>

          {/* Sliding detail panel — inside the map card */}
          <AnimatePresence>
            {selectedShipment && (
              <TruckDetailPanel
                shipment={selectedShipment}
                onClose={() => setSelectedId(null)}
                onReroute={(id) => dispatch({ type: A.OPEN_REROUTE, payload: id })}
              />
            )}
          </AnimatePresence>
        </NeumorphicCard>

        {/* FLEET DIAL */}
        <NeumorphicCard delay={0.08} style={{ padding:'18px 14px', display:'flex', flexDirection:'column', gap:10 }}>
          <div style={{ fontSize:11, fontWeight:700, color:'var(--text-muted)', letterSpacing:'0.06em', textTransform:'uppercase' }}>Fleet Health</div>
          <FleetDial index={healthIndex} />
          {weatherMultiplier > 1 && (
            <div style={{ padding:'8px 10px', borderRadius:10, background:'rgba(239,68,68,.08)', border:'1px solid rgba(239,68,68,.2)', fontSize:10, color:'#ef4444', fontWeight:600, textAlign:'center' }}>
              🌡 Hot Weather · ×{weatherMultiplier} decay
            </div>
          )}
        </NeumorphicCard>

        {/* ESG MINI */}
        <NeumorphicCard delay={0.16} style={{ padding:'18px 14px' }}>
          <EsgMini shipments={shipments} />
        </NeumorphicCard>
      </div>

      {/* Row 2 — Truck Cards horizontal scroll */}
      <div style={{ fontSize:11, fontWeight:700, color:'var(--text-muted)', letterSpacing:'0.06em', textTransform:'uppercase', flexShrink:0 }}>
        🚛 Live Truck Feed · {shipments.length} active · <span style={{ color:'var(--text-muted)', fontWeight:400 }}>click a card or map pin for details</span>
      </div>
      <div style={{ display:'flex', gap:12, overflowX:'auto', paddingBottom:6, flex:1, alignItems:'flex-start' }}>
        {[...shipments]
          .sort((a,b) => {
            const sa = calculateRiskScore(a.crop, a.temperature, a.transitHours) ?? 999;
            const sb = calculateRiskScore(b.crop, b.temperature, b.transitHours) ?? 999;
            return sb - sa;
          })
          .map((s, i) => (
            <div key={s.id} onClick={() => setSelectedId(prev => prev === s.id ? null : s.id)} style={{ cursor:'pointer' }}>
              <TruckCard shipment={s} dispatch={dispatch} delay={i * 0.07} />
            </div>
          ))
        }
      </div>
    </div>
  );
}

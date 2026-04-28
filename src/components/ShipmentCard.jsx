import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck, Thermometer, Clock, AlertTriangle, CheckCircle,
  RotateCcw, Navigation, TrendingUp, Package, ShieldAlert,
  Cpu, Leaf, Droplets, Wind, Brain,
} from 'lucide-react';
import {
  calculateRiskScore, getRiskLevel, getAIPrediction,
  isSensorFault, PRODUCE_SPECS,
} from '../lib/bioDecayEngine';
import { carbonWasted } from '../lib/carbonEngine';
import { mandiOptimize } from '../data/mandiRates';
import { NEAREST_PROCESSING_UNITS } from '../data/shipments';

// ── tiny helpers ────────────────────────────────────────────────────────────
function Chip({ icon, label, color='#94a3b8' }) {
  return <span style={{ display:'inline-flex',alignItems:'center',gap:4,fontSize:11,color }}>{icon}{label}</span>;
}
function Pill({ icon, value, color }) {
  return (
    <div style={{ display:'flex',alignItems:'center',gap:4,fontSize:11,fontWeight:600,color,background:'rgba(255,255,255,.04)',border:'1px solid rgba(255,255,255,.07)',borderRadius:6,padding:'4px 8px' }}>
      {icon}{value}
    </div>
  );
}
function RiskBadge({ level, color, t }) {
  const icons = { Stable:<CheckCircle size={11}/>, Warning:<AlertTriangle size={11}/>, Critical:<ShieldAlert size={11}/>, 'Sensor Fault':<Cpu size={11}/> };
  const labelMap = { Stable:t.stable, Warning:t.warning, Critical:t.critical, 'Sensor Fault':t.sensorFault };
  return (
    <span style={{ display:'inline-flex',alignItems:'center',gap:4,padding:'2px 10px',borderRadius:999,fontSize:10.5,fontWeight:700,letterSpacing:'0.07em',textTransform:'uppercase',background:`${color}18`,border:`1px solid ${color}`,color }}>
      {icons[level]} {labelMap[level] ?? level}
    </span>
  );
}
function RiskBar({ score }) {
  const pct   = Math.min(100, (score / 100) * 100);
  const color = score < 30 ? '#10b981' : score <= 70 ? '#f59e0b' : '#f43f5e';
  return (
    <div className="risk-bar-track" style={{ marginTop:6 }}>
      <motion.div className="risk-bar-fill"
        initial={{ width:0 }} animate={{ width:`${pct}%` }}
        transition={{ duration:0.8, ease:'easeOut' }}
        style={{ background:color }}
      />
    </div>
  );
}

// ── Main card ────────────────────────────────────────────────────────────────
export default function ShipmentCard({ shipment, onReroute, isLoadingReroute, isSelected, onSelect, t }) {
  const fault = shipment.sensorFault || isSensorFault(shipment.temperature);
  const score = fault ? null : calculateRiskScore(shipment.crop, shipment.temperature, shipment.transitHours);
  const { label, color } = getRiskLevel(score);
  const isCritical = label === 'Critical';
  const spec  = PRODUCE_SPECS[shipment.crop] ?? {};

  const co2  = fault ? 0 : carbonWasted(shipment.crop, shipment.temperature, shipment.transitHours);
  const ai   = fault ? null : getAIPrediction(shipment.crop, shipment.temperature, shipment.transitHours, score);
  const decayFrac = ai ? Math.max(0, Math.min(1, 1 - ai.remainingHours / (spec.baseShelfLife ?? 72))) : 0;
  const mandi= (!fault && (isCritical || label === 'Warning')) ? mandiOptimize(shipment.crop, spec.weightKg ?? 1000, decayFrac) : null;

  return (
    <motion.div
      layout
      initial={{ opacity:0, y:12 }}
      animate={{ opacity:1,  y:0  }}
      transition={{ duration:0.35 }}
      onClick={onSelect}
      className="glass-card"
      style={{
        padding:'16px 18px',cursor:'pointer',
        border:`1px solid ${isSelected ? color : 'rgba(99,102,241,.13)'}`,
        boxShadow: isCritical ? `0 0 24px ${color}35` : isSelected ? `0 0 16px ${color}25` : undefined,
        transition:'border-color .3s,box-shadow .3s',
      }}
    >
      {/* Header */}
      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10 }}>
        <div style={{ display:'flex',alignItems:'center',gap:10 }}>
          <motion.span animate={isCritical ? { scale:[1,1.15,1] } : {}} transition={{ duration:1.4,repeat:Infinity }} style={{ fontSize:22 }}>{shipment.emoji}</motion.span>
          <div>
            <div style={{ fontWeight:700,fontSize:13.5,color:'#e2e8f0' }}>{shipment.truckLabel}</div>
            <div style={{ fontSize:10,color:'#4b5563',marginTop:1 }}>{shipment.id}</div>
          </div>
        </div>
        <RiskBadge level={label} color={color} t={t} />
      </div>

      {/* Chips row */}
      <div style={{ display:'flex',gap:14,marginBottom:10 }}>
        <Chip icon={<Package size={11}/>}  label={shipment.crop} />
        <Chip icon={<Truck size={11}/>}    label={shipment.driver} />
      </div>

      {/* Route */}
      <div style={{ fontSize:10.5,color:'#6b7280',background:'rgba(255,255,255,.025)',borderRadius:7,padding:'5px 9px',marginBottom:10,display:'flex',alignItems:'center',gap:5 }}>
        <Navigation size={9} color="#4b5563"/>
        {shipment.origin} <span style={{ color:'#374151',fontWeight:700 }}>→</span> {shipment.destination}
      </div>

      {/* Sensor fault */}
      {fault && (
        <div style={{ padding:'7px 10px',borderRadius:8,background:'rgba(167,139,250,.1)',border:'1px solid #a78bfa',fontSize:11,color:'#c4b5fd',marginBottom:8,display:'flex',gap:6,alignItems:'center' }}>
          <Cpu size={12}/> {t.sensorFault} — Reading: {shipment.temperature}°C (out of range)
        </div>
      )}

      {!fault && (
        <>
          {/* Metrics */}
          <div style={{ display:'flex',gap:8,flexWrap:'wrap',marginBottom:8 }}>
            <Pill icon={<Thermometer size={11}/>} value={`${shipment.temperature}°C`}      color="#94a3b8"/>
            <Pill icon={<Clock size={11}/>}       value={`${shipment.transitHours.toFixed(1)} hrs`} color="#94a3b8"/>
            <Pill icon={<TrendingUp size={11}/>}  value={`Score: ${score}`}                color={color}/>
            <Pill icon={<Leaf size={11}/>}        value={`${co2} kg CO₂e`}                color="#6ee7b7"/>
          </div>

          {/* Risk bar */}
          <RiskBar score={score} />

          {/* Special alerts */}
          {spec.ethyleneBlocker && (
            <div style={{ marginTop:8,fontSize:10.5,color:'#fde68a',display:'flex',alignItems:'center',gap:5,padding:'5px 8px',borderRadius:7,background:'rgba(251,191,36,.07)',border:'1px solid rgba(251,191,36,.2)' }}>
              <Wind size={11}/> {t.ventilation}
            </div>
          )}
          {spec.moistureSensitive && (
            <div style={{ marginTop:6,fontSize:10.5,color:'#7dd3fc',display:'flex',alignItems:'center',gap:5,padding:'5px 8px',borderRadius:7,background:'rgba(56,189,248,.07)',border:'1px solid rgba(56,189,248,.2)' }}>
              <Droplets size={11}/> {t.moistureRisk}
            </div>
          )}

          {/* AI Prediction */}
          {ai && (
            <div style={{ marginTop:8,padding:'7px 10px',borderRadius:8,background:'rgba(99,102,241,.08)',border:'1px solid rgba(99,102,241,.2)',fontSize:11,color:'#a5b4fc',display:'flex',alignItems:'center',gap:7 }}>
              <Brain size={12}/>
              <span>{t.aiPrediction}: <strong>{ai.confidence}%</strong> {t.confidentLabel} <strong>{ai.remainingHours} {t.hours}</strong></span>
            </div>
          )}

          {/* Mandi optimizer */}
          {mandi && mandi.netSaving > 0 && (
            <div style={{ marginTop:8,padding:'8px 10px',borderRadius:8,background:'rgba(245,158,11,.07)',border:'1px solid rgba(245,158,11,.2)',fontSize:11,color:'#fcd34d' }}>
              💹 {t.mandiOptimizer}: {t.alternativeRoute}<strong>{mandi.altMarket}</strong> ({mandi.distKm}km away) — {t.savingsLabel} ₹{mandi.netSaving.toLocaleString()} · Price {mandi.priceDiff}% lower but <strong>100% crop saved</strong>
            </div>
          )}

          {/* Reroute CTA */}
          {isCritical && !shipment.rerouteActive && (
            <motion.button
              whileHover={{ scale:1.02 }} whileTap={{ scale:0.97 }}
              onClick={e => { e.stopPropagation(); onReroute(shipment.id); }}
              style={{ marginTop:12,width:'100%',padding:'10px 0',borderRadius:10,border:'1.5px solid #f43f5e',background:'rgba(244,63,94,.1)',color:'#fb7185',fontWeight:700,fontSize:12,letterSpacing:'0.05em',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:6 }}
            >
              <RotateCcw size={13}/> {t.autoReroute}
            </motion.button>
          )}

          {shipment.rerouteActive && (
            <div style={{ marginTop:10,padding:'8px 12px',borderRadius:8,background:'rgba(16,185,129,.1)',border:'1px solid #10b981',fontSize:11,color:'#34d399',display:'flex',alignItems:'center',gap:6 }}>
              <CheckCircle size={12}/> {t.rerouteComplete} {NEAREST_PROCESSING_UNITS[shipment.id]}
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}

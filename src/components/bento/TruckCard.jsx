import { motion } from 'framer-motion';
import { Thermometer, Clock, Navigation, Truck } from 'lucide-react';
import { calculateRiskScore, getRiskLevel, isSensorFault, PRODUCE_SPECS, getAIPrediction } from '../../lib/bioDecayEngine';
import { RiskRing, NeumorphicCard, STATUS_COLORS } from '../../NeumorphicComponents';
import { A } from '../../FleetReducer';

const FRUIT_EMOJIS = {
  Tomato:'🍅', Mango:'🥭', 'Leafy Greens':'🥬', Grapes:'🍇',
  Mushrooms:'🍄', Pomegranate:'🍎', Banana:'🍌', Avocado:'🥑',
  Onion:'🧅', Potato:'🥔', Capsicum:'🫑', Cucumber:'🥒', 'Sweet Corn':'🌽',
};

export default function TruckCard({ shipment, dispatch, delay = 0 }) {
  const fault = shipment.sensorFault || isSensorFault(shipment.temperature);
  const score = fault ? null : calculateRiskScore(shipment.crop, shipment.temperature, shipment.transitHours);
  const { label, color } = getRiskLevel(score);
  const isCritical = label === 'Critical';
  const sc    = STATUS_COLORS[label] ?? STATUS_COLORS.Stable;
  const ai    = (!fault && score !== null) ? getAIPrediction(shipment.crop, shipment.temperature, shipment.transitHours, score) : null;
  const emoji = FRUIT_EMOJIS[shipment.crop] ?? '📦';

  return (
    <NeumorphicCard
      critical={isCritical}
      delay={delay}
      style={{ padding: 20, minWidth: 220, maxWidth: 260, display: 'flex', flexDirection: 'column', gap: 14, flexShrink: 0 }}
    >
      {/* Fruit icon + ID */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <motion.div
          animate={isCritical ? { scale:[1,1.12,1] } : {}}
          transition={{ duration:1.6, repeat:Infinity }}
          style={{ fontSize:42, lineHeight:1, filter:'drop-shadow(0 4px 8px rgba(0,0,0,.18))' }}
        >{emoji}</motion.div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:11.5, fontWeight:800, color:'var(--text)' }}>{shipment.truckLabel}</div>
          <div style={{ fontSize:9.5, color:'var(--text-muted)' }}>{shipment.id}</div>
          <div style={{ marginTop:4, padding:'2px 8px', borderRadius:99, background:`${sc.from}22`, color:sc.text, fontSize:9.5, fontWeight:700, display:'inline-block' }}>{label}</div>
        </div>
      </div>

      {/* Risk Ring centered */}
      <div style={{ display:'flex', justifyContent:'center' }}>
        <RiskRing score={score ?? 0} size={90} />
      </div>

      {/* Metrics */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
        {[
          { icon:<Thermometer size={11}/>, label:'Temp',  value:`${shipment.temperature}°C` },
          { icon:<Clock size={11}/>,       label:'Hours', value:`${shipment.transitHours.toFixed(1)}h` },
        ].map(m => (
          <div key={m.label} className="neu-in" style={{ padding:'8px 10px', textAlign:'center' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:4, color:'var(--text-muted)', fontSize:10, marginBottom:3 }}>{m.icon}{m.label}</div>
            <div style={{ fontWeight:800, fontSize:13, color:'var(--text)' }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Route */}
      <div style={{ fontSize:10, color:'var(--text-muted)', display:'flex', alignItems:'center', gap:4 }}>
        <Navigation size={9}/> {shipment.origin.split(' ')[0]} → {shipment.destination.split(' ')[0]}
      </div>

      {/* AI confidence */}
      {ai && (
        <div style={{ fontSize:10, color:sc.text, fontWeight:600 }}>
          🧠 {ai.confidence}% confident · {ai.remainingHours}h remaining
        </div>
      )}

      {/* Rerouted tag */}
      {shipment.rerouteActive && (
        <div style={{ padding:'5px 10px', borderRadius:8, background:'rgba(16,185,129,.12)', color:'#059669', fontSize:10, fontWeight:700 }}>
          ✓ Rerouted
        </div>
      )}

      {/* Delay button */}
      {!fault && (
        <motion.button
          whileTap={{ scale:0.95 }}
          onClick={() => dispatch({ type:A.TRIGGER_DELAY, payload:shipment.id })}
          className="neu-in"
          style={{ border:'none', background:'transparent', padding:'7px 0', borderRadius:10, color:'var(--text-muted)', fontSize:10, cursor:'pointer', fontWeight:600 }}
        >
          ⚠ Simulate Delay
        </motion.button>
      )}
    </NeumorphicCard>
  );
}

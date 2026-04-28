import { motion } from 'framer-motion';
import { MapPin, X, CheckCircle } from 'lucide-react';

export default function RerouteOverlay({ rerouting, shipments, onConfirm, onDismiss, t }) {
  const truck = shipments.find(s => s.id === rerouting.shipmentId);
  if (!truck) return null;

  return (
    <motion.div
      initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
      style={{ position:'fixed', inset:0, background:'rgba(2,6,23,.65)', backdropFilter:'blur(6px)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center' }}
      onClick={onDismiss}
    >
      <motion.div
        initial={{ scale:0.85, y:40 }} animate={{ scale:1, y:0 }} exit={{ scale:0.85, y:40 }}
        transition={{ type:'spring', stiffness:350, damping:30 }}
        onClick={e => e.stopPropagation()}
        style={{ width:460, background:'rgba(15,12,41,.97)', border:'1px solid rgba(244,63,94,.4)', borderRadius:18, padding:28, boxShadow:'0 0 60px rgba(244,63,94,.25)' }}
      >
        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:18 }}>
          <div>
            <div style={{ fontSize:16, fontWeight:800, color:'#e2e8f0', marginBottom:4 }}>🚨 Critical Alert — Auto-Reroute</div>
            <div style={{ fontSize:12, color:'#6b7280' }}>{truck.emoji} {truck.truckLabel} · {truck.crop} · {truck.origin} → {truck.destination}</div>
          </div>
          <button onClick={onDismiss} style={{ background:'none', border:'none', color:'#4b5563', cursor:'pointer', padding:4 }}><X size={18}/></button>
        </div>

        {/* Vertex AI confidence banner */}
        <div style={{ background:'rgba(99,102,241,.1)', border:'1px solid rgba(99,102,241,.3)', borderRadius:10, padding:'10px 14px', marginBottom:18, fontSize:11.5, color:'#a5b4fc' }}>
          🧠 <strong>Vertex AI:</strong> 94% confident cargo will spoil within 8 hours. Immediate reroute recommended.
        </div>

        {/* Cold storage options */}
        <div style={{ fontSize:11, fontWeight:700, color:'#94a3b8', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.07em' }}>3 Nearest Cold Storage Units</div>
        <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:20 }}>
          {rerouting.options.map((opt, i) => (
            <motion.button
              key={i}
              whileHover={{ scale:1.01, background:'rgba(16,185,129,.12)' }}
              whileTap={{ scale:0.99 }}
              onClick={() => onConfirm(rerouting.shipmentId, opt.name)}
              style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 16px', borderRadius:10, border:`1px solid ${i === 0 ? 'rgba(16,185,129,.5)' : 'rgba(99,102,241,.2)'}`, background: i === 0 ? 'rgba(16,185,129,.07)' : 'rgba(99,102,241,.04)', color:'#e2e8f0', cursor:'pointer', textAlign:'left', width:'100%' }}
            >
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <MapPin size={16} color={i === 0 ? '#10b981' : '#6366f1'} />
                <div>
                  <div style={{ fontSize:13, fontWeight:600 }}>{opt.name}</div>
                  <div style={{ fontSize:10.5, color:'#6b7280' }}>Capacity: {opt.capacity}</div>
                </div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:14, fontWeight:800, color: i === 0 ? '#10b981' : '#a5b4fc' }}>{opt.distKm} km</div>
                {i === 0 && <div style={{ fontSize:9, color:'#10b981' }}>NEAREST ⭐</div>}
              </div>
            </motion.button>
          ))}
        </div>

        <button onClick={onDismiss} style={{ width:'100%', padding:'10px 0', borderRadius:10, border:'1px solid rgba(255,255,255,.08)', background:'transparent', color:'#4b5563', cursor:'pointer', fontSize:12 }}>
          Dismiss — Continue to Bengaluru
        </button>
      </motion.div>
    </motion.div>
  );
}

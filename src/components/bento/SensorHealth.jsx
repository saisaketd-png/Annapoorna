import { motion } from 'framer-motion';
import { Wifi, Battery, AlertTriangle } from 'lucide-react';
import { A } from '../../FleetReducer';

function SignalBar({ pct, color }) {
  return (
    <div style={{ display:'flex', gap:1.5, alignItems:'flex-end', height:14 }}>
      {[25, 50, 75, 100].map((threshold, i) => (
        <div key={i} style={{ width:3, height: 4 + i * 3, borderRadius:1, background: pct >= threshold ? color : 'rgba(255,255,255,.1)', transition:'background .5s' }} />
      ))}
    </div>
  );
}

function BatteryBar({ pct }) {
  const color = pct > 50 ? '#10b981' : pct > 25 ? '#f59e0b' : '#f43f5e';
  return (
    <div style={{ display:'flex', alignItems:'center', gap:4 }}>
      <div style={{ width:24, height:10, border:`1.5px solid ${color}`, borderRadius:2, position:'relative', display:'flex', alignItems:'center', padding:1 }}>
        <div style={{ width:`${pct}%`, maxWidth:'100%', height:'100%', background:color, borderRadius:1, transition:'width .8s ease' }} />
        <div style={{ position:'absolute', right:-4, top:'50%', transform:'translateY(-50%)', width:3, height:5, background:color, borderRadius:'0 1px 1px 0' }} />
      </div>
      <span style={{ fontSize:9, color, fontWeight:600 }}>{pct}%</span>
    </div>
  );
}

export default function SensorHealth({ shipments, dispatch, t }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
      <div style={{ fontSize:11, fontWeight:700, color:'#a78bfa', letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:2 }}>IoT Sensor Diagnostics</div>
      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
        {shipments.map(s => {
          const fault = s.sensorFault;
          const sigColor = s.signal > 70 ? '#10b981' : s.signal > 40 ? '#f59e0b' : '#f43f5e';
          return (
            <motion.div key={s.id} whileHover={{ scale:1.02 }} style={{ flex:'1 1 160px', background: fault ? 'rgba(244,63,94,.06)' : 'rgba(255,255,255,.03)', border:`1px solid ${fault ? 'rgba(244,63,94,.3)' : 'rgba(99,102,241,.15)'}`, borderRadius:10, padding:'10px 12px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                <div style={{ fontSize:11.5, fontWeight:700, color:'#e2e8f0' }}>{s.emoji} {s.truckLabel}</div>
                {fault && <AlertTriangle size={12} color="#f43f5e" />}
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontSize:9, color:'#4b5563', marginBottom:3 }}>SIGNAL</div>
                  <SignalBar pct={s.signal} color={sigColor} />
                </div>
                <div>
                  <div style={{ fontSize:9, color:'#4b5563', marginBottom:3 }}>BATTERY</div>
                  <BatteryBar pct={s.battery} />
                </div>
                <div style={{ fontSize:9, color:'#4b5563', textAlign:'center' }}>
                  <div>TEMP</div>
                  <div style={{ fontSize:12, fontWeight:700, color: fault ? '#a78bfa' : '#e2e8f0' }}>{s.temperature}°C</div>
                </div>
              </div>
              <button onClick={() => dispatch({ type: A.TRIGGER_DELAY, payload: s.id })}
                style={{ marginTop:8, fontSize:9, padding:'3px 8px', borderRadius:5, border:'1px solid rgba(245,158,11,.3)', background:'rgba(245,158,11,.07)', color:'#fbbf24', cursor:'pointer', width:'100%' }}>
                ⚠ Simulate Delay
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

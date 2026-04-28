import { useRef, useEffect, useState } from 'react';
import { carbonWasted, totalCarbonFootprint } from '../../lib/carbonEngine';
import { PRODUCE_SPECS } from '../../lib/bioDecayEngine';

function AnimatedNumber({ target, decimals = 0, color = '#10b981' }) {
  const [display, setDisplay] = useState(0);
  const raf = useRef(null);
  useEffect(() => {
    let start = null;
    const duration = 800;
    const from = display;
    const step = (ts) => {
      if (!start) start = ts;
      const prog = Math.min((ts - start) / duration, 1);
      setDisplay(from + (target - from) * prog);
      if (prog < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [target]);
  return <span style={{ fontSize:26, fontWeight:800, color, letterSpacing:'-0.03em' }}>{display.toFixed(decimals)}</span>;
}

export default function ESGCounter({ shipments, t }) {
  const totalCO2   = shipments.reduce((a, s) => a + totalCarbonFootprint(s.crop), 0);
  const wastedCO2  = shipments.reduce((a, s) => a + carbonWasted(s.crop, s.temperature, s.transitHours), 0);
  const savedCO2   = Math.max(0, totalCO2 - wastedCO2);
  const foodSavedKg= shipments.reduce((a, s) => a + (PRODUCE_SPECS[s.crop]?.weightKg ?? 0) * 0.85, 0);

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column' }}>
      <div style={{ fontSize:11, fontWeight:700, color:'#10b981', letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:10 }}>ESG · Carbon Counter</div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, flex:1 }}>
        <div style={{ background:'rgba(16,185,129,.06)', border:'1px solid rgba(16,185,129,.2)', borderRadius:10, padding:'10px 14px' }}>
          <div style={{ fontSize:10, color:'#4b5563', marginBottom:4 }}>CO₂e Saved</div>
          <AnimatedNumber target={Math.round(savedCO2)} color="#10b981" /> <span style={{ fontSize:11, color:'#6b7280' }}>kg</span>
          <div style={{ fontSize:9, color:'#10b981', marginTop:4 }}>🌱 UN SDG 12.3</div>
        </div>
        <div style={{ background:'rgba(244,63,94,.06)', border:'1px solid rgba(244,63,94,.2)', borderRadius:10, padding:'10px 14px' }}>
          <div style={{ fontSize:10, color:'#4b5563', marginBottom:4 }}>CO₂e at Risk</div>
          <AnimatedNumber target={Math.round(wastedCO2)} color="#f43f5e" /> <span style={{ fontSize:11, color:'#6b7280' }}>kg</span>
          <div style={{ fontSize:9, color:'#f43f5e', marginTop:4 }}>⚠ Decay Loss</div>
        </div>
        <div style={{ background:'rgba(99,102,241,.06)', border:'1px solid rgba(99,102,241,.2)', borderRadius:10, padding:'10px 14px', gridColumn:'1/3' }}>
          <div style={{ fontSize:10, color:'#4b5563', marginBottom:4 }}>Food Rescued</div>
          <AnimatedNumber target={Math.round(foodSavedKg / 1000)} decimals={1} color="#818cf8" />
          <span style={{ fontSize:11, color:'#6b7280' }}>  tonnes</span>
        </div>
      </div>
    </div>
  );
}

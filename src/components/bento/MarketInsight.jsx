import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { MANDI_RATES } from '../../data/mandiRates';
import { PRODUCE_SPECS, calculateRiskScore, isSensorFault } from '../../lib/bioDecayEngine';

export default function MarketInsight({ shipments, weatherMultiplier, t }) {
  const atRisk = shipments.filter(s => {
    if (s.sensorFault || isSensorFault(s.temperature)) return false;
    const sc = calculateRiskScore(s.crop, s.temperature, s.transitHours);
    return sc !== null && sc > 30;
  });

  const data = atRisk.slice(0, 4).map(s => {
    const rates = MANDI_RATES[s.crop];
    const spec  = PRODUCE_SPECS[s.crop];
    if (!rates || !spec) return null;
    const primary = rates.primary.price * spec.weightKg / 1000;
    const alt     = rates.alt.price    * spec.weightKg / 1000;
    return { name: s.emoji + ' ' + s.crop.split(' ')[0], primary: Math.round(primary), alt: Math.round(alt) };
  }).filter(Boolean);

  const totalAtRisk = atRisk.reduce((a, s) => {
    const spec  = PRODUCE_SPECS[s.crop];
    const rates = MANDI_RATES[s.crop];
    return a + (spec && rates ? spec.weightKg * rates.primary.price / 1000 : 0);
  }, 0);

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
        <div style={{ fontSize:11, fontWeight:700, color:'#f59e0b', letterSpacing:'0.08em', textTransform:'uppercase' }}>Market Insight</div>
        <div style={{ fontSize:10, color:'#f43f5e', fontWeight:600 }}>₹{Math.round(totalAtRisk / 1000)}K at risk</div>
      </div>
      {data.length === 0
        ? <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, color:'#374151' }}>All cargo within safe parameters ✓</div>
        : <div style={{ flex:1, minHeight:0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} barGap={2}>
                <XAxis dataKey="name" tick={{ fontSize:9, fill:'#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background:'rgba(15,12,41,.95)', border:'1px solid rgba(99,102,241,.3)', borderRadius:8, fontSize:10 }} itemStyle={{ color:'#e2e8f0' }} formatter={v => [`₹${v}K`, '']} />
                <Bar dataKey="primary" name="Bengaluru Price" radius={[4,4,0,0]} fill="#6366f1" />
                <Bar dataKey="alt"     name="Alt Market"      radius={[4,4,0,0]} fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
      }
      <div style={{ fontSize:9.5, color:'#374151', marginTop:4 }}>🟣 Bengaluru · 🟢 Nearest Alt Market</div>
    </div>
  );
}

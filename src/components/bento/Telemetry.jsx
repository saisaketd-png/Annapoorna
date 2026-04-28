import { AreaChart, Area, ResponsiveContainer, Tooltip, YAxis } from 'recharts';
import { calculateRiskScore, isSensorFault } from '../../lib/bioDecayEngine';

export default function Telemetry({ shipments, t }) {
  // Top 3 highest-risk trucks
  const ranked = [...shipments]
    .filter(s => !s.sensorFault && !isSensorFault(s.temperature))
    .sort((a, b) => {
      const sa = calculateRiskScore(a.crop, a.temperature, a.transitHours) ?? 0;
      const sb = calculateRiskScore(b.crop, b.temperature, b.transitHours) ?? 0;
      return sb - sa;
    })
    .slice(0, 3);

  // Build merged sparkline: average temp across top-3 per tick
  const len = Math.max(...ranked.map(s => s.tempHistory?.length ?? 0), 1);
  const sparkData = Array.from({ length: len }, (_, i) => {
    const vals = ranked.map(s => s.tempHistory?.[i] ?? s.temperature);
    return { avg: Math.round((vals.reduce((a, v) => a + v, 0) / vals.length) * 10) / 10 };
  });

  const latest = sparkData[sparkData.length - 1]?.avg ?? 0;
  const color  = latest > 35 ? '#f43f5e' : latest > 28 ? '#f59e0b' : '#10b981';

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:4 }}>
        <div style={{ fontSize:11, fontWeight:700, color:'#6366f1', letterSpacing:'0.08em', textTransform:'uppercase' }}>Real-Time Telemetry</div>
        <span style={{ fontSize:18, fontWeight:800, color }}>{latest}°C</span>
      </div>
      <div style={{ fontSize:10, color:'#4b5563', marginBottom:8 }}>Avg · Top 3 at-risk trucks</div>
      <div style={{ flex:1, minHeight:0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sparkData}>
            <defs>
              <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <YAxis domain={['auto','auto']} hide />
            <Tooltip contentStyle={{ background:'rgba(15,12,41,.95)', border:'1px solid rgba(99,102,241,.3)', borderRadius:8, fontSize:10 }} itemStyle={{ color:'#e2e8f0' }} formatter={v => [`${v}°C`, 'Avg Temp']} />
            <Area type="monotone" dataKey="avg" stroke={color} strokeWidth={2} fill="url(#tempGrad)" dot={false} animationDuration={400} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div style={{ display:'flex', gap:8, marginTop:4 }}>
        {ranked.map(s => (
          <div key={s.id} style={{ flex:1, fontSize:9.5, color:'#64748b', textAlign:'center' }}>
            {s.emoji} {s.truckLabel.replace('Truck ', '')}
            <div style={{ color: '#94a3b8', fontWeight:600 }}>{s.temperature}°C</div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { calculateRiskScore, isSensorFault } from '../../lib/bioDecayEngine';

const COLORS = { Stable:'#10b981', Warning:'#f59e0b', Critical:'#f43f5e', 'Sensor Fault':'#a78bfa' };

export default function FleetHealth({ shipments, t }) {
  const counts = { Stable: 0, Warning: 0, Critical: 0, 'Sensor Fault': 0 };
  shipments.forEach(s => {
    if (s.sensorFault || isSensorFault(s.temperature)) { counts['Sensor Fault']++; return; }
    const sc = calculateRiskScore(s.crop, s.temperature, s.transitHours);
    if (sc < 30) counts.Stable++;
    else if (sc <= 70) counts.Warning++;
    else counts.Critical++;
  });
  const data = Object.entries(counts).filter(([,v]) => v > 0).map(([name, value]) => ({ name, value }));

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column' }}>
      <div style={{ fontSize:11, fontWeight:700, color:'#6366f1', letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:6 }}>{t.fleetHealth}</div>
      <div style={{ flex:1, minHeight:0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius="50%" outerRadius="75%" paddingAngle={3} dataKey="value" animationBegin={0} animationDuration={800}>
              {data.map((d, i) => <Cell key={i} fill={COLORS[d.name]} stroke="transparent" />)}
            </Pie>
            <Tooltip contentStyle={{ background:'rgba(15,12,41,.95)', border:'1px solid rgba(99,102,241,.3)', borderRadius:8, fontSize:11 }} itemStyle={{ color:'#e2e8f0' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div style={{ display:'flex', flexWrap:'wrap', gap:'4px 12px' }}>
        {data.map(d => (
          <div key={d.name} style={{ display:'flex', alignItems:'center', gap:5, fontSize:10.5 }}>
            <div style={{ width:8, height:8, borderRadius:2, background:COLORS[d.name] }} />
            <span style={{ color:'#94a3b8' }}>{d.name}</span>
            <span style={{ color:'#e2e8f0', fontWeight:700 }}>{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

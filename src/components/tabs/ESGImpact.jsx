import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { carbonWasted, totalCarbonFootprint } from '../../lib/carbonEngine';
import { PRODUCE_SPECS } from '../../lib/bioDecayEngine';
import { MANDI_RATES } from '../../data/mandiRates';

export default function ESGImpact({ state, t }) {
  const { shipments } = state;

  const totalCO2    = shipments.reduce((a, s) => a + totalCarbonFootprint(s.crop), 0);
  const wastedCO2   = shipments.reduce((a, s) => a + carbonWasted(s.crop, s.temperature, s.transitHours), 0);
  const savedCO2    = Math.max(0, totalCO2 - wastedCO2);
  const foodSaved   = shipments.reduce((a, s) => a + (PRODUCE_SPECS[s.crop]?.weightKg ?? 0) * 0.88, 0);
  const revenueRescued = shipments.reduce((a, s) => {
    const spec  = PRODUCE_SPECS[s.crop];
    const rates = MANDI_RATES[s.crop];
    return a + (spec && rates ? spec.weightKg * rates.primary.price * 0.1 : 0);
  }, 0);

  const barData = shipments.map(s => ({
    name: s.emoji + ' ' + s.crop.split(' ')[0],
    wasted: Math.round(carbonWasted(s.crop, s.temperature, s.transitHours)),
    total:  Math.round(totalCarbonFootprint(s.crop)),
  }));

  const sdgProgress = Math.min(100, (savedCO2 / Math.max(totalCO2, 1)) * 100);

  return (
    <div style={{ flex:1, minHeight:0, display:'flex', flexDirection:'column', gap:12, overflowY:'auto' }}>
      {/* Hero KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, flexShrink:0 }}>
        {[
          { label:'CO₂e Prevented', value:`${Math.round(savedCO2)} kg`,   color:'#10b981', sub:'Food saved from decay' },
          { label:'CO₂e at Risk',   value:`${Math.round(wastedCO2)} kg`,  color:'#f43f5e', sub:'Potential decay loss' },
          { label:'Food Rescued',   value:`${(foodSaved/1000).toFixed(1)} T`, color:'#818cf8', sub:'Total cargo weight saved' },
          { label:'Revenue Rescued',value:`₹${Math.round(revenueRescued/1000)}K`, color:'#f59e0b', sub:'Estimated market value' },
        ].map(k => (
          <div key={k.label} className="glass-card" style={{ padding:'16px 18px' }}>
            <div style={{ fontSize:22, fontWeight:800, color:k.color, marginBottom:4 }}>{k.value}</div>
            <div style={{ fontSize:12, fontWeight:700, color:'#94a3b8' }}>{k.label}</div>
            <div style={{ fontSize:10, color:'#374151', marginTop:2 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* SDG Progress */}
      <div className="glass-card" style={{ padding:'16px 20px', flexShrink:0 }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
          <div style={{ fontSize:12, fontWeight:700, color:'#e2e8f0' }}>🌍 UN SDG 12.3 Progress — Halving Food Waste</div>
          <span style={{ fontSize:12, fontWeight:800, color:'#10b981' }}>{sdgProgress.toFixed(0)}% of potential loss prevented</span>
        </div>
        <div style={{ background:'rgba(255,255,255,.05)', borderRadius:999, height:8 }}>
          <div style={{ width:`${sdgProgress}%`, height:'100%', background:'linear-gradient(90deg,#6366f1,#10b981)', borderRadius:999, transition:'width 1s ease' }} />
        </div>
        <div style={{ fontSize:10, color:'#374151', marginTop:8 }}>Target: Reduce post-harvest food loss by 50% across the Karnataka agricultural corridor by 2030</div>
      </div>

      {/* Carbon Bar Chart */}
      <div className="glass-card" style={{ flex:1, minHeight:200, padding:20 }}>
        <div style={{ fontSize:12, fontWeight:700, color:'#a5b4fc', marginBottom:14 }}>CO₂e Exposure per Shipment (kg)</div>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={barData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.04)" />
            <XAxis dataKey="name" tick={{ fontSize:10, fill:'#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize:10, fill:'#6b7280' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background:'rgba(15,12,41,.97)', border:'1px solid rgba(99,102,241,.3)', borderRadius:8, fontSize:11 }} itemStyle={{ color:'#e2e8f0' }} formatter={v => [`${v} kg CO₂e`, '']} />
            <Bar dataKey="total"  name="Total Footprint" radius={[4,4,0,0]} fill="#6366f1" fillOpacity={0.4} />
            <Bar dataKey="wasted" name="Currently at Risk" radius={[4,4,0,0]} fill="#f43f5e" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

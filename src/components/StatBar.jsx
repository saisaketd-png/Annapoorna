import { Truck, Thermometer, CheckCircle, AlertTriangle, Zap, Activity } from 'lucide-react';
import FleetDonutChart from './FleetDonutChart';
import { calculateRiskScore, getRiskLevel, isSensorFault } from '../lib/bioDecayEngine';

function KpiCard({ icon, label, value, color }) {
  return (
    <div className="glass-card" style={{ flex:1,padding:'12px 14px',display:'flex',alignItems:'center',gap:10,minWidth:0 }}>
      <div style={{ width:34,height:34,borderRadius:9,background:`${color}18`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>{icon}</div>
      <div style={{ minWidth:0 }}>
        <div style={{ fontSize:17,fontWeight:800,color:'#e2e8f0',lineHeight:1 }}>{value}</div>
        <div style={{ fontSize:9.5,color:'#64748b',letterSpacing:'0.06em',textTransform:'uppercase',marginTop:2,whiteSpace:'nowrap' }}>{label}</div>
      </div>
    </div>
  );
}

export default function StatBar({ shipments, t }) {
  const scores   = shipments.map(s => ({ fault: s.sensorFault || isSensorFault(s.temperature), score: calculateRiskScore(s.crop, s.temperature, s.transitHours) }));
  const stable   = scores.filter(x => !x.fault && x.score < 30).length;
  const warning  = scores.filter(x => !x.fault && x.score >= 30 && x.score <= 70).length;
  const critical = scores.filter(x => !x.fault && x.score > 70).length;
  const faults   = scores.filter(x => x.fault).length;
  const avgTemp  = (shipments.reduce((a,s) => a + s.temperature, 0) / shipments.length).toFixed(1);

  return (
    <div style={{ display:'flex',gap:12,marginBottom:14,alignItems:'stretch' }}>
      {/* Donut */}
      <div className="glass-card" style={{ padding:'12px 18px',display:'flex',alignItems:'center' }}>
        <FleetDonutChart counts={{ stable, warning, critical }} t={t} />
      </div>
      {/* KPIs */}
      <div style={{ flex:1,display:'flex',gap:10 }}>
        <KpiCard icon={<Truck size={15} color="#6366f1"/>}         label={t.activeTrucks} value={shipments.length}          color="#6366f1"/>
        <KpiCard icon={<AlertTriangle size={15} color="#f43f5e"/>} label={t.critical}     value={critical}                  color="#f43f5e"/>
        <KpiCard icon={<Zap size={15} color="#f59e0b"/>}           label={t.warning}      value={warning}                   color="#f59e0b"/>
        <KpiCard icon={<CheckCircle size={15} color="#10b981"/>}   label={t.stable}       value={stable}                    color="#10b981"/>
        <KpiCard icon={<Thermometer size={15} color="#a78bfa"/>}   label={t.avgTemp}      value={`${avgTemp}°C`}            color="#a78bfa"/>
        {faults > 0 && <KpiCard icon={<Activity size={15} color="#f97316"/>} label={t.sensorFault} value={faults} color="#f97316"/>}
      </div>
    </div>
  );
}

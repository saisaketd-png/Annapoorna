// FleetDonutChart.jsx — Pure SVG donut chart
export default function FleetDonutChart({ counts, t }) {
  const { stable = 0, warning = 0, critical = 0 } = counts;
  const total = stable + warning + critical || 1;

  const r = 46, cx = 60, cy = 60;
  const circ = 2 * Math.PI * r;

  const segs = [
    { value: stable,   color: '#10b981', label: t.stable   },
    { value: warning,  color: '#f59e0b', label: t.warning  },
    { value: critical, color: '#f43f5e', label: t.critical },
  ];

  let cum = 0;
  const arcs = segs.map((s) => {
    const pct  = s.value / total;
    const dash = pct * circ;
    const off  = circ * (0.25 - cum); // 0.25 rotates start to top
    cum += pct;
    return { ...s, dash, off };
  });

  return (
    <div style={{ display:'flex', alignItems:'center', gap:16 }}>
      <svg viewBox="0 0 120 120" width={100} height={100} style={{ flexShrink:0 }}>
        {/* track */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={13}/>
        {arcs.map((a, i) => a.value > 0 && (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={a.color} strokeWidth={13}
            strokeDasharray={`${a.dash} ${circ - a.dash}`}
            strokeDashoffset={a.off}
            style={{ transition:'stroke-dasharray 1s ease' }}
          />
        ))}
        <text x={cx} y={cy - 6} textAnchor="middle" fill="#e2e8f0" fontSize="18" fontWeight="800">{stable+warning+critical}</text>
        <text x={cx} y={cy + 10} textAnchor="middle" fill="#64748b" fontSize="7.5" letterSpacing="1">TRUCKS</text>
      </svg>
      {/* Legend */}
      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
        {segs.map(s => (
          <div key={s.label} style={{ display:'flex', alignItems:'center', gap:7, fontSize:11 }}>
            <div style={{ width:8, height:8, borderRadius:2, background:s.color, flexShrink:0 }}/>
            <span style={{ color:'#94a3b8' }}>{s.label}</span>
            <span style={{ fontWeight:700, color:'#e2e8f0', marginLeft:'auto', paddingLeft:8 }}>{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

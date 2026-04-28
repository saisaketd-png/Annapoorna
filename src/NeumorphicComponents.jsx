import { useState } from 'react';
import { motion } from 'framer-motion';

/* ── Theme-aware colour helpers ───────────────────────────────────────────── */
export const STATUS_COLORS = {
  Stable:       { from:'#10B981', to:'#6EE7B7', text:'#059669' },
  Warning:      { from:'#F59E0B', to:'#FBBF24', text:'#D97706' },
  Critical:     { from:'#EF4444', to:'#F87171', text:'#DC2626' },
  'Sensor Fault':{ from:'#8B5CF6', to:'#A78BFA', text:'#7C3AED' },
};

/* ── NeumorphicCard with mouse-tilt ──────────────────────────────────────── */
export function NeumorphicCard({ children, className = '', style = {}, critical = false, delay = 0 }) {
  const [rx, setRx] = useState(0);
  const [ry, setRy] = useState(0);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width  - 0.5;
    const y = (e.clientY - r.top)  / r.height - 0.5;
    setRx(-y * 10); setRy(x * 10);
  };
  const onLeave = () => { setRx(0); setRy(0); };

  return (
    <motion.div
      className={`neu-card ${critical ? 'critical-pulse' : ''} ${className}`}
      style={{ perspective: 900, ...style }}
      initial={{ y: -60, opacity: 0, scale: 0.94 }}
      animate={{ y: 0,   opacity: 1, scale: 1,    rotateX: rx, rotateY: ry }}
      transition={rx || ry
        ? { type: 'spring', stiffness: 260, damping: 28 }
        : { type: 'spring', stiffness: 160, damping: 22, delay }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {children}
    </motion.div>
  );
}

/* ── RiskRing SVG progress ring ──────────────────────────────────────────── */
export function RiskRing({ score, size = 80 }) {
  const sc  = score ?? 0;
  const r   = size / 2 - 9;
  const c   = 2 * Math.PI * r;
  const pct = Math.min(100, sc) / 100;
  const key = sc < 30 ? 'Stable' : sc <= 70 ? 'Warning' : 'Critical';
  const { from, to, text } = STATUS_COLORS[key];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id={`rg-${sc}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%"   stopColor={from} />
          <stop offset="100%" stopColor={to}   />
        </linearGradient>
      </defs>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth={8} />
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke={`url(#rg-${sc})`} strokeWidth={8}
        strokeDasharray={`${pct * c} ${c}`} strokeLinecap="round"
        style={{ transform:'rotate(-90deg)', transformOrigin:'center', transition:'stroke-dasharray .7s ease' }}
      />
      <text x={size/2} y={size/2+1} dominantBaseline="middle" textAnchor="middle"
        fill={text} fontSize={size * 0.2} fontWeight="800" fontFamily="Inter,sans-serif">
        {sc}
      </text>
    </svg>
  );
}

/* ── Fleet Health Dial (SVG gauge) ───────────────────────────────────────── */
export function FleetDial({ index = 75 }) {
  const angle = -130 + (Math.min(100, Math.max(0, index)) / 100) * 260;
  const color = index > 60 ? '#10B981' : index > 30 ? '#F59E0B' : '#EF4444';

  const arcPath = (r, from, to) => {
    const a1 = (from - 90) * Math.PI / 180, a2 = (to - 90) * Math.PI / 180;
    return `M ${100 + r * Math.cos(a1)} ${100 + r * Math.sin(a1)} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${100 + r * Math.cos(a2)} ${100 + r * Math.sin(a2)}`;
  };

  return (
    <svg viewBox="0 0 200 130" width="100%" style={{ maxHeight: 130 }}>
      <path d={arcPath(70, -130, 130)} fill="none" stroke="var(--border)" strokeWidth={12} strokeLinecap="round" />
      <path d={arcPath(70, -130, -130 + (index / 100) * 260)} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" style={{ transition:'d .8s ease' }} />
      <g style={{ transform:`rotate(${angle}deg)`, transformOrigin:'100px 100px', transition:'transform .8s ease' }}>
        <line x1={100} y1={100} x2={100} y2={36} stroke={color} strokeWidth={3.5} strokeLinecap="round" />
        <circle cx={100} cy={100} r={6} fill={color} />
      </g>
      <text x={100} y={115} textAnchor="middle" fill="var(--text)" fontSize={13} fontWeight={700} fontFamily="Inter">{Math.round(index)}%</text>
      <text x={100} y={128} textAnchor="middle" fill="var(--text-muted)" fontSize={9} fontFamily="Inter">FLEET HEALTH</text>
    </svg>
  );
}

/* ── PressedInput (neumorphic inset) ─────────────────────────────────────── */
export function PressedInput({ label, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 7 }}>{label}</div>}
      <input
        className="neu-in"
        style={{ width: '100%', padding: '11px 16px', border: 'none', outline: 'none', background: 'transparent', color: 'var(--text)', fontSize: 13, fontFamily: 'Inter,sans-serif' }}
        {...props}
      />
    </div>
  );
}

export function PressedSelect({ label, children, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 7 }}>{label}</div>}
      <select className="neu-in" style={{ width: '100%', padding: '11px 16px', border: 'none', outline: 'none', background: 'var(--bg-card)', color: 'var(--text)', fontSize: 13, fontFamily: 'Inter,sans-serif', cursor: 'pointer' }} {...props}>{children}</select>
    </div>
  );
}

/* ── NeumorphicButton ────────────────────────────────────────────────────── */
export function NeumorphicButton({ children, onClick, color = '#10B981', style = {} }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96, boxShadow: 'var(--sh-in)' }}
      style={{ padding: '14px 0', width: '100%', borderRadius: 16, border: 'none', background: `linear-gradient(135deg,${color},${color}cc)`, color: '#fff', fontWeight: 800, fontSize: 15, cursor: 'pointer', boxShadow: `var(--sh-out), 0 4px 20px ${color}55`, letterSpacing: '-0.01em', ...style }}
    >
      {children}
    </motion.button>
  );
}

/* ── ThemeToggle (3D sliding switch) ─────────────────────────────────────── */
export function ThemeToggle({ isDark, onToggle }) {
  return (
    <div onClick={onToggle} className="neu-in" style={{ width: 58, height: 30, borderRadius: 15, cursor: 'pointer', position: 'relative', flexShrink: 0, display: 'flex', alignItems: 'center', padding: '0 4px' }}>
      <motion.div
        animate={{ x: isDark ? 28 : 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        style={{ width: 22, height: 22, borderRadius: '50%', background: isDark ? 'linear-gradient(135deg,#6366f1,#a78bfa)' : 'linear-gradient(135deg,#F59E0B,#FBBF24)', boxShadow: '2px 2px 6px rgba(0,0,0,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}
      >
        {isDark ? '🌙' : '☀️'}
      </motion.div>
    </div>
  );
}

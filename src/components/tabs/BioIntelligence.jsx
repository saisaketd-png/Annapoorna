import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, ReferenceLine,
} from 'recharts';
import { PRODUCE_SPECS } from '../../lib/bioDecayEngine';
import { NeumorphicCard } from '../../NeumorphicComponents';

/* ── Constants ───────────────────────────────────────────────────────────── */
const CROP_COLORS = {
  Tomato:'#ef4444', Mango:'#f59e0b', 'Leafy Greens':'#10b981',
  Mushrooms:'#8b5cf6', Banana:'#f97316', Grapes:'#6366f1',
  Avocado:'#14b8a6', Pomegranate:'#ec4899',
};
const FRUIT_EMOJIS = {
  Tomato:'🍅', Mango:'🥭', 'Leafy Greens':'🥬', Mushrooms:'🍄',
  Banana:'🍌', Grapes:'🍇', Avocado:'🥑', Pomegranate:'🍎',
  Onion:'🧅', Potato:'🥔', Capsicum:'🫑', Cucumber:'🥒',
};
const SELECTABLE_CROPS = Object.keys(CROP_COLORS);
const ALL_CROPS = Object.entries(PRODUCE_SPECS);

/* ── Decay curve generator (0–45°C in 1° steps) ─────────────────────────── */
function genCurve(cropKey) {
  const spec = PRODUCE_SPECS[cropKey];
  if (!spec) return [];
  return Array.from({ length: 46 }, (_, i) => {
    const temp = i;
    const rate = Math.pow(spec.q10, (temp - spec.refTemp) / 10);
    return { temp, hours: Math.round(spec.baseShelfLife / Math.max(rate, 0.01)) };
  });
}

/* ── Custom chart tooltip ────────────────────────────────────────────────── */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'var(--bg-card)', boxShadow:'var(--sh-out)', borderRadius:12, padding:'10px 14px', fontSize:12 }}>
      <div style={{ fontWeight:700, color:'var(--text)', marginBottom:6 }}>At {label}°C</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ display:'flex', alignItems:'center', gap:7, marginBottom:3 }}>
          <div style={{ width:8, height:8, borderRadius:2, background:p.color }} />
          <span style={{ color:'var(--text-muted)' }}>{p.dataKey}:</span>
          <span style={{ fontWeight:700, color:'var(--text)' }}>{p.value}h</span>
        </div>
      ))}
    </div>
  );
}

/* ── Shelf-life progress bar ─────────────────────────────────────────────── */
function ShelfBar({ pct, color }) {
  return (
    <div style={{ background:'var(--border)', borderRadius:99, height:6, overflow:'hidden' }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        style={{ height: '100%', background: color, borderRadius: 99 }}
      />
    </div>
  );
}

/* ── Spec badge (moisture / ethylene) ───────────────────────────────────── */
function SpecBadge({ emoji, label, color }) {
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'3px 9px', borderRadius:99, fontSize:10, fontWeight:700, background:`${color}18`, color, border:`1px solid ${color}44` }}>
      {emoji} {label}
    </span>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function BioIntelligence({ state }) {
  const [selected, setSelected] = useState(['Tomato', 'Mango', 'Leafy Greens']);
  const [hoveredCrop, setHoveredCrop] = useState(null);

  const toggle = (crop) =>
    setSelected(prev =>
      prev.includes(crop)
        ? prev.filter(c => c !== crop)
        : [...prev, crop]
    );

  // Build multi-line chart data
  const chartData = Array.from({ length: 46 }, (_, i) => {
    const row = { temp: i };
    selected.forEach(crop => {
      const spec = PRODUCE_SPECS[crop];
      if (!spec) return;
      const rate = Math.pow(spec.q10, (i - spec.refTemp) / 10);
      row[crop] = Math.round(spec.baseShelfLife / Math.max(rate, 0.01));
    });
    return row;
  });

  return (
    <div style={{ flex:1, minHeight:0, display:'flex', flexDirection:'column', gap:12, overflowY:'auto' }}>

      {/* ── Header ── */}
      <NeumorphicCard delay={0} style={{ padding:'16px 22px', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <div style={{ fontSize:17, fontWeight:800, color:'var(--text)', marginBottom:3, display:'flex', alignItems:'center', gap:10 }}>
            🧬 Bio-Intelligence Engine
          </div>
          <div style={{ fontSize:11.5, color:'var(--text-muted)', lineHeight:1.6 }}>
            Q₁₀ respiration-based decay analysis · Biotech-calibrated constants · Karnataka agricultural corridor
          </div>
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center', flexShrink:0 }}>
          {[
            { emoji:'🌡', label:'Temp Sensitive', color:'#ef4444' },
            { emoji:'💧', label:'Moisture Risk',  color:'#7dd3fc' },
            { emoji:'⚡', label:'Ethylene Alert', color:'#fde68a' },
          ].map(b => <SpecBadge key={b.label} {...b} />)}
        </div>
      </NeumorphicCard>

      {/* ── Main 2-column grid ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1.4fr 1fr', gap:12, minHeight:0, flex:1 }}>

        {/* LEFT: Decay chart + crop selector */}
        <div style={{ display:'flex', flexDirection:'column', gap:10, minHeight:0 }}>

          {/* Crop selector chips */}
          <NeumorphicCard delay={0.05} style={{ padding:'14px 18px', flexShrink:0 }}>
            <div style={{ fontSize:11, fontWeight:700, color:'var(--text-muted)', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.07em' }}>
              Select Crops for Decay Curve
            </div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
              {SELECTABLE_CROPS.map(crop => {
                const active = selected.includes(crop);
                const col    = CROP_COLORS[crop];
                return (
                  <motion.button
                    key={crop}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => toggle(crop)}
                    onMouseEnter={() => setHoveredCrop(crop)}
                    onMouseLeave={() => setHoveredCrop(null)}
                    style={{
                      padding: '5px 12px', borderRadius: 99, border: 'none', cursor: 'pointer',
                      fontSize: 11.5, fontWeight: 700, transition: 'all .2s',
                      background: active ? `${col}22` : 'var(--bg-card)',
                      boxShadow: active ? `var(--sh-in)` : 'var(--sh-out-sm)',
                      color: active ? col : 'var(--text-muted)',
                      borderWidth: 1, borderStyle: 'solid',
                      borderColor: active ? `${col}66` : 'transparent',
                    }}
                  >
                    {FRUIT_EMOJIS[crop] ?? '📦'} {crop}
                  </motion.button>
                );
              })}
            </div>
          </NeumorphicCard>

          {/* Decay curve chart */}
          <NeumorphicCard delay={0.1} style={{ padding:'18px 18px 12px', flex:1, minHeight:220, display:'flex', flexDirection:'column' }}>
            <div style={{ marginBottom:14 }}>
              <div style={{ fontSize:13, fontWeight:800, color:'var(--text)', marginBottom:3 }}>
                📉 Shelf Life vs Temperature (Q₁₀ Model)
              </div>
              <div style={{ fontSize:11, color:'var(--text-muted)' }}>
                Hours of shelf life remaining as ambient temperature rises from 0°C to 45°C
              </div>
            </div>
            <div style={{ flex:1, minHeight:0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top:4, right:12, bottom:0, left:0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="temp" tickCount={10}
                    tick={{ fontSize:10, fill:'var(--text-muted)', fontFamily:'Inter' }}
                    tickFormatter={v => `${v}°`}
                    axisLine={false} tickLine={false}
                    label={{ value:'Temperature (°C)', position:'insideBottom', offset:-2, fontSize:10, fill:'var(--text-muted)' }}
                  />
                  <YAxis
                    tick={{ fontSize:10, fill:'var(--text-muted)', fontFamily:'Inter' }}
                    tickFormatter={v => `${v}h`}
                    axisLine={false} tickLine={false} width={40}
                  />
                  <ReferenceLine x={35} stroke="#ef4444" strokeDasharray="4 2" strokeWidth={1.5}
                    label={{ value:'35°C danger', position:'top', fontSize:9, fill:'#ef4444' }} />
                  <Tooltip content={<CustomTooltip />} />
                  {selected.map(crop => (
                    <Line
                      key={crop} type="monotone" dataKey={crop}
                      stroke={CROP_COLORS[crop] ?? '#6366f1'} strokeWidth={hoveredCrop === crop ? 3.5 : 2}
                      dot={false} animationDuration={600}
                      strokeOpacity={hoveredCrop && hoveredCrop !== crop ? 0.25 : 1}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
            {selected.length === 0 && (
              <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-muted)', fontSize:12 }}>
                ← Select at least one crop above
              </div>
            )}
          </NeumorphicCard>
        </div>

        {/* RIGHT: Specs table + live fleet analysis */}
        <div style={{ display:'flex', flexDirection:'column', gap:10, minHeight:0, overflowY:'auto' }}>

          {/* Biotech Specs — card per crop */}
          <NeumorphicCard delay={0.08} style={{ padding:'16px 18px', flexShrink:0 }}>
            <div style={{ fontSize:13, fontWeight:800, color:'var(--text)', marginBottom:12 }}>
              🔬 Produce Biotech Specifications
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {ALL_CROPS.map(([name, s], i) => {
                const col = CROP_COLORS[name] ?? '#6366f1';
                const shelfPct = Math.min(100, (s.baseShelfLife / 500) * 100);
                return (
                  <motion.div
                    key={name}
                    initial={{ opacity:0, x:12 }}
                    animate={{ opacity:1, x:0 }}
                    transition={{ delay: i * 0.04, duration: 0.25 }}
                    className="neu-in"
                    style={{ padding:'10px 14px', display:'flex', alignItems:'center', gap:12 }}
                  >
                    {/* Emoji */}
                    <span style={{ fontSize:22, flexShrink:0 }}>{FRUIT_EMOJIS[name] ?? '📦'}</span>

                    {/* Name + alerts */}
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:4, flexWrap:'wrap' }}>
                        <span style={{ fontWeight:700, fontSize:12, color:'var(--text)' }}>{name}</span>
                        {s.moistureSensitive && <SpecBadge emoji="💧" label="Moisture" color="#38bdf8" />}
                        {s.ethyleneBlocker   && <SpecBadge emoji="⚡" label="Ethylene" color="#fbbf24" />}
                      </div>
                      {/* Shelf life bar */}
                      <ShelfBar pct={shelfPct} color={col} />
                    </div>

                    {/* Stats */}
                    <div style={{ display:'flex', gap:10, flexShrink:0, fontSize:11 }}>
                      <div style={{ textAlign:'center' }}>
                        <div style={{ color:'var(--text-muted)', fontSize:9.5, marginBottom:1 }}>Q₁₀</div>
                        <div style={{ fontWeight:800, color:col }}>{s.q10}</div>
                      </div>
                      <div style={{ textAlign:'center' }}>
                        <div style={{ color:'var(--text-muted)', fontSize:9.5, marginBottom:1 }}>Ref°C</div>
                        <div style={{ fontWeight:700, color:'var(--text)' }}>{s.refTemp}°</div>
                      </div>
                      <div style={{ textAlign:'center' }}>
                        <div style={{ color:'var(--text-muted)', fontSize:9.5, marginBottom:1 }}>Shelf</div>
                        <div style={{ fontWeight:700, color:'var(--text)' }}>{s.baseShelfLife}h</div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </NeumorphicCard>

          {/* Live Fleet Q10 Analysis */}
          <NeumorphicCard delay={0.12} style={{ padding:'16px 18px' }}>
            <div style={{ fontSize:13, fontWeight:800, color:'var(--text)', marginBottom:12 }}>
              🚛 Live Fleet — Q₁₀ Adjusted Shelf Life
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {state.shipments.map((s, i) => {
                const spec = PRODUCE_SPECS[s.crop];
                if (!spec) return null;
                const rateFactor = Math.pow(spec.q10, (s.temperature - spec.refTemp) / 10);
                const adjShelf   = Math.max(0, Math.round(spec.baseShelfLife / Math.max(rateFactor, 0.01) - s.transitHours));
                const pct        = Math.min(100, (adjShelf / spec.baseShelfLife) * 100);
                const col        = pct > 60 ? '#10b981' : pct > 30 ? '#f59e0b' : '#ef4444';
                const urgency    = pct > 60 ? 'Healthy' : pct > 30 ? 'Caution' : 'Urgent';

                return (
                  <motion.div
                    key={s.id}
                    initial={{ opacity:0, y:8 }}
                    animate={{ opacity:1, y:0 }}
                    transition={{ delay: i * 0.06 }}
                    className="neu-in"
                    style={{ padding:'10px 14px' }}
                  >
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:7 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <span style={{ fontSize:18 }}>{s.emoji}</span>
                        <div>
                          <div style={{ fontSize:12, fontWeight:700, color:'var(--text)' }}>{s.truckLabel}</div>
                          <div style={{ fontSize:10, color:'var(--text-muted)' }}>{s.crop} · {s.temperature}°C · {s.transitHours.toFixed(1)}h elapsed</div>
                        </div>
                      </div>
                      <div style={{ textAlign:'right' }}>
                        <div style={{ fontSize:15, fontWeight:800, color:col }}>{adjShelf}h</div>
                        <div style={{ fontSize:9.5, color:col, fontWeight:600 }}>{urgency}</div>
                      </div>
                    </div>
                    <ShelfBar pct={pct} color={col} />
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:9.5, color:'var(--text-muted)', marginTop:4 }}>
                      <span>0h</span>
                      <span style={{ color:col, fontWeight:600 }}>{Math.round(pct)}% shelf life remaining</span>
                      <span>{spec.baseShelfLife}h (base)</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </NeumorphicCard>
        </div>
      </div>
    </div>
  );
}

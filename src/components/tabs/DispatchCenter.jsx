import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, CheckCircle } from 'lucide-react';
import { PRODUCE_SPECS } from '../../lib/bioDecayEngine';
import { PressedInput, PressedSelect, NeumorphicButton, NeumorphicCard } from '../../NeumorphicComponents';
import { A } from '../../FleetReducer';

const ALL_CROPS = ['Tomato','Mango','Leafy Greens','Grapes','Mushrooms','Pomegranate','Banana','Avocado',
  'Onion','Potato','Cauliflower','Brinjal','Okra','Bitter Gourd','Capsicum','Cucumber',
  'Watermelon','Papaya','Guava','Lemon','Orange','Pineapple','Strawberry','Coconut','Sweet Corn'];
const ORIGINS = ['Kolar APMC','Srinivaspur','Bangarpet Cold Store','Gauribidanur','Chikkaballapur','Mysuru APMC','Tumkur APMC','Mandya Agri Hub'];
const DESTS   = ['Bengaluru KR Market','Bengaluru Electronic City Hub','Bengaluru Yeshwanthpur','Hosur Agri Market','Malur Cold Market'];
const EMOJIS  = { Tomato:'🍅',Mango:'🥭','Leafy Greens':'🥬',Grapes:'🍇',Mushrooms:'🍄',Pomegranate:'🍎',Banana:'🍌',Avocado:'🥑',Onion:'🧅',Potato:'🥔',Cauliflower:'🥦',Brinjal:'🍆',Okra:'🌿',Capsicum:'🫑',Cucumber:'🥒',Watermelon:'🍉',Papaya:'🟡',Guava:'🟢',Lemon:'🍋',Orange:'🍊',Pineapple:'🍍',Strawberry:'🍓',Coconut:'🥥','Sweet Corn':'🌽','Bitter Gourd':'🥒' };
const ROUTE_HOURS = { 'Kolar APMC':2.5,'Srinivaspur':3,'Bangarpet Cold Store':2.2,'Gauribidanur':4,'Chikkaballapur':1.8,'Mysuru APMC':3.8,'Tumkur APMC':2.7,'Mandya Agri Hub':3.2 };
const STEPS = ['Identity','Cargo','Route','Launch'];

function StepDots({ step }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:0, marginBottom:24 }}>
      {STEPS.map((label, i) => (
        <div key={i} style={{ display:'flex', alignItems:'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:5 }}>
            <motion.div animate={{ background: i < step ? '#10B981' : i === step ? 'linear-gradient(135deg,#10B981,#6366f1)' : 'var(--bg-card)', boxShadow: i <= step ? '4px 4px 10px rgba(0,0,0,.15),-4px -4px 10px rgba(255,255,255,.5)' : 'var(--sh-in)' }} style={{ width:32, height:32, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, color: i <= step ? '#fff' : 'var(--text-muted)' }}>
              {i < step ? '✓' : i + 1}
            </motion.div>
            <span style={{ fontSize:9.5, color: i === step ? '#10b981' : 'var(--text-muted)', fontWeight: i === step ? 700 : 400, whiteSpace:'nowrap' }}>{label}</span>
          </div>
          {i < STEPS.length - 1 && <div style={{ flex:1, height:2, background: i < step ? '#10b981' : 'var(--border)', margin:'0 6px', marginBottom:20, borderRadius:99 }} />}
        </div>
      ))}
    </div>
  );
}

export default function DispatchCenter({ state, dispatch }) {
  const [step, setStep]     = useState(0);
  const [launched, setLaunch]= useState(false);
  const [cropQ, setCropQ]   = useState('');
  const [form, setForm]     = useState({ truckId:'', driver:'', crop:'Mango', weight:1500, origin:'Kolar APMC', dest:'Bengaluru KR Market', temp:24 });
  const upd = (k, v) => setForm(f => ({ ...f, [k]:v }));

  const spec    = PRODUCE_SPECS[form.crop];
  const estH    = ROUTE_HOURS[form.origin] ?? 2.5;
  const crops   = ALL_CROPS.filter(c => c.toLowerCase().includes(cropQ.toLowerCase()));

  const doLaunch = () => {
    dispatch({ type:A.ADD_SHIPMENT, payload: {
      id:`KA-${form.crop.slice(0,2).toUpperCase()}-${Date.now().toString().slice(-4)}`,
      truckLabel:`Truck ${form.truckId || 'New'}`, crop:form.crop, driver:form.driver,
      origin:form.origin, destination:form.dest, temperature:form.temp, transitHours:0,
      lat:13.1 + Math.random()*.4, lng:78.1 + Math.random()*.3,
      emoji:EMOJIS[form.crop] ?? '📦',
    }});
    setLaunch(true);
    setTimeout(() => { setLaunch(false); setStep(0); }, 3000);
  };

  return (
    <div style={{ flex:1, minHeight:0, display:'flex', gap:16 }}>
      {/* Form */}
      <NeumorphicCard delay={0} style={{ flex:'0 0 500px', padding:28, display:'flex', flexDirection:'column', overflowY:'auto' }}>
        <div style={{ fontSize:16, fontWeight:800, color:'var(--text)', marginBottom:4 }}>Dispatch New Shipment</div>
        <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:22 }}>Launch a real-time monitoring session.</div>
        <StepDots step={step} />

        <AnimatePresence mode="wait">
          {launched ? (
            <motion.div key="ok" initial={{ scale:.9,opacity:0 }} animate={{ scale:1,opacity:1 }} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:14 }}>
              <motion.div animate={{ scale:[1,1.12,1] }} transition={{ duration:.5, repeat:3 }} style={{ width:70, height:70, borderRadius:'50%', background:'rgba(16,185,129,.12)', boxShadow:'var(--sh-out)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:32 }}>✅</motion.div>
              <div style={{ fontSize:16, fontWeight:800, color:'#10b981' }}>Shipment Launched!</div>
              <div style={{ fontSize:12, color:'var(--text-muted)', textAlign:'center' }}>Bio-Decay Engine is now tracking {EMOJIS[form.crop]} {form.crop}.</div>
            </motion.div>
          ) : (
            <motion.div key={step} initial={{ opacity:0,x:20 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:-20 }} transition={{ duration:.18 }} style={{ flex:1 }}>
              {step===0 && <>
                <PressedInput label="Truck ID" placeholder="e.g. TK-007" value={form.truckId} onChange={e=>upd('truckId',e.target.value)} />
                <PressedInput label="Driver Name" placeholder="Full name" value={form.driver} onChange={e=>upd('driver',e.target.value)} />
                <PressedInput label="Starting Temperature (°C)" type="number" value={form.temp} onChange={e=>upd('temp',+e.target.value)} />
              </>}
              {step===1 && <>
                <PressedInput label="Search Crop" placeholder="Type to filter…" value={cropQ} onChange={e=>setCropQ(e.target.value)} />
                <div style={{ display:'flex', flexWrap:'wrap', gap:6, maxHeight:180, overflowY:'auto', marginBottom:14 }}>
                  {crops.map(c => (
                    <motion.button key={c} whileTap={{ scale:.95 }} onClick={()=>upd('crop',c)} style={{ padding:'6px 12px', borderRadius:10, border:'none', cursor:'pointer', fontSize:12, fontWeight:600, background:form.crop===c?'linear-gradient(135deg,#10b981,#6366f1)':'var(--bg-card)', boxShadow:form.crop===c?'4px 4px 10px rgba(16,185,129,.3),-2px -2px 8px rgba(255,255,255,.8)':'var(--sh-out-sm)', color:form.crop===c?'#fff':'var(--text-muted)', transition:'all .2s' }}>
                      {EMOJIS[c]??'📦'} {c}
                    </motion.button>
                  ))}
                </div>
                {spec && <div className="neu-in" style={{ padding:'10px 14px', fontSize:11.5, color:'#10b981', fontWeight:600 }}>🧬 {form.crop} · Q₁₀={spec.q10} · Shelf={spec.baseShelfLife}h</div>}
                <PressedInput label="Weight (kg)" type="number" value={form.weight} onChange={e=>upd('weight',+e.target.value)} style={{ marginTop:12 }} />
              </>}
              {step===2 && <>
                <PressedSelect label="Origin" value={form.origin} onChange={e=>upd('origin',e.target.value)}>
                  {ORIGINS.map(o=><option key={o}>{o}</option>)}
                </PressedSelect>
                <PressedSelect label="Destination" value={form.dest} onChange={e=>upd('dest',e.target.value)}>
                  {DESTS.map(d=><option key={d}>{d}</option>)}
                </PressedSelect>
                <div className="neu-in" style={{ padding:'12px 16px', fontSize:12, color:'var(--text-muted)' }}>
                  ⏱ Est. <strong style={{ color:'var(--text)' }}>{estH}h</strong> transit · Shelf life: <strong style={{ color:'var(--text)' }}>{spec?.baseShelfLife ?? 72}h</strong>
                </div>
              </>}
              {step===3 && <>
                <div className="neu-in" style={{ padding:16, fontSize:12, color:'var(--text-muted)', lineHeight:2, marginBottom:16 }}>
                  <div>🚛 <strong style={{ color:'var(--text)' }}>{form.truckId||'—'}</strong> · {form.driver||'—'}</div>
                  <div>{EMOJIS[form.crop]} <strong style={{ color:'var(--text)' }}>{form.crop}</strong> · {form.weight} kg</div>
                  <div>📍 {form.origin} → {form.dest}</div>
                  <div>🌡 {form.temp}°C · ⏱ Est {estH}h</div>
                </div>
                <NeumorphicButton onClick={doLaunch} color="#10B981">🚀 Launch Monitoring Session</NeumorphicButton>
              </>}
            </motion.div>
          )}
        </AnimatePresence>

        {!launched && (
          <div style={{ display:'flex', gap:10, marginTop:16, flexShrink:0 }}>
            {step > 0 && <NeumorphicButton onClick={()=>setStep(s=>s-1)} color="#64748b" style={{ flex:1 }}>← Back</NeumorphicButton>}
            {step < 3 && <NeumorphicButton onClick={()=>setStep(s=>s+1)} color="#6366f1" style={{ flex:2 }}>Next →</NeumorphicButton>}
          </div>
        )}
      </NeumorphicCard>

      {/* Fleet sidebar */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', gap:10, overflowY:'auto' }}>
        <div style={{ fontSize:12, fontWeight:700, color:'var(--text)' }}>Active Fleet ({state.shipments.length})</div>
        {state.shipments.map((s,i) => (
          <NeumorphicCard key={s.id} delay={i*.05} style={{ padding:'12px 16px', display:'flex', alignItems:'center', gap:12 }}>
            <span style={{ fontSize:24 }}>{EMOJIS[s.crop]??'📦'}</span>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:12, fontWeight:700, color:'var(--text)' }}>{s.truckLabel}</div>
              <div style={{ fontSize:10, color:'var(--text-muted)' }}>{s.crop} · {s.driver}</div>
            </div>
            <div style={{ textAlign:'right', fontSize:11, color:'var(--text-muted)' }}>
              <div>{s.temperature}°C</div><div>{s.transitHours.toFixed(1)}h</div>
            </div>
          </NeumorphicCard>
        ))}
      </div>
    </div>
  );
}

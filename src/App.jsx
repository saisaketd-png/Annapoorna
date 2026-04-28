import { useReducer, useEffect, useState, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Monitor, Truck, Microscope, Leaf, Radio } from 'lucide-react';
import { fleetReducer, initialState, A } from './FleetReducer';
import { TRANSLATIONS, LANGUAGES } from './lib/translations';
import { PRODUCE_SPECS } from './lib/bioDecayEngine';
import { ThemeToggle } from './NeumorphicComponents';
import RerouteOverlay from './components/RerouteOverlay';

const FleetCommand    = lazy(() => import('./components/tabs/FleetCommand'));
const DispatchCenter  = lazy(() => import('./components/tabs/DispatchCenter'));
const BioIntelligence = lazy(() => import('./components/tabs/BioIntelligence'));
const ESGImpact       = lazy(() => import('./components/tabs/ESGImpact'));

const TABS = [
  { id:'fleet',    label:'Fleet Command',    Icon:Monitor   },
  { id:'dispatch', label:'Dispatch Center',  Icon:Truck     },
  { id:'bio',      label:'Bio-Intelligence', Icon:Microscope},
  { id:'esg',      label:'ESG & Impact',     Icon:Leaf      },
];

function mockWeather() {
  const t = 29 + Math.floor(Math.random() * 12);
  return { temp: t, condition: ['Clear','Partly Cloudy','Haze','Hot'][Math.floor(Math.random()*4)] };
}

export default function App() {
  const [state, dispatch] = useReducer(fleetReducer, initialState);
  const [activeTab, setActiveTab] = useState('fleet');
  const [langIdx,   setLangIdx]   = useState(0);
  const [isDark,    setIsDark]    = useState(false);
  const [weather,   setWeather]   = useState(mockWeather());
  const t = TRANSLATIONS[LANGUAGES[langIdx]];

  /* Apply theme to root */
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  /* Simulation tick */
  useEffect(() => {
    const iv = setInterval(() => dispatch({ type: A.TICK }), 5000);
    return () => clearInterval(iv);
  }, []);

  /* Weather refresh */
  useEffect(() => {
    const iv = setInterval(() => {
      const w = mockWeather();
      setWeather(w);
      dispatch({ type: A.SET_WEATHER, payload: w });
    }, 90000);
    return () => clearInterval(iv);
  }, []);

  const critCount = state.shipments.filter(s => {
    if (s.sensorFault) return false;
    return s.temperature * (PRODUCE_SPECS[s.crop]?.coeff ?? 1) + s.transitHours * 1.5 > 70;
  }).length;

  const tabBg   = isDark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.04)';
  const activeBg= isDark ? '#262a42' : '#fff';

  return (
    <div style={{ height:'100vh', display:'flex', flexDirection:'column', background:'var(--bg)', padding:12, gap:10, overflow:'hidden' }}>
      {/* Navbar */}
      <div className="neu-card" style={{ padding:'10px 20px', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <motion.div animate={{ boxShadow:['0 0 0px #10b981','0 0 20px #10b981','0 0 0px #10b981'] }} transition={{ duration:3, repeat:Infinity }} style={{ width:40, height:40, borderRadius:12, background:'linear-gradient(135deg,#10b981,#6366f1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>🌿</motion.div>
          <div>
            <div style={{ fontWeight:800, fontSize:17, color:'var(--text)', letterSpacing:'-0.02em' }}>Project Annapoorna</div>
            <div style={{ fontSize:10, color:'var(--text-muted)' }}>Enterprise · SDG 12.3 · Karnataka</div>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          {weather.temp > 35 && (
            <motion.div animate={{ opacity:[1,.6,1] }} transition={{ duration:1.4, repeat:Infinity }} style={{ padding:'5px 12px', borderRadius:99, background:'rgba(239,68,68,.1)', border:'1px solid #ef4444', color:'#ef4444', fontSize:11, fontWeight:700 }}>
              🌡 {weather.temp}°C — Decay +15%
            </motion.div>
          )}
          {critCount > 0 && (
            <div style={{ padding:'5px 12px', borderRadius:99, background:'rgba(239,68,68,.1)', border:'1px solid rgba(239,68,68,.3)', color:'#ef4444', fontSize:11, fontWeight:700 }}>
              🚨 {critCount} Critical
            </div>
          )}
          <button onClick={() => setLangIdx(i => (i+1) % LANGUAGES.length)} className="neu-card-sm" style={{ padding:'6px 12px', border:'none', cursor:'pointer', color:'var(--text-muted)', fontSize:11, fontWeight:700, background:'var(--bg-card)' }}>
            🌐 {t.lang}
          </button>
          <ThemeToggle isDark={isDark} onToggle={() => setIsDark(d => !d)} />
          <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:'var(--text-muted)' }}>
            <Radio size={12} color="#10b981" />
            <span style={{ color:'#10b981', fontWeight:600 }}>LIVE</span> · T+{state.elapsed}s
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="neu-card" style={{ padding:'4px 6px', display:'flex', alignItems:'center', gap:4, flexShrink:0 }}>
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button key={id} onClick={() => setActiveTab(id)} style={{ position:'relative', display:'flex', alignItems:'center', gap:7, padding:'8px 18px', borderRadius:12, border:'none', background: active ? activeBg : 'transparent', boxShadow: active ? 'var(--sh-out-sm)' : 'none', color: active ? 'var(--text)' : 'var(--text-muted)', fontWeight: active ? 700 : 500, fontSize:12.5, cursor:'pointer', transition:'all .2s', whiteSpace:'nowrap' }}>
              <Icon size={14} color={active ? '#10b981' : 'var(--text-muted)'} />
              {label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div style={{ flex:1, minHeight:0, display:'flex', flexDirection:'column' }}>
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-6 }} transition={{ duration:.2 }} style={{ flex:1, minHeight:0, display:'flex', flexDirection:'column' }}>
            <Suspense fallback={<div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-muted)', fontSize:13 }}>Loading…</div>}>
              {activeTab === 'fleet'    && <FleetCommand    state={state} dispatch={dispatch} t={t} isDark={isDark} />}
              {activeTab === 'dispatch' && <DispatchCenter  state={state} dispatch={dispatch} t={t} />}
              {activeTab === 'bio'      && <BioIntelligence state={state} t={t} />}
              {activeTab === 'esg'      && <ESGImpact       state={state} t={t} />}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {state.rerouting && (
          <RerouteOverlay rerouting={state.rerouting} shipments={state.shipments}
            onConfirm={(id, store) => dispatch({ type:A.CONFIRM_REROUTE, payload:id, store })}
            onDismiss={() => dispatch({ type:A.DISMISS_REROUTE })} t={t} />
        )}
      </AnimatePresence>
    </div>
  );
}

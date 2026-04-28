import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { motion } from 'framer-motion';
import L from 'leaflet';
import { Navigation, RotateCcw } from 'lucide-react';
import { calculateRiskScore, getRiskLevel, isSensorFault } from '../../lib/bioDecayEngine';
import { A } from '../../FleetReducer';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const LEVEL_COLORS = {
  Stable:       { bg: 'rgba(16,185,129,.18)', border: '#10b981' },
  Warning:      { bg: 'rgba(245,158,11,.18)', border: '#f59e0b' },
  Critical:     { bg: 'rgba(244,63,94,.18)',  border: '#f43f5e' },
  'Sensor Fault':{ bg: 'rgba(167,139,250,.18)',border: '#a78bfa' },
};

function makeTruckIcon(level) {
  const c = LEVEL_COLORS[level] ?? LEVEL_COLORS.Stable;
  return L.divIcon({
    className: '',
    html: `<div style="width:42px;height:42px;border-radius:50%;background:${c.bg};border:2.5px solid ${c.border};box-shadow:0 0 14px ${c.border};display:flex;align-items:center;justify-content:center;font-size:20px;backdrop-filter:blur(8px)">🚛</div>`,
    iconSize: [42, 42], iconAnchor: [21, 21], popupAnchor: [0, -24],
  });
}

function Recenter({ pos }) {
  const map = useMap();
  useEffect(() => { map.setView(pos, 10, { animate: true }); }, [pos, map]);
  return null;
}

export default function LiveMap({ shipments, dispatch, t }) {
  const center = [13.18, 78.18];

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Label */}
      <div style={{ position:'absolute', top:12, left:12, zIndex:1000, display:'flex', alignItems:'center', gap:7, background:'rgba(2,6,23,.85)', backdropFilter:'blur(10px)', border:'1px solid rgba(99,102,241,.2)', borderRadius:10, padding:'6px 13px' }}>
        <Navigation size={12} color="#6366f1" />
        <span style={{ fontSize:11.5, fontWeight:600, color:'#94a3b8' }}>Karnataka Agri Corridor</span>
      </div>

      {/* Framer Motion live-stream badge */}
      <motion.div
        style={{ position:'absolute', top:12, right:12, zIndex:1000, display:'flex', alignItems:'center', gap:6, background:'rgba(2,6,23,.85)', backdropFilter:'blur(10px)', border:'1px solid rgba(16,185,129,.25)', borderRadius:10, padding:'6px 12px', fontSize:11, color:'#10b981', fontWeight:700 }}
        animate={{ borderColor: ['rgba(16,185,129,.25)','rgba(16,185,129,.7)','rgba(16,185,129,.25)'] }}
        transition={{ duration:2, repeat:Infinity }}
      >
        <motion.div style={{ width:7, height:7, borderRadius:'50%', background:'#10b981' }} animate={{ opacity:[1,.2,1] }} transition={{ duration:1.2, repeat:Infinity }} />
        LIVE STREAM
      </motion.div>

      <MapContainer center={center} zoom={10} style={{ width:'100%', height:'100%' }} zoomControl={false}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
        <Recenter pos={center} />
        {shipments.map(s => {
          const fault = s.sensorFault || isSensorFault(s.temperature);
          const score = fault ? null : calculateRiskScore(s.crop, s.temperature, s.transitHours);
          const { label, color } = getRiskLevel(score);
          return (
            <Marker key={s.id} position={[s.lat, s.lng]} icon={makeTruckIcon(label)}>
              <Popup>
                <div style={{ fontFamily:'Inter,sans-serif', minWidth:190 }}>
                  <div style={{ fontWeight:700, fontSize:13, marginBottom:4 }}>{s.emoji} {s.truckLabel}</div>
                  <div style={{ fontSize:11, color:'#6b7280', marginBottom:6 }}>{s.origin} → {s.destination}</div>
                  <div style={{ fontSize:12, color, marginBottom:4 }}>{fault ? '⚠ Sensor Fault' : `Score: ${score} · ${label}`}</div>
                  <div style={{ fontSize:11, color:'#6b7280' }}>🌡 {s.temperature}°C · ⏱ {s.transitHours.toFixed(1)} hrs · 📶 {s.signal}%</div>
                  {!fault && score > 30 && (
                    <button
                      onClick={() => dispatch({ type: A.TRIGGER_DELAY, payload: s.id })}
                      style={{ marginTop:8, fontSize:10, padding:'4px 10px', borderRadius:6, border:'1px solid #f59e0b', background:'rgba(245,158,11,.1)', color:'#fbbf24', cursor:'pointer' }}
                    >
                      ⚠ Simulate Traffic Delay
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

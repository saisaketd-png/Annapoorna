import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect } from 'react';
import { Navigation } from 'lucide-react';
import { calculateRiskScore, getRiskLevel, isSensorFault } from '../lib/bioDecayEngine';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:      'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function makeTruckIcon(level) {
  const C = { Stable:{bg:'rgba(16,185,129,.15)',b:'#10b981'}, Warning:{bg:'rgba(245,158,11,.15)',b:'#f59e0b'}, Critical:{bg:'rgba(244,63,94,.15)',b:'#f43f5e'}, 'Sensor Fault':{bg:'rgba(167,139,250,.15)',b:'#a78bfa'} };
  const c = C[level] ?? C.Stable;
  return L.divIcon({
    className:'',
    html:`<div style="width:42px;height:42px;border-radius:50%;background:${c.bg};border:2.5px solid ${c.b};box-shadow:0 0 14px ${c.b};display:flex;align-items:center;justify-content:center;font-size:20px;backdrop-filter:blur(8px)">🚛</div>`,
    iconSize:[42,42], iconAnchor:[21,21], popupAnchor:[0,-24],
  });
}

function Recenter({ pos }) {
  const map = useMap();
  useEffect(() => { map.setView(pos, 10, { animate:true }); }, [pos, map]);
  return null;
}

export default function MapPanel({ shipments, selectedId, onSelect }) {
  const center = selectedId
    ? (() => { const s = shipments.find(x => x.id === selectedId); return s ? [s.lat, s.lng] : [13.18, 78.18]; })()
    : [13.18, 78.18];

  return (
    <div className="glass-card" style={{ flex:'0 0 56%', overflow:'hidden', position:'relative' }}>
      {/* Label */}
      <div style={{ position:'absolute',top:12,left:12,zIndex:1000,display:'flex',alignItems:'center',gap:8,background:'rgba(5,5,30,.85)',backdropFilter:'blur(10px)',border:'1px solid rgba(99,102,241,.2)',borderRadius:10,padding:'7px 14px' }}>
        <Navigation size={13} color="#6366f1"/>
        <span style={{ fontSize:12,fontWeight:600,color:'#94a3b8' }}>Kolar → Bengaluru Corridor</span>
      </div>

      {/* Framer Motion "LIVE STREAM" pulse */}
      <motion.div
        style={{ position:'absolute',top:12,right:12,zIndex:1000,display:'flex',alignItems:'center',gap:6,background:'rgba(5,5,30,.85)',backdropFilter:'blur(10px)',border:'1px solid rgba(16,185,129,.25)',borderRadius:10,padding:'7px 12px',fontSize:11,color:'#10b981',fontWeight:700 }}
        animate={{ borderColor:['rgba(16,185,129,.25)','rgba(16,185,129,.7)','rgba(16,185,129,.25)'] }}
        transition={{ duration:2, repeat:Infinity }}
      >
        <motion.div
          style={{ width:7,height:7,borderRadius:'50%',background:'#10b981' }}
          animate={{ opacity:[1,0.2,1] }} transition={{ duration:1.2,repeat:Infinity }}
        />
        DATA STREAM
      </motion.div>

      <MapContainer center={center} zoom={10} style={{ width:'100%',height:'100%',borderRadius:'0.75rem' }} zoomControl={false}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
        <Recenter pos={center} />
        {shipments.map(s => {
          const fault = s.sensorFault || isSensorFault(s.temperature);
          const score = fault ? null : calculateRiskScore(s.crop, s.temperature, s.transitHours);
          const { label, color } = getRiskLevel(score);
          return (
            <Marker key={s.id} position={[s.lat, s.lng]} icon={makeTruckIcon(label)}
              eventHandlers={{ click:()=>onSelect(s.id) }}>
              <Popup>
                <div style={{ fontFamily:'Inter,sans-serif',minWidth:180 }}>
                  <div style={{ fontWeight:700,fontSize:13,marginBottom:4 }}>{s.emoji} {s.truckLabel}</div>
                  <div style={{ fontSize:11,color:'#6b7280',marginBottom:6 }}>{s.origin} → {s.destination}</div>
                  <div style={{ fontSize:12,color }}>
                    {fault ? '⚠ Sensor Fault' : `⚡ Score: ${score} · ${label}`}
                  </div>
                  <div style={{ fontSize:11,marginTop:4,color:'#6b7280' }}>🌡 {s.temperature}°C · ⏱ {s.transitHours.toFixed(1)} hrs</div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

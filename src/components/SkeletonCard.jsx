// SkeletonCard.jsx — Skeleton loader for reroute calculation
export default function SkeletonCard() {
  return (
    <div className="glass-card" style={{ padding:'16px 20px' }}>
      <div style={{ display:'flex', gap:12, alignItems:'center', marginBottom:14 }}>
        <div className="skel-box" style={{ width:36, height:36, borderRadius:10 }}/>
        <div style={{ flex:1 }}>
          <div className="skel-box" style={{ width:'60%', height:12, borderRadius:6, marginBottom:6 }}/>
          <div className="skel-box" style={{ width:'35%', height:9,  borderRadius:6 }}/>
        </div>
        <div className="skel-box" style={{ width:60, height:20, borderRadius:999 }}/>
      </div>
      <div className="skel-box" style={{ width:'100%', height:9, borderRadius:6, marginBottom:8 }}/>
      <div className="skel-box" style={{ width:'80%',  height:9, borderRadius:6, marginBottom:8 }}/>
      <div style={{ display:'flex', gap:8, marginBottom:10 }}>
        {[50,70,55].map((w,i) => (
          <div key={i} className="skel-box" style={{ width:w, height:24, borderRadius:6 }}/>
        ))}
      </div>
      <div className="skel-box" style={{ width:'100%', height:6, borderRadius:999 }}/>
      <div style={{ marginTop:12, display:'flex', alignItems:'center', gap:8 }}>
        <div className="skel-box" style={{ width:16, height:16, borderRadius:'50%' }}/>
        <div className="skel-box" style={{ flex:1, height:10, borderRadius:6 }}/>
      </div>
    </div>
  );
}

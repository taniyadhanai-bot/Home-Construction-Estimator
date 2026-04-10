import { useState } from "react";

// ─── Indian Construction Rates (2024) ────────────────────────────────────────
const MATERIAL_RATES = {
  economy: {
    label: "Economy", desc: "Basic quality, budget-friendly",
    cement: 350, steel: 65000, bricks: 7, sand: 1800, aggregate: 1400,
    paint: 200, flooring: 60, doors: 8000, windows: 5000,
    electricalPerSqft: 120, plumbingPerSqft: 80, laborPerSqft: 650, color: "#F59E0B",
  },
  standard: {
    label: "Standard", desc: "Mid-range, popular choice",
    cement: 400, steel: 70000, bricks: 9, sand: 2200, aggregate: 1600,
    paint: 350, flooring: 120, doors: 15000, windows: 9000,
    electricalPerSqft: 180, plumbingPerSqft: 120, laborPerSqft: 900, color: "#3B82F6",
  },
  premium: {
    label: "Premium", desc: "High-end, superior finish",
    cement: 450, steel: 78000, bricks: 12, sand: 2800, aggregate: 2000,
    paint: 600, flooring: 250, doors: 28000, windows: 18000,
    electricalPerSqft: 280, plumbingPerSqft: 200, laborPerSqft: 1400, color: "#8B5CF6",
  },
  luxury: {
    label: "Luxury", desc: "Ultra premium, imported",
    cement: 500, steel: 85000, bricks: 15, sand: 3500, aggregate: 2500,
    paint: 1000, flooring: 500, doors: 55000, windows: 35000,
    electricalPerSqft: 450, plumbingPerSqft: 350, laborPerSqft: 2200, color: "#EC4899",
  },
};

const SOIL_TYPES = {
  hard:   { label: "Hard / Rocky",   desc: "Best bearing capacity",         multiplier: 1.00, foundationDepth: "3–4 ft", color: "#22C55E" },
  medium: { label: "Medium / Loamy", desc: "Standard foundation depth",     multiplier: 1.15, foundationDepth: "4–6 ft", color: "#3B82F6" },
  mixed:  { label: "Mixed / Sandy",  desc: "Needs pile or raft foundation", multiplier: 1.25, foundationDepth: "5–7 ft", color: "#F59E0B" },
  soft:   { label: "Soft / Clay",    desc: "Requires deeper foundation",    multiplier: 1.35, foundationDepth: "6–8 ft", color: "#EF4444" },
};

const CITIES = {
  metro: { label: "Metro City",     sub: "Mumbai / Delhi / Bangalore", multiplier: 1.30 },
  tier2: { label: "Tier-2 City",   sub: "Pune / Jaipur / Hyderabad",  multiplier: 1.15 },
  tier3: { label: "Tier-3 / Town", sub: "Small cities & towns",       multiplier: 1.00 },
  rural: { label: "Rural / Village",sub: "Villages & remote areas",   multiplier: 0.85 },
};

const ROOM_TYPES = [
  { id: "bedroom",  label: "Bedroom"      },
  { id: "living",   label: "Living Room"  },
  { id: "kitchen",  label: "Kitchen"      },
  { id: "bathroom", label: "Bathroom"     },
  { id: "dining",   label: "Dining Room"  },
  { id: "study",    label: "Study/Office" },
  { id: "store",    label: "Store Room"   },
  { id: "balcony",  label: "Balcony"      },
];

function formatINR(n) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000)   return `₹${(n / 100000).toFixed(2)} L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

// ─── Smart Number Input (no iOS zoom, proper select-all) ─────────────────────
function NumInput({ label, value, onChange, min = 0, max, unit = "", hint = "" }) {
  const [local, setLocal] = useState(String(value));

  const commit = (raw) => {
    const n = parseFloat(raw);
    if (!isNaN(n) && n >= min) onChange(max ? Math.min(n, max) : n);
  };

  return (
    <div className="w-full">
      {label && <label style={{ display:"block", fontSize:"14px", color:"#D1D5DB", marginBottom:"6px", fontWeight:500 }}>{label}</label>}
      <div style={{ display:"flex", gap:"8px" }}>
        <input
          type="text"
          inputMode="decimal"
          value={local}
          onChange={e => { const v = e.target.value.replace(/[^0-9.]/g, ""); setLocal(v); commit(v); }}
          onFocus={e => e.target.select()}
          onClick={e => e.target.select()}
          onBlur={() => {
            const n = parseFloat(local);
            if (isNaN(n) || n < min) { setLocal(String(min)); onChange(min); }
            else setLocal(String(n));
          }}
          style={{
            flex: 1, minWidth: 0,
            background: "#111827", border: "1px solid #374151", borderRadius: "12px",
            padding: "12px 16px", color: "white", fontSize: "16px", outline: "none",
            WebkitAppearance: "none",
          }}
          onMouseOver={e => e.target.style.borderColor = "#F59E0B"}
          onMouseOut={e => e.target.style.borderColor = "#374151"}
        />
        {unit && (
          <span style={{
            flexShrink: 0, display:"flex", alignItems:"center",
            background:"#111827", border:"1px solid #374151", borderRadius:"12px",
            padding:"0 12px", color:"#9CA3AF", fontSize:"13px",
          }}>{unit}</span>
        )}
      </div>
      {hint && <p style={{ fontSize:"11px", color:"#6B7280", marginTop:"4px" }}>{hint}</p>}
    </div>
  );
}

// ─── +/- Stepper ─────────────────────────────────────────────────────────────
function Stepper({ value, onChange, min = 1, max = 5, label, sub }) {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:"#111827", border:"1px solid #374151", borderRadius:"12px", padding:"12px 16px" }}>
      <div>
        <div style={{ color:"white", fontWeight:500, fontSize:"14px" }}>{label}</div>
        {sub && <div style={{ color:"#6B7280", fontSize:"12px", marginTop:"2px" }}>{sub}</div>}
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:"12px" }}>
        {["-", value, "+"].map((item, idx) =>
          idx === 1 ? (
            <span key="val" style={{ color:"white", fontWeight:"700", fontSize:"18px", width:"24px", textAlign:"center" }}>{item}</span>
          ) : (
            <button key={idx} onClick={() => idx === 0 ? (value > min && onChange(value - 1)) : (value < max && onChange(value + 1))}
              style={{
                width:"36px", height:"36px", borderRadius:"10px", border:"1px solid #374151",
                background:"transparent", color:"#F59E0B", fontSize:"20px", fontWeight:"700",
                display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer",
                touchAction:"manipulation",
              }}>{item}</button>
          )
        )}
      </div>
    </div>
  );
}

// ─── Progress ─────────────────────────────────────────────────────────────────
function Progress({ step, total }) {
  return (
    <div style={{ display:"flex", gap:"6px", marginBottom:"24px" }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{
          height:"4px", flex:1, borderRadius:"9999px", transition:"background .4s",
          background: i < step ? "#D4A017" : i === step ? "#D4A01770" : "#2D2D2D",
        }} />
      ))}
    </div>
  );
}

// ─── Step Wrapper ─────────────────────────────────────────────────────────────
function Step({ title, subtitle, children, onNext, onBack, nextLabel = "Continue →", canNext = true }) {
  return (
    <div style={{ animation:"fadeIn .3s ease" }}>
      <div style={{ marginBottom:"20px" }}>
        <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:"20px", fontWeight:700, color:"#FBBF24", marginBottom:"4px" }}>{title}</h2>
        <p style={{ color:"#9CA3AF", fontSize:"13px" }}>{subtitle}</p>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:"16px" }}>{children}</div>
      <div style={{ display:"flex", gap:"12px", marginTop:"24px" }}>
        {onBack && (
          <button onClick={onBack} style={{
            flex:1, padding:"14px", borderRadius:"12px", border:"1px solid #374151",
            color:"#D1D5DB", fontSize:"14px", fontWeight:500, background:"transparent",
            cursor:"pointer", touchAction:"manipulation",
          }}>← Back</button>
        )}
        {onNext && (
          <button onClick={onNext} disabled={!canNext} style={{
            flex:1, padding:"14px", borderRadius:"12px", border:"none",
            background: canNext ? "linear-gradient(135deg,#D4A017,#B8860B)" : "#2D2D2D",
            color: canNext ? "#1A1A0E" : "#666", fontSize:"14px", fontWeight:600,
            cursor: canNext ? "pointer" : "not-allowed", touchAction:"manipulation",
            opacity: canNext ? 1 : 0.5,
          }}>{nextLabel}</button>
        )}
      </div>
    </div>
  );
}

// ─── 2-col Select Grid ────────────────────────────────────────────────────────
function SelectGrid({ options, value, onChange }) {
  return (
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px" }}>
      {Object.entries(options).map(([key, opt]) => {
        const active = value === key;
        const col = opt.color || "#D4A017";
        return (
          <button key={key} onClick={() => onChange(key)} style={{
            position:"relative", padding:"12px", borderRadius:"12px",
            border: `2px solid ${active ? col : "#2D2D2D"}`,
            background: active ? `${col}18` : "#111",
            textAlign:"left", cursor:"pointer", touchAction:"manipulation", transition:"border .2s",
          }}>
            {active && (
              <span style={{
                position:"absolute", top:"8px", right:"8px",
                width:"18px", height:"18px", borderRadius:"50%",
                background:col, color:"#1A1A0E", fontSize:"10px", fontWeight:700,
                display:"flex", alignItems:"center", justifyContent:"center",
              }}>✓</span>
            )}
            <div style={{ color:"white", fontWeight:600, fontSize:"13px", paddingRight:"20px", lineHeight:1.3 }}>{opt.label}</div>
            {opt.desc && <div style={{ color:"#6B7280", fontSize:"11px", marginTop:"2px", lineHeight:1.3 }}>{opt.desc}</div>}
            {opt.multiplier !== undefined && opt.multiplier !== 1 && (
              <div style={{ color:col, fontSize:"11px", marginTop:"4px", fontWeight:600 }}>
                {opt.multiplier > 1 ? `+${Math.round((opt.multiplier-1)*100)}%` : `-${Math.round((1-opt.multiplier)*100)}%`}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ─── Toggle Row ───────────────────────────────────────────────────────────────
function ToggleRow({ icon, label, cost, active, onToggle }) {
  return (
    <button onClick={onToggle} style={{
      width:"100%", padding:"14px", borderRadius:"12px",
      border:`2px solid ${active ? "#D4A017" : "#2D2D2D"}`,
      background: active ? "#D4A01712" : "#111",
      display:"flex", alignItems:"center", justifyContent:"space-between",
      cursor:"pointer", touchAction:"manipulation", transition:"border .2s",
    }}>
      <div style={{ display:"flex", alignItems:"center", gap:"10px", minWidth:0 }}>
        <span style={{ fontSize:"18px", flexShrink:0 }}>{icon}</span>
        <div style={{ textAlign:"left", minWidth:0 }}>
          <div style={{ color:"white", fontSize:"13px", fontWeight:500 }}>{label}</div>
          <div style={{ color:"#6B7280", fontSize:"11px" }}>{cost}</div>
        </div>
      </div>
      <div style={{
        width:"20px", height:"20px", borderRadius:"50%", flexShrink:0,
        border:`2px solid ${active ? "#D4A017" : "#555"}`,
        background: active ? "#D4A017" : "transparent",
        display:"flex", alignItems:"center", justifyContent:"center",
        fontSize:"10px", fontWeight:700, color:"#1A1A0E",
      }}>{active ? "✓" : ""}</div>
    </button>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    landLength: 30, landWidth: 25, landUnit: "feet",
    floors: 1, floors_data: [],
    materialQuality: "standard", soilType: "medium", city: "tier2",
    parkingArea: 0, staircase: true,
    waterHarvesting: false, solarPanel: false, interiorDesign: false,
  });

  const upd = (k, v) => setData(d => ({ ...d, [k]: v }));

  const makeFloors = (n) => Array.from({ length: n }, (_, i) => ({
    name: i === 0 ? "Ground Floor" : `Floor ${i}`,
    rooms: [
      { type:"bedroom", count:2, sqft:150 },
      { type:"living",  count:1, sqft:200 },
      { type:"kitchen", count:1, sqft:100 },
      { type:"bathroom",count:2, sqft:50  },
    ],
  }));

  const setFloors = (n) => { upd("floors", n); upd("floors_data", makeFloors(n)); };

  const updRoom = (fi, ri, k, v) => {
    const fd = data.floors_data.map((f, i) =>
      i !== fi ? f : { ...f, rooms: f.rooms.map((r, j) => j !== ri ? r : { ...r, [k]: v }) }
    );
    upd("floors_data", fd);
  };

  const addRoom = (fi) => {
    const fd = data.floors_data.map((f, i) =>
      i !== fi ? f : { ...f, rooms: [...f.rooms, { type:"bedroom", count:1, sqft:150 }] }
    );
    upd("floors_data", fd);
  };

  const delRoom = (fi, ri) => {
    const fd = data.floors_data.map((f, i) =>
      i !== fi ? f : { ...f, rooms: f.rooms.filter((_, j) => j !== ri) }
    );
    upd("floors_data", fd);
  };

  // ─── Calculation Engine ──────────────────────────────────────────────────
  const calculate = () => {
    const R = MATERIAL_RATES[data.materialQuality];
    const soilMult = SOIL_TYPES[data.soilType].multiplier;
    const cityMult = CITIES[data.city].multiplier;

    const landSqft = Math.round(
      data.landUnit === "feet"  ? data.landLength * data.landWidth :
      data.landUnit === "meter" ? data.landLength * data.landWidth * 10.764 :
                                  data.landLength * data.landWidth * 9
    );

    let builtUp = data.parkingArea;
    data.floors_data.forEach(f => f.rooms.forEach(r => { builtUp += r.count * r.sqft; }));
    builtUp = Math.round(builtUp);

    const c = cityMult;
    const items = [
      { label:"Foundation & Excavation",    icon:"⛏️",  amount: landSqft * 180 * soilMult * c },
      { label:"Structure (RCC + Columns)",  icon:"🏗️", amount: builtUp * (450 + (data.floors-1)*50) * c },
      { label:"Brickwork & Masonry",        icon:"🧱",  amount: builtUp * 85 * c },
      { label:"Plastering & Waterproofing", icon:"🪣",  amount: builtUp * 60 * c },
      { label:"Flooring",                   icon:"🏠",  amount: builtUp * R.flooring * c },
      { label:"Doors & Windows",            icon:"🚪",  amount: (builtUp/100*1.2*R.doors + builtUp/100*1.8*R.windows) * c },
      { label:"Electrical Work",            icon:"⚡",  amount: builtUp * R.electricalPerSqft * c },
      { label:"Plumbing & Sanitation",      icon:"🚰",  amount: builtUp * R.plumbingPerSqft * c },
      { label:"Painting (Int + Ext)",       icon:"🎨",  amount: builtUp * R.paint * c },
      { label:"Labour & Contractor",        icon:"👷",  amount: builtUp * R.laborPerSqft * c },
      ...(data.staircase        ? [{ label:"Staircase",             icon:"🪜", amount: data.floors*85000*c }] : []),
      ...(data.parkingArea > 0  ? [{ label:"Parking / Garage",      icon:"🚗", amount: data.parkingArea*600*c }] : []),
      ...(data.waterHarvesting  ? [{ label:"Rainwater Harvesting",  icon:"💧", amount: 75000*c }] : []),
      ...(data.solarPanel       ? [{ label:"Solar Panels (3kW)",    icon:"☀️", amount: 180000*c }] : []),
      ...(data.interiorDesign   ? [{ label:"Interior Design",       icon:"🛋️", amount: builtUp*800*c }] : []),
    ].map(i => ({ ...i, amount: Math.round(i.amount) }));

    const sub  = items.reduce((s,i) => s+i.amount, 0);
    const gst  = Math.round(sub * 0.12);
    const arch = Math.round(sub * 0.025);
    const misc = Math.round(sub * 0.05);
    const total = sub + gst + arch + misc;
    return { landSqft, builtUp, items, sub, gst, arch, misc, total, perSqft: Math.round(total/builtUp) };
  };

  // ─── Steps ───────────────────────────────────────────────────────────────

  const S0 = () => (
    <Step title="Land & Floors" subtitle="Enter your plot size and number of floors"
      onNext={() => { if (!data.floors_data.length) upd("floors_data", makeFloors(data.floors)); setStep(1); }}
      canNext={data.landLength > 0 && data.landWidth > 0}>

      <div>
        <label style={{ display:"block", fontSize:"14px", color:"#D1D5DB", marginBottom:"8px", fontWeight:500 }}>Measurement Unit</label>
        <div style={{ display:"flex", gap:"8px" }}>
          {["feet","meter","yards"].map(u => (
            <button key={u} onClick={() => upd("landUnit", u)} style={{
              flex:1, padding:"12px 8px", borderRadius:"12px", border:"none",
              background: data.landUnit===u ? "linear-gradient(135deg,#D4A017,#B8860B)" : "#111",
              color: data.landUnit===u ? "#1A1A0E" : "#6B7280",
              fontSize:"13px", fontWeight:600, cursor:"pointer", touchAction:"manipulation",
              boxShadow: data.landUnit===u ? "none" : "inset 0 0 0 1px #2D2D2D",
            }}>{u.charAt(0).toUpperCase()+u.slice(1)}</button>
          ))}
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px" }}>
        <NumInput label="Length" value={data.landLength} onChange={v => upd("landLength", v)} min={1} />
        <NumInput label="Width"  value={data.landWidth}  onChange={v => upd("landWidth", v)}  min={1} />
      </div>

      <div style={{ background:"#D4A01718", border:"1px solid #D4A01745", borderRadius:"12px", padding:"12px", textAlign:"center" }}>
        <span style={{ color:"#FBBF24", fontWeight:600, fontSize:"14px" }}>
          Plot: {data.landLength} × {data.landWidth} {data.landUnit==="feet"?"ft":data.landUnit==="meter"?"m":"yd"}
        </span>
        <span style={{ color:"#6B7280", fontSize:"13px", marginLeft:"8px" }}>
          ≈ {Math.round(
            data.landUnit==="feet"  ? data.landLength*data.landWidth :
            data.landUnit==="meter" ? data.landLength*data.landWidth*10.764 :
                                      data.landLength*data.landWidth*9
          ).toLocaleString("en-IN")} sq.ft
        </span>
      </div>

      <Stepper value={data.floors} onChange={setFloors} label="Number of Floors"
        sub={data.floors===1?"Ground Floor only":`G + ${data.floors-1} Floor${data.floors>2?"s":""}`} />
    </Step>
  );

  const S1 = () => {
    if (!data.floors_data.length) upd("floors_data", makeFloors(data.floors));
    return (
      <Step title="Room Details" subtitle="Set rooms per floor — type, count & size (sq.ft)"
        onBack={() => setStep(0)} onNext={() => setStep(2)} canNext>
        <div style={{ display:"flex", flexDirection:"column", gap:"12px", maxHeight:"54vh", overflowY:"auto", paddingRight:"2px" }}>
          {data.floors_data.map((floor, fi) => (
            <div key={fi} style={{ borderRadius:"12px", border:"1px solid #1F2937", overflow:"hidden" }}>
              <div style={{ background:"#0C0C0C", padding:"8px 12px", fontSize:"12px", fontWeight:600, color:"#FBBF24", textTransform:"uppercase", letterSpacing:"0.05em" }}>
                {fi===0?"🏠":"🏢"} {floor.name}
              </div>
              <div style={{ padding:"10px 12px", display:"flex", flexDirection:"column", gap:"8px" }}>
                {floor.rooms.map((room, ri) => (
                  <div key={ri} style={{ display:"flex", alignItems:"center", gap:"6px" }}>
                    <select value={room.type} onChange={e => updRoom(fi, ri, "type", e.target.value)}
                      style={{
                        flex:1, minWidth:0, background:"#111827", border:"1px solid #374151",
                        borderRadius:"8px", padding:"8px", color:"white", fontSize:"13px", outline:"none",
                        WebkitAppearance:"none",
                      }}>
                      {ROOM_TYPES.map(rt => <option key={rt.id} value={rt.id}>{rt.label}</option>)}
                    </select>

                    <div style={{ display:"flex", alignItems:"center", gap:"4px", flexShrink:0 }}>
                      <button onClick={() => updRoom(fi,ri,"count",Math.max(1,room.count-1))}
                        style={{ width:"28px",height:"28px",borderRadius:"8px",border:"1px solid #374151",background:"transparent",color:"#F59E0B",fontSize:"16px",cursor:"pointer",touchAction:"manipulation",display:"flex",alignItems:"center",justifyContent:"center" }}>−</button>
                      <span style={{ color:"white",fontSize:"13px",fontWeight:600,width:"20px",textAlign:"center" }}>{room.count}</span>
                      <button onClick={() => updRoom(fi,ri,"count",room.count+1)}
                        style={{ width:"28px",height:"28px",borderRadius:"8px",border:"1px solid #374151",background:"transparent",color:"#F59E0B",fontSize:"16px",cursor:"pointer",touchAction:"manipulation",display:"flex",alignItems:"center",justifyContent:"center" }}>+</button>
                    </div>

                    <input type="text" inputMode="decimal" value={room.sqft}
                      onChange={e => { const v=e.target.value.replace(/[^0-9]/g,""); updRoom(fi,ri,"sqft",v===""?0:Number(v)); }}
                      onFocus={e => e.target.select()} onClick={e => e.target.select()}
                      style={{ width:"56px",background:"#111827",border:"1px solid #374151",borderRadius:"8px",padding:"8px 4px",color:"white",fontSize:"13px",textAlign:"center",outline:"none",WebkitAppearance:"none" }} />
                    <span style={{ color:"#4B5563",fontSize:"11px",flexShrink:0 }}>ft²</span>

                    <button onClick={() => delRoom(fi,ri)}
                      style={{ color:"#DC2626",fontSize:"14px",background:"none",border:"none",cursor:"pointer",padding:"4px",touchAction:"manipulation",flexShrink:0 }}>✕</button>
                  </div>
                ))}
                <button onClick={() => addRoom(fi)}
                  style={{ color:"#F59E0B",fontSize:"12px",background:"none",border:"none",cursor:"pointer",textAlign:"left",padding:"2px 0" }}>
                  + Add Room
                </button>
              </div>
            </div>
          ))}
        </div>
      </Step>
    );
  };

  const S2 = () => (
    <Step title="Material Quality" subtitle="Choose the grade of construction materials"
      onBack={() => setStep(1)} onNext={() => setStep(3)} canNext={!!data.materialQuality}>
      <SelectGrid options={MATERIAL_RATES} value={data.materialQuality} onChange={v => upd("materialQuality", v)} />
      {data.materialQuality && (
        <div style={{ background:"#111", border:"1px solid #2D2D2D", borderRadius:"12px", padding:"12px" }}>
          <div style={{ fontSize:"11px", color:"#6B7280", fontWeight:500, marginBottom:"8px" }}>Sample Rates:</div>
          {[
            ["Cement (50kg)", `₹${MATERIAL_RATES[data.materialQuality].cement}/bag`],
            ["Steel",         `₹${(MATERIAL_RATES[data.materialQuality].steel/1000).toFixed(0)}/kg`],
            ["Labour",        `₹${MATERIAL_RATES[data.materialQuality].laborPerSqft}/sqft`],
            ["Flooring",      `₹${MATERIAL_RATES[data.materialQuality].flooring}/sqft`],
          ].map(([k,v]) => (
            <div key={k} style={{ display:"flex", justifyContent:"space-between", marginBottom:"4px" }}>
              <span style={{ color:"#6B7280", fontSize:"12px" }}>{k}</span>
              <span style={{ color:"#FBBF24", fontSize:"12px", fontWeight:600 }}>{v}</span>
            </div>
          ))}
        </div>
      )}
    </Step>
  );

  const S3 = () => (
    <Step title="Soil & Location" subtitle="Foundation cost depends on soil; location affects labour"
      onBack={() => setStep(2)} onNext={() => setStep(4)} canNext={!!data.soilType && !!data.city}>
      <div>
        <label style={{ display:"block", fontSize:"14px", color:"#D1D5DB", marginBottom:"8px", fontWeight:500 }}>Soil Type</label>
        <SelectGrid options={SOIL_TYPES} value={data.soilType} onChange={v => upd("soilType", v)} />
        {data.soilType && (
          <p style={{ fontSize:"12px", color:"#6B7280", marginTop:"8px" }}>
            📐 Recommended depth: <span style={{ color:"#FBBF24" }}>{SOIL_TYPES[data.soilType].foundationDepth}</span>
          </p>
        )}
      </div>
      <div>
        <label style={{ display:"block", fontSize:"14px", color:"#D1D5DB", marginBottom:"8px", fontWeight:500 }}>City Type</label>
        <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
          {Object.entries(CITIES).map(([key, city]) => (
            <button key={key} onClick={() => upd("city", key)} style={{
              padding:"12px 14px", borderRadius:"12px",
              border:`2px solid ${data.city===key?"#D4A017":"#2D2D2D"}`,
              background: data.city===key?"#D4A01715":"#111",
              display:"flex", alignItems:"center", justifyContent:"space-between",
              cursor:"pointer", touchAction:"manipulation", transition:"border .2s",
            }}>
              <div style={{ textAlign:"left" }}>
                <div style={{ color:"white", fontSize:"13px", fontWeight:500 }}>{city.label}</div>
                <div style={{ color:"#6B7280", fontSize:"11px" }}>{city.sub}</div>
              </div>
              <span style={{
                fontSize:"12px", fontWeight:600, flexShrink:0, marginLeft:"8px",
                color: city.multiplier>1?"#F87171":city.multiplier<1?"#4ADE80":"#9CA3AF",
              }}>
                {city.multiplier>1?`+${Math.round((city.multiplier-1)*100)}%`:city.multiplier<1?`-${Math.round((1-city.multiplier)*100)}%`:"Base"}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Step>
  );

  const S4 = () => (
    <Step title="Extra Features" subtitle="Optional add-ons for your home"
      onBack={() => setStep(3)} onNext={() => setStep(5)} nextLabel="Calculate Cost 🏗️">
      <NumInput label="Parking / Garage Area" value={data.parkingArea} onChange={v => upd("parkingArea",v)} unit="sq.ft" hint="Enter 0 if no parking" />
      <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
        <ToggleRow icon="🪜" label="Staircase"                   cost={`₹${(85000*data.floors).toLocaleString("en-IN")}`} active={data.staircase}       onToggle={()=>upd("staircase",!data.staircase)} />
        <ToggleRow icon="💧" label="Rainwater Harvesting System" cost="₹75,000"    active={data.waterHarvesting} onToggle={()=>upd("waterHarvesting",!data.waterHarvesting)} />
        <ToggleRow icon="☀️" label="Solar Panels (3kW)"          cost="₹1,80,000"  active={data.solarPanel}      onToggle={()=>upd("solarPanel",!data.solarPanel)} />
        <ToggleRow icon="🛋️" label="Interior Design & Furnishing"cost="₹800/sqft"  active={data.interiorDesign}  onToggle={()=>upd("interiorDesign",!data.interiorDesign)} />
      </div>
    </Step>
  );

  const S5 = () => {
    const r = calculate();
    const tile = (label, val) => (
      <div key={label} style={{ background:"#111", border:"1px solid #2D2D2D", borderRadius:"12px", padding:"10px", textAlign:"center" }}>
        <div style={{ color:"#FBBF24", fontWeight:700, fontSize:"12px", lineHeight:1.3 }}>{val}</div>
        <div style={{ color:"#4B5563", fontSize:"11px", marginTop:"2px" }}>{label}</div>
      </div>
    );
    return (
      <div style={{ animation:"fadeIn .3s ease" }}>
        <div style={{ textAlign:"center", marginBottom:"20px" }}>
          <div style={{ fontSize:"11px", color:"#6B7280", textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:"4px" }}>Estimated Total Cost</div>
          <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"40px", fontWeight:900, background:"linear-gradient(135deg,#D4A017,#FCD34D)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", lineHeight:1.1 }}>
            {formatINR(r.total)}
          </div>
          <div style={{ color:"#9CA3AF", fontSize:"12px", marginTop:"4px" }}>
            ₹{r.perSqft.toLocaleString("en-IN")}/sq.ft &nbsp;·&nbsp; {r.builtUp.toLocaleString("en-IN")} sq.ft built-up
          </div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"8px", marginBottom:"16px" }}>
          {tile("Plot",     `${r.landSqft.toLocaleString("en-IN")} ft²`)}
          {tile("Built-up", `${r.builtUp.toLocaleString("en-IN")} ft²`)}
          {tile("Floors",   data.floors===1?"G":`G+${data.floors-1}`)}
        </div>

        <div style={{ borderRadius:"12px", border:"1px solid #1F2937", overflow:"hidden", marginBottom:"12px" }}>
          <div style={{ background:"#0A0A0A", padding:"8px 12px", fontSize:"11px", fontWeight:600, color:"#9CA3AF", textTransform:"uppercase", letterSpacing:"0.05em" }}>Cost Breakdown</div>
          <div style={{ maxHeight:"220px", overflowY:"auto" }}>
            {r.items.map(({ label, amount, icon }) => (
              <div key={label} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 12px", borderBottom:"1px solid #111" }}>
                <div style={{ display:"flex", alignItems:"center", gap:"8px", minWidth:0 }}>
                  <span style={{ fontSize:"14px", flexShrink:0 }}>{icon}</span>
                  <span style={{ color:"#D1D5DB", fontSize:"12px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{label}</span>
                </div>
                <div style={{ textAlign:"right", flexShrink:0, marginLeft:"8px" }}>
                  <div style={{ color:"white", fontSize:"12px", fontWeight:600 }}>{formatINR(amount)}</div>
                  <div style={{ color:"#4B5563", fontSize:"11px" }}>{Math.round((amount/r.sub)*100)}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ borderRadius:"12px", border:"1px solid #1F2937", overflow:"hidden", marginBottom:"16px" }}>
          <div style={{ background:"#0A0A0A", padding:"8px 12px", fontSize:"11px", fontWeight:600, color:"#9CA3AF", textTransform:"uppercase", letterSpacing:"0.05em" }}>Additional Charges</div>
          {[
            ["GST & Govt Approvals (~12%)", r.gst],
            ["Architect & Design (~2.5%)",  r.arch],
            ["Contingency / Misc (~5%)",    r.misc],
          ].map(([label, amount]) => (
            <div key={label} style={{ display:"flex", justifyContent:"space-between", padding:"10px 12px", borderBottom:"1px solid #111" }}>
              <span style={{ color:"#9CA3AF", fontSize:"12px" }}>{label}</span>
              <span style={{ color:"#FBBF24", fontSize:"12px", fontWeight:600 }}>{formatINR(amount)}</span>
            </div>
          ))}
          <div style={{ display:"flex", justifyContent:"space-between", padding:"12px", background:"#D4A01710" }}>
            <span style={{ color:"#FBBF24", fontWeight:700, fontSize:"14px" }}>Grand Total</span>
            <span style={{ color:"#FBBF24", fontWeight:900, fontSize:"14px" }}>{formatINR(r.total)}</span>
          </div>
        </div>

        <p style={{ textAlign:"center", fontSize:"11px", color:"#4B5563", marginBottom:"16px" }}>
          * Based on 2024 Indian market rates. Actual costs may vary ±15%.
        </p>

        <button onClick={() => { setStep(0); upd("floors_data",[]); }} style={{
          width:"100%", padding:"14px", borderRadius:"12px",
          border:"1px solid #92400E", background:"transparent",
          color:"#F59E0B", fontSize:"14px", fontWeight:500, cursor:"pointer", touchAction:"manipulation",
        }}>← New Calculation</button>
      </div>
    );
  };

  const STEPS = [S0, S1, S2, S3, S4, S5];
  const Current = STEPS[step];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { font-size: 16px; -webkit-text-size-adjust: 100%; }
        body {
          font-family: 'DM Sans', sans-serif;
          background: #080808;
          -webkit-tap-highlight-color: transparent;
          overscroll-behavior: none;
        }
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        input:focus, select:focus { outline: none !important; border-color: #F59E0B !important; }
      `}</style>

      <div style={{
        minHeight:"100vh", minHeight:"100dvh",
        display:"flex", flexDirection:"column", alignItems:"center",
        background:"linear-gradient(160deg,#0A0800 0%,#080808 45%,#060610 100%)",
        paddingTop:"env(safe-area-inset-top,0px)",
        paddingBottom:"env(safe-area-inset-bottom,16px)",
      }}>
        {/* Header */}
        <div style={{ width:"100%", maxWidth:"480px", padding:"32px 16px 12px", textAlign:"center" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"8px", marginBottom:"4px" }}>
            <span style={{ fontSize:"26px" }}>🏡</span>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:"26px", fontWeight:900, background:"linear-gradient(135deg,#D4A017,#FCD34D)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              Welcome to Automated Construction DPR
            </h1>
          </div>
          <p style={{ color:"#6B7280", fontSize:"12px" }}>India's Home Construction Cost Estimator</p>
        </div>

        {/* Card */}
        <div style={{ width:"100%", maxWidth:"480px", flex:1, padding:"0 12px 32px" }}>
          <div style={{
            borderRadius:"20px", padding:"20px",
            background:"linear-gradient(145deg,#141414,#0E0E0E)",
            border:"1px solid #1F2937",
            boxShadow:"0 20px 60px rgba(0,0,0,0.7)",
          }}>
            {step < 5 && <Progress step={step} total={5} />}
            <Current />
          </div>
        </div>

        <p style={{ color:"#374151", fontSize:"11px", textAlign:"center", padding:"0 24px 16px", maxWidth:"360px" }}>
          Consult a certified civil engineer for a professional assessment.
        </p>
      </div>
    </>
  );
}

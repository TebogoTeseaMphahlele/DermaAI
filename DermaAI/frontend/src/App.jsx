import { useEffect, useRef, useState } from "react";
import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { Activity, Camera, CloudSun, LogOut, MapPin, Menu, ShieldCheck, UserRound, History, HeartPulse, Upload, X } from "lucide-react";
import api from "./services/api";

function App() {
  const [token, setToken] = useState(localStorage.getItem("dermaai_access"));
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();

  async function loadProfile() {
    try { const res = await api.get("auth/profile/"); setProfile(res.data); }
    catch { setProfile(null); }
  }
  useEffect(() => { if (token) loadProfile(); }, [token]);

  function logout() {
    localStorage.removeItem("dermaai_access");
    localStorage.removeItem("dermaai_refresh");
    setToken(null); setProfile(null); navigate("/login");
  }

  function loginSuccess(data) {
    localStorage.setItem("dermaai_access", data.access);
    localStorage.setItem("dermaai_refresh", data.refresh);
    setToken(data.access);
  }

  return token ? (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand"><span className="brand-icon"><HeartPulse size={22}/></span><span>Derma<span>AI</span></span></Link>
        <p className="nav-label">WORKSPACE</p>
        <nav>
          <Link to="/" className="nav-link"><Activity size={18}/> Overview</Link>
          <Link to="/assessment" className="nav-link"><Camera size={18}/> Skin assessment</Link>
          <Link to="/history" className="nav-link"><History size={18}/> Assessment history</Link>
          <Link to="/tracking" className="nav-link"><Activity size={18}/> Progress & follow-ups</Link>
          <Link to="/directory" className="nav-link"><MapPin size={18}/> Find care</Link>
          <Link to="/profile" className="nav-link"><UserRound size={18}/> My profile</Link>
          {profile?.is_staff && <Link to="/admin-dashboard" className="nav-link"><ShieldCheck size={18}/> Admin dashboard</Link>}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-note"><ShieldCheck size={18}/><span>Your health information should remain private. Use demo data while testing.</span></div>
          <button className="nav-link logout" onClick={logout}><LogOut size={18}/> Sign out</button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar"><div><span className="eyebrow">SKIN HEALTH ASSISTANT</span><h2>Welcome{profile?.first_name ? `, ${profile.first_name}` : ""}</h2></div><div className="avatar">{profile?.first_name?.[0] || profile?.username?.[0] || "D"}</div></header>
        <Routes>
          <Route path="/" element={<Dashboard profile={profile} />} />
          <Route path="/assessment" element={<AssessmentPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/profile" element={<ProfilePage profile={profile} onSaved={loadProfile}/>} />
          <Route path="/tracking" element={<TrackingPage />} />
          <Route path="/directory" element={<DirectoryPage profile={profile}/>} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  ) : (
    <Routes>
      <Route path="/register" element={<AuthPage mode="register" onSuccess={loginSuccess}/>} />
      <Route path="*" element={<AuthPage mode="login" onSuccess={loginSuccess}/>} />
    </Routes>
  );
}

function AuthPage({ mode, onSuccess }) {
  const [form, setForm] = useState({ username:"", email:"", first_name:"", last_name:"", password:"", age:"" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const register = mode === "register";
  function change(e) { setForm({...form, [e.target.name]:e.target.value}); }
  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      if (register) await api.post("auth/register/", {...form, age: form.age ? Number(form.age) : null});
      const result = await api.post("auth/token/", { username:form.username, password:form.password });
      onSuccess(result.data); navigate("/");
    } catch (err) {
      const data = err.response?.data;
      setError(data ? Object.entries(data).map(([k,v]) => `${k}: ${Array.isArray(v) ? v.join(" ") : v}`).join(" | ") : "Could not connect to the server. Is Django running?");
    } finally { setBusy(false); }
  }
  return <div className="auth-page"><div className="auth-art"><div className="brand brand-light"><span className="brand-icon"><HeartPulse/></span>DermaAI</div><div className="art-copy"><span className="pill">YOUR SKIN HEALTH COMPANION</span><h1>Better skin health starts with understanding.</h1><p>Keep track of your skin concerns, explore helpful information and find the right care.</p><div className="art-orbit"><div className="orbit-core"><HeartPulse size={42}/></div><span className="orbit-dot dot-one"/><span className="orbit-dot dot-two"/><span className="orbit-dot dot-three"/></div></div><small>Educational information • Not a medical diagnosis</small></div>
    <div className="auth-form-wrap"><form className="auth-card" onSubmit={submit}><span className="eyebrow">{register ? "GET STARTED" : "WELCOME BACK"}</span><h2>{register ? "Create your account" : "Sign in to DermaAI"}</h2><p className="muted">{register ? "Create a profile to keep your skin health information together." : "Enter your details to continue to your dashboard."}</p>
      {register && <><div className="field-row"><Field label="First name" name="first_name" value={form.first_name} onChange={change} required/><Field label="Last name" name="last_name" value={form.last_name} onChange={change} required/></div><Field label="Email address" name="email" type="email" value={form.email} onChange={change} required/><Field label="Age" name="age" type="number" min="1" max="120" value={form.age} onChange={change}/></>}
      <Field label="Username" name="username" value={form.username} onChange={change} required/><Field label="Password" name="password" type="password" value={form.password} onChange={change} required/>
      {error && <div className="error-box">{error}</div>}<button className="btn primary full" disabled={busy}>{busy ? "Please wait..." : register ? "Create account" : "Sign in"}</button>
      <p className="switch-auth">{register ? "Already registered?" : "New to DermaAI?"} <Link to={register ? "/login" : "/register"}>{register ? "Sign in" : "Create an account"}</Link></p>
      <p className="tiny center">By continuing, you understand that DermaAI provides educational guidance and is not a substitute for professional medical care.</p>
    </form></div></div>;
}

function Field({label, ...props}) { return <label className="field"><span>{label}</span><input {...props}/></label>; }

function Dashboard({profile}) {
  const [weather,setWeather] = useState(null);
  const [weatherMsg,setWeatherMsg] = useState("Allow location access to view local weather.");
  const [count,setCount] = useState(0);
  useEffect(() => {
    api.get("assessments/").then(r=>setCount(r.data.length)).catch(()=>{});
    if (!navigator.geolocation) { setWeatherMsg("Location is not supported by this browser."); return; }
    navigator.geolocation.getCurrentPosition(async pos => {
      try {
        const r = await api.get(`weather/?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}`);
        setWeather(r.data); setWeatherMsg("");
      } catch { setWeatherMsg("Weather information is currently unavailable."); }
    }, () => setWeatherMsg("Location permission was not granted. You can still use DermaAI."));
  }, []);
  const current = weather?.current || {};
  return <div className="page-content"><div className="hero-card"><div><span className="pill light-pill">YOUR PERSONAL SKIN SPACE</span><h1>Understand your skin.<br/><em>Find the right care.</em></h1><p>Record a concern, review helpful guidance and know when to contact a healthcare professional.</p><Link className="btn white-btn" to="/assessment"><Camera size={17}/> Start a skin assessment</Link></div><div className="hero-graphic"><div className="hero-circle"><HeartPulse size={64}/></div><span className="spark spark-a">✦</span><span className="spark spark-b">✧</span></div></div>
    <div className="section-heading"><div><span className="eyebrow">YOUR OVERVIEW</span><h2>At a glance</h2></div></div>
    <div className="stats-grid"><Stat icon={<Activity/>} label="Saved assessments" value={count} tint="violet"/><Stat icon={<UserRound/>} label="Profile status" value={profile?.skin_type ? "Updated" : "Incomplete"} tint="blue"/><Stat icon={<ShieldCheck/>} label="Health guidance" value="Informational" tint="green"/></div>
    <div className="content-grid"><section className="panel weather-panel"><div className="panel-title"><div className="icon-tile"><CloudSun/></div><div><h3>Local skin environment</h3><p className="muted">Weather context for your area</p></div></div>{weather ? <div className="weather-values"><div><strong>{Math.round(current.temperature_2m ?? 0)}°C</strong><span>Temperature</span></div><div><strong>{current.relative_humidity_2m ?? "--"}%</strong><span>Humidity</span></div><div><strong>{weather.uv_index_max ?? "--"}</strong><span>Daily max UV</span></div></div> : <p className="muted weather-message">{weatherMsg}</p>}<p className="tiny">Weather can provide context but cannot identify the cause of a skin concern. Source: Open-Meteo.</p></section>
      <section className="panel quick-panel"><h3>Helpful shortcuts</h3><Link to="/assessment" className="shortcut"><span className="shortcut-icon"><Camera/></span><span><b>New assessment</b><small>Record a skin concern</small></span><span className="arrow">→</span></Link><Link to="/history" className="shortcut"><span className="shortcut-icon"><History/></span><span><b>Assessment history</b><small>Review previous entries</small></span><span className="arrow">→</span></Link><Link to="/profile" className="shortcut"><span className="shortcut-icon"><UserRound/></span><span><b>Complete your profile</b><small>Add skin and location details</small></span><span className="arrow">→</span></Link></section></div>
    <div className="notice"><ShieldCheck size={19}/><div><b>A note about your health</b><p>DermaAI does not diagnose skin conditions. If symptoms are severe, rapidly worsening or concerning, contact a qualified healthcare professional. Seek emergency help for breathing difficulty or swelling of the lips, tongue or throat.</p></div></div>
  </div>;
}
function Stat({icon,label,value,tint}) { return <div className="stat-card"><div className={`stat-icon ${tint}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>; }

function AssessmentPage() {
  const [form,setForm] = useState({body_area:"face", symptoms:"", duration:"", itchiness:false, pain:false, fever:false, spreading:false});
  const [file,setFile] = useState(null);
  const [preview,setPreview] = useState("");
  const [result,setResult] = useState(null);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [camera,setCamera] = useState(false);
  const videoRef = useRef(null); const streamRef = useRef(null);
  function update(e) { const {name,value,type,checked} = e.target; setForm({...form,[name]:type==="checkbox"?checked:value}); }
  function chooseFile(f) { if (!f) return; if (!["image/jpeg","image/png","image/webp"].includes(f.type)) {setError("Please select a JPG, PNG or WEBP image.");return;} if (f.size>5*1024*1024) {setError("Image must be 5 MB or smaller.");return;} setFile(f); setPreview(URL.createObjectURL(f)); setError(""); }
  async function startCamera() {
    try { const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}); streamRef.current=stream; setCamera(true); setTimeout(()=>{if(videoRef.current) videoRef.current.srcObject=stream;},100); }
    catch { setError("Camera access was unavailable. Check browser permission or upload an image instead."); }
  }
  function takePhoto() { const video=videoRef.current; if(!video || !video.videoWidth) return; const canvas=document.createElement("canvas"); canvas.width=video.videoWidth; canvas.height=video.videoHeight; canvas.getContext("2d").drawImage(video,0,0); canvas.toBlob(blob=>{if(blob) chooseFile(new File([blob],"skin-photo.jpg",{type:"image/jpeg"}));},"image/jpeg",0.9); stopCamera(); }
  function stopCamera() { streamRef.current?.getTracks().forEach(t=>t.stop()); streamRef.current=null; setCamera(false); }
  useEffect(()=>()=>{streamRef.current?.getTracks().forEach(t=>t.stop()); if(preview) URL.revokeObjectURL(preview);},[]);
  async function submit(e) {
    e.preventDefault(); setBusy(true);setError("");setResult(null);
    const data=new FormData(); Object.entries(form).forEach(([k,v])=>data.append(k,v)); if(file)data.append("image",file);
    try { const r=await api.post("assessments/",data,{headers:{"Content-Type":"multipart/form-data"}});setResult(r.data); }
    catch(err) {setError(err.response?.data ? JSON.stringify(err.response.data) : "Could not submit assessment. Check that the backend is running.");}
    finally {setBusy(false);}
  }
  return <div className="page-content narrow"><div className="page-intro"><span className="eyebrow">SKIN HEALTH</span><h1>Skin concern assessment</h1><p>Share what you have noticed. Your answers are checked against safety rules to highlight symptoms that may need prompt attention. This is not a diagnosis.</p></div>
    <form className="panel assessment-form" onSubmit={submit}><div className="form-section"><h3>01 <span>Describe the concern</span></h3><label className="field"><span>Where is the concern?</span><select name="body_area" value={form.body_area} onChange={update}>{["face","scalp","neck","chest","back","arms","hands","legs","feet","other"].map(v=><option key={v} value={v}>{v[0].toUpperCase()+v.slice(1)}</option>)}</select></label><label className="field"><span>What have you noticed?</span><textarea name="symptoms" value={form.symptoms} onChange={update} rows="4" placeholder="Describe the appearance and any symptoms in your own words..." required maxLength="2000"/></label><label className="field"><span>How long have you noticed it?</span><input name="duration" value={form.duration} onChange={update} placeholder="e.g. A few days, two weeks"/></label></div>
      <div className="form-section"><h3>02 <span>Symptoms checklist</span></h3><p className="muted small">Select anything that applies.</p><div className="check-grid">{[["itchiness","Itching"],["pain","Pain or tenderness"],["fever","Fever"],["spreading","It is spreading"]].map(([k,label])=><label className="check-option" key={k}><input type="checkbox" name={k} checked={form[k]} onChange={update}/><span>{label}</span></label>)}</div></div>
      <div className="form-section"><h3>03 <span>Add a photograph (optional)</span></h3><p className="muted small">Use a clear, well-lit photo. Avoid including your face or identifying details if they are not needed. JPG, PNG or WEBP, up to 5 MB.</p>
        {camera ? <div className="camera-box"><video ref={videoRef} autoPlay playsInline/><div className="camera-actions"><button type="button" className="btn primary" onClick={takePhoto}>Capture photo</button><button type="button" className="btn secondary" onClick={stopCamera}>Cancel</button></div></div> : <div className="upload-box">{preview ? <div className="preview-wrap"><img src={preview} alt="Selected skin concern preview"/><button type="button" className="remove-photo" onClick={()=>{setFile(null);setPreview("");}}><X size={16}/></button></div> : <><div className="upload-icon"><Upload/></div><b>Choose a photograph</b><span className="muted small">or take a photo using your camera</span><div className="upload-actions"><label className="btn secondary">Upload image<input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e=>chooseFile(e.target.files?.[0])}/></label><button type="button" className="btn secondary" onClick={startCamera}><Camera size={16}/> Open camera</button></div></>}</div>}
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="notice compact"><ShieldCheck size={18}/><p>Your photo is saved with your account assessment. This version does not use a medical image AI to interpret it.</p></div>
      <button className="btn primary full" disabled={busy}>{busy?"Submitting...":"Submit skin concern"}</button>
    </form>
    {result && <section className="panel result-panel">{["urgent","prompt"].includes(result.guidance.urgency) && <div className="error-box" role="alert"><b>Safety alert · {result.guidance.urgency.toUpperCase()}</b><br/>{result.guidance.recommendation}</div>}<div className="result-heading"><span className="success-mark"><ShieldCheck/></span><div><span className="eyebrow">ASSESSMENT SAVED</span><h2>Your guidance</h2></div></div><div className={`urgency ${result.guidance.urgency}`}>Care level: {result.guidance.urgency.toUpperCase()}</div><h3>What this means</h3><p>{result.guidance.possible_explanation}</p><h3>Recommended next step</h3><p>{result.guidance.recommendation}</p>{result.guidance.alerts?.length>0 && <><h3>Important points</h3><ul>{result.guidance.alerts.map((x,i)=><li key={i}>{x}</li>)}</ul></>}<h3>General care information</h3><ul>{result.guidance.general_care.map((x,i)=><li key={i}>{x}</li>)}</ul><div className="notice"><b>Emergency guidance</b><p>{result.guidance.emergency_guidance}</p></div><p className="tiny">{result.guidance.image_analysis}</p><Link to="/history" className="btn secondary">View assessment history</Link></section>}
  </div>;
}

function HistoryPage() {
  const [items,setItems]=useState([]);const [error,setError]=useState("");
  useEffect(()=>{api.get("assessments/").then(r=>setItems(r.data)).catch(()=>setError("Unable to load assessments."));},[]);
  return <div className="page-content"><div className="page-intro"><span className="eyebrow">YOUR RECORDS</span><h1>Assessment history</h1><p>Review the skin concerns you have recorded.</p></div>{error&&<div className="error-box">{error}</div>}{items.length===0&&!error?<div className="panel empty-state"><History size={34}/><h3>No assessments yet</h3><p className="muted">Your submitted skin concerns will appear here.</p><Link to="/assessment" className="btn primary">Create assessment</Link></div>:<div className="history-list">{items.map(item=><div className="panel history-card" key={item.id}><div className="history-top"><div><span className="eyebrow">ASSESSMENT #{item.id}</span><h3>{item.body_area[0].toUpperCase()+item.body_area.slice(1)} concern</h3></div><span className={`urgency ${item.guidance?.urgency||"routine"}`}>{item.guidance?.urgency||"saved"}</span></div><p>{item.symptoms}</p><div className="history-meta">{new Date(item.created_at).toLocaleString()} {item.image_url&&" • Photograph attached"}</div>{item.image_url&&<a href={item.image_url} target="_blank" rel="noreferrer" className="text-link">View attached image</a>}<p className="small muted">{item.guidance?.recommendation}</p></div>)}</div>}</div>;
}

function ProfilePage({profile,onSaved}) {
  const [form,setForm]=useState(profile||{});const [message,setMessage]=useState("");const [error,setError]=useState("");
  useEffect(()=>setForm(profile||{}),[profile]);
  function change(e){setForm({...form,[e.target.name]:e.target.value});}
  async function submit(e){e.preventDefault();setMessage("");setError("");try{await api.patch("auth/profile/",form);setMessage("Profile updated successfully.");onSaved();}catch{setError("Could not save profile. Please check your details.");}}
  return <div className="page-content narrow"><div className="page-intro"><span className="eyebrow">ACCOUNT SETTINGS</span><h1>My profile</h1><p>Manage the information used to personalise your experience.</p></div><form className="panel profile-form" onSubmit={submit}><div className="field-row"><Field label="First name" name="first_name" value={form.first_name||""} onChange={change}/><Field label="Last name" name="last_name" value={form.last_name||""} onChange={change}/></div><Field label="Email address" value={form.email||""} disabled/><Field label="Age" name="age" type="number" min="1" max="120" value={form.age||""} onChange={change}/><label className="field"><span>Skin tone (optional)</span><select name="skin_tone" value={form.skin_tone||""} onChange={change}><option value="">Prefer not to say</option>{["fair","light","medium","olive","brown","deep"].map(x=><option key={x} value={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}</select></label><label className="field"><span>Skin type (optional)</span><select name="skin_type" value={form.skin_type||""} onChange={change}><option value="">Not specified</option>{["normal","dry","oily","combination","sensitive"].map(x=><option key={x} value={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}</select></label><div className="field-row"><Field label="City / suburb" name="city" value={form.city||""} onChange={change} placeholder="e.g. Pretoria"/><Field label="Country" name="country" value={form.country||"South Africa"} onChange={change}/></div><div className="form-section"><h3>Emergency contact <span>Optional</span></h3><Field label="Contact name" name="emergency_contact_name" value={form.emergency_contact_name||""} onChange={change}/><div className="field-row"><Field label="Phone number" name="emergency_contact_phone" value={form.emergency_contact_phone||""} onChange={change}/><Field label="Relationship" name="emergency_contact_relationship" value={form.emergency_contact_relationship||""} onChange={change}/></div></div>{message&&<div className="success-box">{message}</div>}{error&&<div className="error-box">{error}</div>}<button className="btn primary">Save profile</button></form><p className="tiny privacy-copy">Only provide information you are comfortable sharing. Skin tone and skin type are optional and should not be used to assume a diagnosis.</p></div>;
}


function TrackingPage() {
  const [items,setItems]=useState([]); const [error,setError]=useState("");
  useEffect(()=>{api.get("assessments/").then(r=>setItems(r.data)).catch(()=>setError("Unable to load your progress history."));},[]);
  const followups=items.flatMap(item=>[3,7,14,30].map(day=>({id:`${item.id}-${day}`,item,day,date:new Date(new Date(item.created_at).getTime()+day*86400000)}))).sort((a,b)=>a.date-b.date);
  return <div className="page-content"><div className="page-intro"><span className="eyebrow">YOUR SKIN JOURNEY</span><h1>Progress & follow-ups</h1><p>Review your photo history and the suggested 3, 7, 14 and 30-day check-in dates.</p></div>
    <div className="notice"><ShieldCheck size={18}/><p>Follow-up dates are calculated from each assessment. This demo does not send push notifications or reminders automatically; use your calendar to set reminders.</p></div>
    <div className="section-heading"><h2>Scheduled check-ins</h2></div>
    {followups.length===0?<div className="panel empty-state"><History/><h3>No progress records yet</h3><p>Create an assessment to start tracking.</p><Link className="btn primary" to="/assessment">Add assessment</Link></div>:<div className="history-list">{followups.map(f=><div className="panel history-card" key={f.id}><div className="history-top"><div><span className="eyebrow">{f.day}-DAY FOLLOW-UP</span><h3>{f.item.body_area} assessment #{f.item.id}</h3></div><span className="urgency routine">Check-in</span></div><p>{f.date.toLocaleDateString()} — record whether symptoms have improved, stayed the same or worsened.</p><span className="history-meta">Original assessment: {new Date(f.item.created_at).toLocaleDateString()}</span></div>)}</div>}
    <div className="section-heading"><h2>Before-and-after photo history</h2></div>
    {items.filter(x=>x.image_url).length<2?<div className="panel"><p className="muted small">Add photographs to multiple assessments over time to build a visual history. Photos are displayed in date order; this demo does not perform automated image comparison.</p>{items.filter(x=>x.image_url).map(x=><p key={x.id}><a className="text-link" href={x.image_url} target="_blank" rel="noreferrer">Assessment #{x.id} · {new Date(x.created_at).toLocaleDateString()}</a></p>)}</div>:<div className="content-grid">{items.filter(x=>x.image_url).map(x=><div className="panel" key={x.id}><b>Assessment #{x.id}</b><p className="tiny">{new Date(x.created_at).toLocaleDateString()}</p><img src={x.image_url} alt={`Skin progress photo ${x.id}`} style={{width:"100%",maxHeight:260,objectFit:"contain",borderRadius:10}}/></div>)}</div>}
    {error&&<div className="error-box">{error}</div>}
  </div>;
}

function DirectoryPage({profile}) {
  const city=profile?.city||"Pretoria"; const country=profile?.country||"South Africa"; const query=encodeURIComponent(`clinic dermatologist near ${city}, ${country}`);
  return <div className="page-content narrow"><div className="page-intro"><span className="eyebrow">PROFESSIONAL CARE</span><h1>Find healthcare professionals</h1><p>Search for nearby clinics, general practitioners and dermatologists.</p></div><div className="panel"><div className="panel-title"><span className="icon-tile"><MapPin/></span><div><h3>Care near {city}</h3><p className="muted small">Search results are provided by OpenStreetMap. Verify credentials, services and availability directly.</p></div></div><div className="upload-actions"><a className="btn primary" href={`https://www.openstreetmap.org/search?query=${query}`} target="_blank" rel="noreferrer">Nearby clinics</a><a className="btn secondary" href={`https://www.google.com/maps/search/${query}`} target="_blank" rel="noreferrer">Dermatologists</a></div></div><div className="notice"><ShieldCheck size={18}/><p>DermaAI does not endorse or verify individual providers. In an emergency, contact local emergency services or go to the nearest emergency department.</p></div></div>;
}

function AdminDashboard() {
  const [data,setData]=useState(null); const [error,setError]=useState("");
  useEffect(()=>{api.get("admin-overview/").then(r=>setData(r.data)).catch(()=>setError("Administrator access is required, or the dashboard could not be loaded."));},[]);
  return <div className="page-content"><div className="page-intro"><span className="eyebrow">SYSTEM MANAGEMENT</span><h1>Admin dashboard</h1><p>High-level usage and safety overview. Patient photographs and symptom descriptions are not shown here.</p></div>{error&&<div className="error-box">{error}</div>}{data&&<><div className="stats-grid"><div className="stat-card"><div className="stat-icon violet"><UserRound/></div><div><span>Registered users</span><strong>{data.users}</strong></div></div><div className="stat-card"><div className="stat-icon blue"><Activity/></div><div><span>Assessments</span><strong>{data.assessments}</strong></div></div><div className="stat-card"><div className="stat-icon green"><ShieldCheck/></div><div><span>Urgent flags</span><strong>{data.urgent_assessments}</strong></div></div></div><div className="section-heading"><h2>Recent assessment activity</h2></div><div className="panel history-list">{data.recent_assessments.map(a=><div className="history-top" key={a.id}><div><b>#{a.id} · {a.username}</b><p className="tiny">{a.body_area} · {new Date(a.created_at).toLocaleString()}</p></div><span className={`urgency ${a.urgency}`}>{a.urgency}</span></div>)}</div></>}</div>;
}

export default App;

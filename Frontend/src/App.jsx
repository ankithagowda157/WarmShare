import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Heart, HandHeart, Package, MapPin, Clock3, Plus, RefreshCw, CheckCircle2, AlertCircle, Snowflake, Truck } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API });
const emptyForm = { shelterName: "", contactName: "", location: "", item: "Blankets", description: "", quantityNeeded: 20, urgent: false };

function App() {
  const [requests, setRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [tab, setTab] = useState("requests");
  const [form, setForm] = useState(emptyForm);
  const [pledge, setPledge] = useState({ requestId: "", donorName: "", phone: "", quantity: 1 });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [r, d] = await Promise.all([api.get("/requests"), api.get("/donations")]);
      setRequests(r.data); setDonations(d.data); setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Cannot connect to the server. Check that the backend and MongoDB are running.");
    } finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, []);

  const stats = useMemo(() => ({
    requests: requests.length,
    needed: requests.reduce((sum, r) => sum + (r.quantityRemaining || 0), 0),
    pledged: donations.reduce((sum, d) => sum + d.quantity, 0),
    delivered: donations.filter(d => d.status === "Delivered").reduce((sum, d) => sum + d.quantity, 0)
  }), [requests, donations]);

  const submitRequest = async (e) => {
    e.preventDefault(); setMessage(""); setError("");
    try {
      await api.post("/requests", form);
      setMessage("Shelter request published successfully.");
      setForm(emptyForm); await loadData();
    } catch (e) { setError(e.response?.data?.message || "Could not publish request."); }
  };

  const submitPledge = async (e) => {
    e.preventDefault(); setMessage(""); setError("");
    try {
      await api.post("/donations", pledge);
      setMessage("Thank you! Your donation has been pledged.");
      setPledge({ requestId: "", donorName: "", phone: "", quantity: 1 });
      await loadData();
    } catch (e) { setError(e.response?.data?.message || "Could not submit pledge."); }
  };

  const markDelivered = async (id) => {
    setMessage(""); setError("");
    try { await api.patch(`/donations/${id}/deliver`); setMessage("Donation marked as delivered."); await loadData(); }
    catch (e) { setError(e.response?.data?.message || "Could not update delivery."); }
  };

  const selectedRequest = requests.find(r => r._id === pledge.requestId);

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-icon"><Heart size={21} fill="currentColor" /></span><span>Warm<span>Share</span></span></a>
      <nav>
        <button className={tab === "requests" ? "nav-link active" : "nav-link"} onClick={() => setTab("requests")}>Find help</button>
        <button className={tab === "shelter" ? "nav-link active" : "nav-link"} onClick={() => setTab("shelter")}>For shelters</button>
        <button className={tab === "donations" ? "nav-link active" : "nav-link"} onClick={() => setTab("donations")}>Track donations</button>
      </nav>
      <button className="refresh-btn" onClick={loadData} title="Refresh"><RefreshCw size={17}/></button>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Snowflake size={15}/> THIS WINTER, SHARE THE WARMTH</div>
          <h1>A little warmth.<br/><em>A lot of hope.</em></h1>
          <p>Connect what you have with someone who needs it. Give blankets, warm clothes and comfort to people facing the cold.</p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => setTab("requests")}><HandHeart size={18}/> Give warmth</button>
            <button className="outline-btn" onClick={() => setTab("shelter")}>Request support</button>
          </div>
          <div className="hero-note"><span className="dot"></span> Every contribution makes a difference.</div>
        </div>
        <div className="hero-art">
          <div className="sun"></div><div className="snow snow1">✳</div><div className="snow snow2">✳</div>
          <div className="art-card"><div className="scarf">〰</div><div className="hands">♡</div><strong>Warmth is<br/>meant to be shared.</strong><small>Give what you can.</small></div>
          <div className="floating-tag"><Heart size={15} fill="currentColor"/> Kindness keeps us warm</div>
        </div>
      </section>

      {(message || error) && <div className={error ? "alert error" : "alert success"}><span>{error ? <AlertCircle size={18}/> : <CheckCircle2 size={18}/>}</span>{error || message}<button onClick={() => {setError("");setMessage("");}}>×</button></div>}

      <section className="stats-grid">
        <Stat icon={<Package/>} label="Active requests" value={stats.requests}/>
        <Stat icon={<Snowflake/>} label="Items still needed" value={stats.needed}/>
        <Stat icon={<HandHeart/>} label="Items pledged" value={stats.pledged}/>
        <Stat icon={<Truck/>} label="Items delivered" value={stats.delivered}/>
      </section>

      {tab === "requests" && <section className="content-section">
        <div className="section-heading"><div><div className="eyebrow">MAKE AN IMPACT</div><h2>People need your warmth</h2><p>Browse requests from shelters and pledge what you can.</p></div><span className="count-pill">{requests.length} requests</span></div>
        {loading ? <div className="empty">Loading requests…</div> : requests.length === 0 ? <div className="empty"><Package size={32}/><h3>No requests yet</h3><p>Shelter requests will appear here. You can add a sample request from the shelter page.</p><button className="primary-btn" onClick={() => setTab("shelter")}>Add a request</button></div> :
          <div className="request-grid">{requests.map(r => <article className="request-card" key={r._id}>
            <div className="card-top"><span className="item-icon">{r.item.toLowerCase().includes("cloth") ? "🧥" : r.item.toLowerCase().includes("sock") ? "🧦" : "🧣"}</span>{r.urgent && <span className="urgent">Urgent need</span>}</div>
            <h3>{r.quantityRemaining} {r.item} needed</h3><p className="shelter">{r.shelterName}</p>
            <p className="location"><MapPin size={14}/>{r.location}</p>
            {r.description && <p className="description">{r.description}</p>}
            <div className="progress-label"><span>Need progress</span><b>{r.quantityNeeded - r.quantityRemaining}/{r.quantityNeeded} pledged</b></div>
            <div className="progress"><span style={{width: `${Math.min(100, ((r.quantityNeeded-r.quantityRemaining)/r.quantityNeeded)*100)}%`}}/></div>
            <button className="card-btn" disabled={r.quantityRemaining === 0} onClick={() => {setPledge(p => ({...p, requestId:r._id, quantity:1})); document.getElementById("pledge-form")?.scrollIntoView({behavior:"smooth"});}}>Pledge items <span>→</span></button>
          </article>)}</div>}
        <div className="pledge-panel" id="pledge-form"><div className="panel-intro"><div className="panel-icon"><HandHeart/></div><h3>Make a donation pledge</h3><p>Choose a shelter request and tell us what you can contribute.</p></div>
          <form onSubmit={submitPledge} className="form-grid">
            <Field label="Your name"><input required value={pledge.donorName} onChange={e=>setPledge({...pledge,donorName:e.target.value})} placeholder="Enter your name"/></Field>
            <Field label="Phone number (optional)"><input value={pledge.phone} onChange={e=>setPledge({...pledge,phone:e.target.value})} placeholder="Contact number"/></Field>
            <Field label="Choose a request"><select required value={pledge.requestId} onChange={e=>setPledge({...pledge,requestId:e.target.value,quantity:1})}><option value="">Select a shelter request</option>{requests.filter(r=>r.quantityRemaining>0).map(r=><option key={r._id} value={r._id}>{r.shelterName} — {r.item} ({r.quantityRemaining} left)</option>)}</select></Field>
            <Field label={`Quantity${selectedRequest ? ` (max ${selectedRequest.quantityRemaining})` : ""}`}><input required type="number" min="1" max={selectedRequest?.quantityRemaining || 9999} value={pledge.quantity} onChange={e=>setPledge({...pledge,quantity:Number(e.target.value)})}/></Field>
            <button className="primary-btn submit-btn" disabled={!requests.some(r=>r.quantityRemaining>0)}>Confirm pledge <Heart size={17}/></button>
          </form>
        </div>
      </section>}

      {tab === "shelter" && <section className="content-section narrow">
        <div className="section-heading"><div><div className="eyebrow">SHELTER PARTNERS</div><h2>Tell us what you need</h2><p>Create a request so donors can send support your way.</p></div></div>
        <form className="large-form" onSubmit={submitRequest}>
          <Field label="Shelter / NGO name"><input required value={form.shelterName} onChange={e=>setForm({...form,shelterName:e.target.value})} placeholder="e.g. Hope Community Shelter"/></Field>
          <Field label="Contact person (optional)"><input value={form.contactName} onChange={e=>setForm({...form,contactName:e.target.value})} placeholder="Contact person's name"/></Field>
          <Field label="Shelter location"><input required value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="City, area or address"/></Field>
          <div className="two-col"><Field label="Item needed"><select value={form.item} onChange={e=>setForm({...form,item:e.target.value})}>{["Blankets","Winter clothes","Jackets","Sweaters","Socks","Other warm items"].map(x=><option key={x}>{x}</option>)}</select></Field><Field label="Quantity needed"><input required type="number" min="1" value={form.quantityNeeded} onChange={e=>setForm({...form,quantityNeeded:Number(e.target.value)})}/></Field></div>
          <Field label="Describe the need (optional)"><textarea rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Tell donors who will receive these items…"/></Field>
          <label className="check-row"><input type="checkbox" checked={form.urgent} onChange={e=>setForm({...form,urgent:e.target.checked})}/><span><b>Mark as urgent</b><small>Urgent requests are shown at the top of the list.</small></span></label>
          <button className="primary-btn full-btn" type="submit"><Plus size={18}/> Publish shelter request</button>
        </form>
      </section>}

      {tab === "donations" && <section className="content-section">
        <div className="section-heading"><div><div className="eyebrow">FOLLOW THE GOOD</div><h2>Donation tracking</h2><p>See pledges and update them when items reach the shelter.</p></div><span className="count-pill">{donations.length} donations</span></div>
        {donations.length === 0 ? <div className="empty"><Truck size={32}/><h3>No donations to track yet</h3><p>Donor pledges will appear here.</p></div> : <div className="table-wrap"><table><thead><tr><th>Donor</th><th>Shelter / request</th><th>Quantity</th><th>Status</th><th>Action</th></tr></thead><tbody>{donations.map(d=><tr key={d._id}><td><b>{d.donorName}</b><small>{d.phone || "No phone provided"}</small></td><td>{d.request?.shelterName || "Shelter"}<small>{d.request?.item || "Donation"} · {d.request?.location || ""}</small></td><td>{d.quantity}</td><td><span className={d.status === "Delivered" ? "status delivered" : "status pledged"}>{d.status}</span></td><td>{d.status === "Pledged" ? <button className="small-btn" onClick={()=>markDelivered(d._id)}>Mark delivered</button> : <span className="done"><CheckCircle2 size={15}/> Complete</span>}</td></tr>)}</tbody></table></div>}
        <div className="status-key"><b>Donation journey</b><div><span className="status pledged">Pledged</span><span className="arrow">→</span><span className="status delivered">Delivered</span></div><small>When a donor confirms delivery, the pledge status is updated.</small></div>
      </section>}
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-icon"><Heart size={17} fill="currentColor"/></span>Warm<span>Share</span></a><p>Sharing warmth, building hope. ♡</p><small>WarmShare community donation platform</small></footer>
  </div>;
}

function Stat({icon,label,value}) { return <div className="stat-card"><span className="stat-icon">{icon}</span><div><strong>{value}</strong><small>{label}</small></div></div>; }
function Field({label,children}) { return <label className="field"><span>{label}</span>{children}</label>; }

export default App;
import { useState, useEffect } from "react";

// ── Design tokens ──────────────────────────────────────────────
const C = {
  green: "#1D9E75", greenDk: "#0F6E56", greenLt: "#E1F5EE",
  amber: "#EF9F27", amberLt: "#FAEEDA",
  dark: "#2C2C2A", muted: "#888780", border: "#D3D1C7",
  bg: "#F7F6F2", white: "#FFFFFF",
  red: "#E24B4A", redLt: "#FCEBEB",
  blue: "#378ADD", blueLt: "#E6F1FB",
};

// ── Seed data ───────────────────────────────────────────────────
const SEED_BATCHES = [
  { id:"WB-001", company:"TextilePro Ltd", type:"Textile", sub:"Wool Offcuts", category:"non-perishable", qty:500, unit:"kg", location:"Chennai", status:"available", posted:"2026-04-30", desc:"High-grade wool offcuts from premium garment mfg.", contact:"textilpro@email.com", patent_ref:"Claim 1(a)" },
  { id:"WB-002", company:"PlastiKraft Pvt", type:"Plastic", sub:"HDPE Granules", category:"non-perishable", qty:1200, unit:"kg", location:"Coimbatore", status:"pickup_scheduled", posted:"2026-05-01", desc:"Clean HDPE granules from injection moulding.", contact:"plastikraft@email.com", patent_ref:"Claim 2" },
  { id:"WB-003", company:"FreshPack Co", type:"Food/Organic", sub:"Fruit Pulp Residue", category:"perishable", qty:300, unit:"kg", location:"Chennai", status:"available", posted:"2026-05-04", desc:"Fruit pulp residue from juice manufacturing. Time-sensitive.", contact:"freshpack@email.com", patent_ref:"Claim 3" },
  { id:"WB-004", company:"MetalWorks India", type:"Metal", sub:"Mild Steel Scrap", category:"non-perishable", qty:800, unit:"kg", location:"Pune", status:"matched", posted:"2026-04-28", desc:"Mild steel off-cuts from sheet metal fabrication.", contact:"metalworks@email.com", patent_ref:"Claim 1(d)" },
  { id:"WB-005", company:"PackRight Co", type:"Paper", sub:"Cardboard Waste", category:"non-perishable", qty:2000, unit:"kg", location:"Mumbai", status:"available", posted:"2026-05-03", desc:"Clean cardboard from packaging operations.", contact:"packright@email.com", patent_ref:"Claim 1(a)" },
  { id:"WB-006", company:"WoodCraft Exports", type:"Wood", sub:"Teak Sawdust", category:"non-perishable", qty:300, unit:"kg", location:"Bengaluru", status:"available", posted:"2026-05-02", desc:"Fine teak sawdust from furniture manufacturing.", contact:"woodcraft@email.com", patent_ref:"Claim 1(a)" },
];

const SEED_REQUESTS = [
  { id:"REQ-001", batchId:"WB-001", requestor:"CraftWeavers SME", qty:200, unit:"kg", message:"Need wool offcuts for handicraft production.", status:"pending", date:"2026-05-03" },
  { id:"REQ-002", batchId:"WB-005", requestor:"GreenPaper Mills", qty:1500, unit:"kg", message:"Cardboard for recycled paper manufacturing.", status:"approved", date:"2026-05-04" },
];

const SEED_PICKUPS = [
  { id:"PU-001", batchId:"WB-002", scheduledDate:"2026-05-06", vehicle:"TN-01-AB-1234", driver:"Rajan M", status:"scheduled", notes:"Perishable — priority pickup" },
  { id:"PU-002", batchId:"WB-004", scheduledDate:"2026-05-05", vehicle:"MH-12-CD-5678", driver:"Suresh K", status:"completed", notes:"Delivered to MetalRecycle Hub" },
];

const WASTE_TYPES = ["Textile","Plastic","Metal","Wood","Chemical","Paper","Food/Organic","Electronic"];
const LOCATIONS = ["Chennai","Coimbatore","Bengaluru","Mumbai","Pune","Hyderabad","Delhi","Kolkata"];

// ── Helpers ─────────────────────────────────────────────────────
const badge = (label, color, bg) => (
  <span style={{ background: bg, color, fontSize: 11, fontWeight: 600, padding: "2px 10px", borderRadius: 20, whiteSpace: "nowrap" }}>{label}</span>
);

const statusBadge = (s) => {
  const map = {
    available:        ["#0F6E56", "#E1F5EE", "Available"],
    pickup_scheduled: ["#185FA5", "#E6F1FB", "Pickup Scheduled"],
    matched:          ["#854F0B", "#FAEEDA", "Matched"],
    completed:        ["#444441", "#D3D1C7", "Completed"],
    pending:          ["#854F0B", "#FAEEDA", "Pending"],
    approved:         ["#0F6E56", "#E1F5EE", "Approved"],
    scheduled:        ["#185FA5", "#E6F1FB", "Scheduled"],
  };
  const [c, bg, lbl] = map[s] || ["#444", "#eee", s];
  return badge(lbl, c, bg);
};

const Card = ({ children, style = {} }) => (
  <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, padding: "20px 24px", ...style }}>
    {children}
  </div>
);

const Btn = ({ children, onClick, variant = "primary", small, style = {} }) => {
  const styles = {
    primary: { background: C.green, color: C.white, border: "none" },
    outline: { background: "transparent", color: C.green, border: `1.5px solid ${C.green}` },
    ghost:   { background: "transparent", color: C.muted, border: `1px solid ${C.border}` },
    danger:  { background: C.redLt, color: C.red, border: `1px solid ${C.red}` },
  };
  return (
    <button onClick={onClick} style={{ ...styles[variant], borderRadius: 8, padding: small ? "6px 14px" : "10px 20px", cursor: "pointer", fontSize: small ? 13 : 14, fontWeight: 600, transition: "opacity .15s", ...style }}
      onMouseEnter={e => e.target.style.opacity = ".85"} onMouseLeave={e => e.target.style.opacity = "1"}>
      {children}
    </button>
  );
};

const Input = ({ label, ...props }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: "block", fontSize: 13, color: C.muted, marginBottom: 6, fontWeight: 500 }}>{label}</label>}
    <input style={{ width: "100%", padding: "10px 14px", border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, boxSizing: "border-box", outline: "none", fontFamily: "inherit" }} {...props} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: "block", fontSize: 13, color: C.muted, marginBottom: 6, fontWeight: 500 }}>{label}</label>}
    <select style={{ width: "100%", padding: "10px 14px", border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, background: C.white, fontFamily: "inherit" }} {...props}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const Textarea = ({ label, ...props }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: "block", fontSize: 13, color: C.muted, marginBottom: 6, fontWeight: 500 }}>{label}</label>}
    <textarea style={{ width: "100%", padding: "10px 14px", border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, minHeight: 90, resize: "vertical", fontFamily: "inherit", boxSizing: "border-box" }} {...props} />
  </div>
);

// ── Navbar ───────────────────────────────────────────────────────
function Navbar({ page, setPage, user, setUser }) {
  const navItems = [
    { key: "home", label: "Home" },
    { key: "marketplace", label: "Marketplace" },
    { key: "register-waste", label: "Register Waste" },
    { key: "logistics", label: "Logistics" },
    { key: "dashboard", label: "Dashboard" },
  ];
  return (
    <nav style={{ background: C.white, borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 100 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 62 }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => setPage("home")}>
          <div style={{ width: 34, height: 34, background: C.green, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z" fill="white"/></svg>
          </div>
          <span style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 700, color: C.green, letterSpacing: -0.5 }}>Eco<span style={{ color: C.dark }}>Forge</span></span>
          <span style={{ fontSize: 10, color: C.muted, background: C.bg, padding: "2px 8px", borderRadius: 20, border: `1px solid ${C.border}` }}>Patent IN202641045503</span>
        </div>

        {/* Nav items */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {navItems.map(({ key, label }) => (
            <button key={key} onClick={() => setPage(key)} style={{ background: page === key ? C.greenLt : "transparent", color: page === key ? C.greenDk : C.muted, border: "none", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: page === key ? 600 : 400 }}>
              {label}
            </button>
          ))}
          {user ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.greenLt, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, color: C.greenDk }}>{user.company[0]}</div>
              <button onClick={() => setUser(null)} style={{ background: "transparent", color: C.muted, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12 }}>Logout</button>
            </div>
          ) : (
            <Btn onClick={() => setPage("auth")} small style={{ marginLeft: 8 }}>Sign In</Btn>
          )}
        </div>
      </div>
    </nav>
  );
}

// ── Home Page ────────────────────────────────────────────────────
function HomePage({ setPage, user }) {
  const stats = [
    { v: "4", label: "Patent Modules", sub: "Claims 1–10" },
    { v: "12K+", label: "Tonnes Matched", sub: "Circular reuse" },
    { v: "340+", label: "Industries", sub: "Connected" },
    { v: "18", label: "Cities", sub: "Covered" },
  ];
  const modules = [
    { icon: "⚗", title: "Waste Segregation", desc: "Classify waste into perishable/non-perishable at source. Each batch gets a unique ID for chain-of-custody tracking.", claim: "Claims 1(a), 2" },
    { icon: "🚛", title: "Logistics Coordination", desc: "Schedule pickups based on waste type. Perishable waste gets priority routing. Full chain-of-custody records.", claim: "Claims 1(c), 3" },
    { icon: "🔄", title: "Circular Supply Matching", desc: "Map waste output from large industries to demand from small/medium enterprises. Close the circular loop.", claim: "Claims 1(d), 10" },
    { icon: "📊", title: "Digital Dashboard", desc: "KPIs, sustainability scores, ESG reports, and optional IoT monitoring integration.", claim: "Claims 7, 8, 9" },
  ];
  return (
    <div>
      {/* Hero */}
      <div style={{ background: `linear-gradient(135deg, ${C.greenDk} 0%, ${C.green} 100%)`, color: C.white, padding: "80px 24px", textAlign: "center" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.15)", padding: "6px 16px", borderRadius: 20, fontSize: 12, marginBottom: 24 }}>
            🏆 Indian Patent Application No. IN202641045503 A1 — Published 24 Apr 2026
          </div>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 48, fontWeight: 700, margin: "0 0 16px", lineHeight: 1.2 }}>
            Industrial Waste → <br/>Circular Resource
          </h1>
          <p style={{ fontSize: 18, opacity: 0.85, margin: "0 0 36px", lineHeight: 1.6 }}>
            A patented platform for waste segregation, logistics tracking, and circular supply matching — connecting industries to transform by-products into value.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Btn onClick={() => setPage("auth")} style={{ background: C.white, color: C.greenDk, fontSize: 15, padding: "12px 28px" }}>
              Register Your Industry
            </Btn>
            <Btn onClick={() => setPage("marketplace")} variant="outline" style={{ borderColor: "rgba(255,255,255,0.6)", color: C.white, fontSize: 15, padding: "12px 28px" }}>
              Browse Marketplace
            </Btn>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 24px" }}>
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 60 }}>
          {stats.map(s => (
            <Card key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 36, fontWeight: 700, color: C.green, fontFamily: "Georgia, serif" }}>{s.v}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.dark, marginTop: 4 }}>{s.label}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{s.sub}</div>
            </Card>
          ))}
        </div>

        {/* Patent Modules */}
        <h2 style={{ fontFamily: "Georgia, serif", fontSize: 28, color: C.dark, textAlign: "center", marginBottom: 8 }}>Four Patented System Modules</h2>
        <p style={{ textAlign: "center", color: C.muted, marginBottom: 40, fontSize: 15 }}>Exactly as described in Indian Patent Application IN202641045503</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20, marginBottom: 60 }}>
          {modules.map(m => (
            <Card key={m.title} style={{ borderTop: `3px solid ${C.green}` }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{m.icon}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: C.dark, marginBottom: 8 }}>{m.title}</div>
              <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.6, margin: "0 0 12px" }}>{m.desc}</p>
              <span style={{ fontSize: 11, color: C.green, background: C.greenLt, padding: "3px 10px", borderRadius: 20 }}>{m.claim}</span>
            </Card>
          ))}
        </div>

        {/* CTA */}
        <Card style={{ background: C.greenLt, border: `1px solid ${C.green}`, textAlign: "center", padding: "40px 24px" }}>
          <h3 style={{ fontFamily: "Georgia, serif", fontSize: 24, color: C.greenDk, margin: "0 0 12px" }}>Ready to close the waste loop?</h3>
          <p style={{ color: C.green, margin: "0 0 24px" }}>Register your industry to list waste or request materials from verified suppliers.</p>
          <Btn onClick={() => setPage("auth")}>Get Started — It's Free</Btn>
        </Card>
      </div>
    </div>
  );
}

// ── Auth Page ────────────────────────────────────────────────────
function AuthPage({ setUser, setPage }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ company: "", email: "", password: "", type: "Manufacturer", location: "Chennai" });
  const [msg, setMsg] = useState("");

  const handleSubmit = () => {
    if (!form.company || !form.email || !form.password) { setMsg("Please fill all fields."); return; }
    setUser({ company: form.company, email: form.email, type: form.type, location: form.location });
    setPage("dashboard");
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.bg, padding: 24 }}>
      <Card style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 22, fontWeight: 700, color: C.green }}>EcoForge</div>
          <div style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>Circular Waste Matching Platform</div>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          {["login", "register"].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{ flex: 1, padding: "8px", background: mode === m ? C.green : "transparent", color: mode === m ? C.white : C.muted, border: `1px solid ${mode === m ? C.green : C.border}`, borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
              {m === "login" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>
        <Input label="Company / Industry Name" placeholder="e.g. TextilePro Ltd" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
        <Input label="Email Address" type="email" placeholder="you@company.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <Input label="Password" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        {mode === "register" && (
          <>
            <Select label="Industry Type" options={["Manufacturer", "Recycler", "Small/Medium Enterprise", "Logistics"]} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} />
            <Select label="Location" options={LOCATIONS} value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
          </>
        )}
        {msg && <div style={{ color: C.red, fontSize: 13, marginBottom: 12 }}>{msg}</div>}
        <Btn onClick={handleSubmit} style={{ width: "100%" }}>{mode === "login" ? "Sign In" : "Create Account"}</Btn>
      </Card>
    </div>
  );
}

// ── Marketplace ──────────────────────────────────────────────────
function Marketplace({ batches, setBatches, user, setPage }) {
  const [filter, setFilter] = useState({ type: "All", location: "All", category: "All", search: "" });
  const [requesting, setRequesting] = useState(null);
  const [reqForm, setReqForm] = useState({ qty: "", message: "" });
  const [toast, setToast] = useState("");

  const filtered = batches.filter(b =>
    b.status === "available" &&
    (filter.type === "All" || b.type === filter.type) &&
    (filter.location === "All" || b.location === filter.location) &&
    (filter.category === "All" || b.category === filter.category) &&
    (b.sub.toLowerCase().includes(filter.search.toLowerCase()) || b.company.toLowerCase().includes(filter.search.toLowerCase()))
  );

  const submitRequest = () => {
    if (!user) { setPage("auth"); return; }
    if (!reqForm.qty) return;
    setBatches(prev => prev.map(b => b.id === requesting.id ? { ...b, status: "matched" } : b));
    setToast(`Request sent for ${requesting.sub}! The supplier will contact you.`);
    setRequesting(null);
    setTimeout(() => setToast(""), 4000);
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 28, color: C.dark, marginBottom: 4 }}>Waste Marketplace</h2>
      <p style={{ color: C.muted, marginBottom: 28, fontSize: 14 }}>Supply-matching module — Patent Claim 1(d): match waste to downstream demand</p>

      {/* Filters */}
      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 12 }}>
          <input placeholder="Search waste type or company..." value={filter.search} onChange={e => setFilter({ ...filter, search: e.target.value })} style={{ padding: "10px 14px", border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, outline: "none" }} />
          <select value={filter.type} onChange={e => setFilter({ ...filter, type: e.target.value })} style={{ padding: "10px 14px", border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, background: C.white }}>
            <option value="All">All Types</option>
            {WASTE_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <select value={filter.location} onChange={e => setFilter({ ...filter, location: e.target.value })} style={{ padding: "10px 14px", border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, background: C.white }}>
            <option value="All">All Locations</option>
            {LOCATIONS.map(l => <option key={l}>{l}</option>)}
          </select>
          <select value={filter.category} onChange={e => setFilter({ ...filter, category: e.target.value })} style={{ padding: "10px 14px", border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 14, background: C.white }}>
            <option value="All">All Categories</option>
            <option value="perishable">Perishable</option>
            <option value="non-perishable">Non-Perishable</option>
          </select>
        </div>
      </Card>

      {toast && (
        <div style={{ background: C.greenLt, border: `1px solid ${C.green}`, borderRadius: 8, padding: "12px 20px", marginBottom: 20, color: C.greenDk, fontSize: 14 }}>
          ✓ {toast}
        </div>
      )}

      <div style={{ marginBottom: 12, color: C.muted, fontSize: 13 }}>{filtered.length} listing{filtered.length !== 1 ? "s" : ""} available</div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 18 }}>
        {filtered.map(b => (
          <Card key={b.id} style={{ position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.dark }}>{b.sub}</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{b.company}</div>
              </div>
              {statusBadge(b.status)}
            </div>
            <p style={{ fontSize: 13, color: C.muted, margin: "0 0 14px", lineHeight: 1.5 }}>{b.desc}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
              {badge(b.type, "#185FA5", "#E6F1FB")}
              {badge(b.category === "perishable" ? "⚡ Perishable" : "Non-Perishable", b.category === "perishable" ? "#A32D2D" : "#3B6D11", b.category === "perishable" ? "#FCEBEB" : "#EAF3DE")}
              {badge(`${b.qty} ${b.unit}`, "#854F0B", "#FAEEDA")}
              {badge(b.location, "#5F5E5A", "#D3D1C7")}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 11, color: C.muted }}>Batch {b.id} · {b.patent_ref}</span>
              <Btn small onClick={() => setRequesting(b)}>Request Material</Btn>
            </div>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: 60, color: C.muted }}>
            No listings match your filters. Try adjusting your search.
          </div>
        )}
      </div>

      {/* Request Modal */}
      {requesting && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Card style={{ width: "100%", maxWidth: 440, margin: 24 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: C.dark, marginBottom: 4 }}>Request Material</div>
            <div style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>{requesting.sub} — {requesting.company}</div>
            <Input label={`Quantity Required (max ${requesting.qty} ${requesting.unit})`} type="number" placeholder={`e.g. ${Math.floor(requesting.qty / 2)}`} value={reqForm.qty} onChange={e => setReqForm({ ...reqForm, qty: e.target.value })} />
            <Textarea label="Message to Supplier" placeholder="Describe your requirement, intended use, and timeline..." value={reqForm.message} onChange={e => setReqForm({ ...reqForm, message: e.target.value })} />
            <div style={{ display: "flex", gap: 10 }}>
              <Btn onClick={submitRequest}>Send Request</Btn>
              <Btn variant="ghost" onClick={() => setRequesting(null)}>Cancel</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ── Register Waste (Segregation Module) ──────────────────────────
function RegisterWaste({ batches, setBatches, user, setPage }) {
  const blank = { sub: "", type: "Textile", category: "non-perishable", qty: "", unit: "kg", location: user?.location || "Chennai", desc: "", contact: user?.email || "" };
  const [form, setForm] = useState(blank);
  const [success, setSuccess] = useState(null);

  const submit = () => {
    if (!user) { setPage("auth"); return; }
    if (!form.sub || !form.qty || !form.desc) return;
    const newBatch = {
      ...form, qty: Number(form.qty),
      id: `WB-${String(batches.length + 1).padStart(3, "0")}`,
      company: user.company, status: "available",
      posted: new Date().toISOString().split("T")[0],
      patent_ref: form.category === "perishable" ? "Claim 3 (priority)" : "Claim 1(a)",
    };
    setBatches(prev => [newBatch, ...prev]);
    setSuccess(newBatch);
    setForm(blank);
  };

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "40px 24px" }}>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 28, color: C.dark, marginBottom: 4 }}>Register Waste Batch</h2>
      <p style={{ color: C.muted, marginBottom: 32, fontSize: 14 }}>
        Segregation module — Patent Claims 1(a) & 2: classify at source, assign unique batch ID
      </p>

      {success && (
        <Card style={{ border: `1px solid ${C.green}`, background: C.greenLt, marginBottom: 28 }}>
          <div style={{ fontWeight: 700, color: C.greenDk, marginBottom: 6 }}>✓ Batch Registered Successfully</div>
          <div style={{ fontSize: 14, color: C.green }}>Batch ID: <strong>{success.id}</strong> · Category: <strong>{success.category}</strong> · {success.qty} {success.unit} of {success.sub}</div>
          {success.category === "perishable" && <div style={{ fontSize: 13, color: C.red, marginTop: 8 }}>⚡ Perishable — logistics pickup will be prioritised per Claim 3</div>}
        </Card>
      )}

      <Card>
        <div style={{ fontWeight: 600, color: C.dark, marginBottom: 16, fontSize: 15 }}>Step 1 — Waste Classification</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <Select label="Waste Type" options={WASTE_TYPES} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, color: C.muted, marginBottom: 6, fontWeight: 500 }}>Perishability Category</label>
            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              {["perishable", "non-perishable"].map(cat => (
                <label key={cat} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", flex: 1, padding: "10px 14px", border: `1.5px solid ${form.category === cat ? C.green : C.border}`, borderRadius: 8, fontSize: 14, background: form.category === cat ? C.greenLt : C.white }}>
                  <input type="radio" name="cat" value={cat} checked={form.category === cat} onChange={() => setForm({ ...form, category: cat })} />
                  {cat === "perishable" ? "⚡ Perishable" : "Non-Perishable"}
                </label>
              ))}
            </div>
          </div>
        </div>
        <Input label="Waste Sub-Type / Name" placeholder="e.g. Wool Offcuts, HDPE Granules, Fruit Pulp" value={form.sub} onChange={e => setForm({ ...form, sub: e.target.value })} />
        <Input label="Description" placeholder="Describe the waste — origin, condition, potential uses..." value={form.desc} onChange={e => setForm({ ...form, desc: e.target.value })} />

        <div style={{ borderTop: `1px solid ${C.border}`, margin: "20px 0 20px", paddingTop: 20, fontWeight: 600, color: C.dark, fontSize: 15 }}>Step 2 — Quantity & Location</div>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 16 }}>
          <Input label="Quantity" type="number" placeholder="500" value={form.qty} onChange={e => setForm({ ...form, qty: e.target.value })} />
          <Select label="Unit" options={["kg", "tonnes", "litres", "units"]} value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} />
          <Select label="Location" options={LOCATIONS} value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
        </div>
        <Input label="Contact Email" type="email" value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} />

        {form.category === "perishable" && (
          <div style={{ background: "#FCEBEB", border: `1px solid ${C.red}`, borderRadius: 8, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: C.red }}>
            ⚡ Perishable waste — logistics pickup will be auto-prioritised (Patent Claim 3)
          </div>
        )}

        <Btn onClick={submit} style={{ marginTop: 8 }}>Register Batch & List on Marketplace</Btn>
      </Card>
    </div>
  );
}

// ── Logistics Page ───────────────────────────────────────────────
function Logistics({ batches, pickups, setPickups, user, setPage }) {
  const [form, setForm] = useState({ batchId: "", date: "", vehicle: "", driver: "", notes: "" });
  const [toast, setToast] = useState("");

  const schedulePickup = () => {
    if (!user) { setPage("auth"); return; }
    if (!form.batchId || !form.date) return;
    const batch = batches.find(b => b.id === form.batchId);
    const pu = {
      id: `PU-${String(pickups.length + 1).padStart(3, "0")}`,
      batchId: form.batchId,
      scheduledDate: form.date,
      vehicle: form.vehicle || "To be assigned",
      driver: form.driver || "To be assigned",
      status: "scheduled",
      notes: form.notes,
      isPerishable: batch?.category === "perishable",
    };
    setPickups(prev => [pu, ...prev]);
    setToast(`Pickup ${pu.id} scheduled for ${form.date}`);
    setForm({ batchId: "", date: "", vehicle: "", driver: "", notes: "" });
    setTimeout(() => setToast(""), 4000);
  };

  const availableBatches = batches.filter(b => b.status === "available" || b.status === "matched");

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 28, color: C.dark, marginBottom: 4 }}>Logistics Coordination</h2>
      <p style={{ color: C.muted, marginBottom: 32, fontSize: 14 }}>
        Patent Claims 1(c) & 3 — schedule pickups, prioritise perishables, maintain chain-of-custody
      </p>

      {toast && (
        <div style={{ background: C.greenLt, border: `1px solid ${C.green}`, borderRadius: 8, padding: "12px 20px", marginBottom: 20, color: C.greenDk, fontSize: 14 }}>✓ {toast}</div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Schedule Form */}
        <Card>
          <div style={{ fontWeight: 700, color: C.dark, fontSize: 15, marginBottom: 18 }}>Schedule a Pickup</div>
          <Select label="Waste Batch" options={["-- Select Batch --", ...availableBatches.map(b => `${b.id} — ${b.sub} (${b.qty} ${b.unit})`)]} value={form.batchId} onChange={e => setForm({ ...form, batchId: e.target.value.split(" ")[0] })} />
          <Input label="Scheduled Date" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          <Input label="Vehicle Number" placeholder="e.g. TN-01-AB-1234" value={form.vehicle} onChange={e => setForm({ ...form, vehicle: e.target.value })} />
          <Input label="Driver Name" placeholder="Driver full name" value={form.driver} onChange={e => setForm({ ...form, driver: e.target.value })} />
          <Textarea label="Notes" placeholder="Special handling instructions..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          <Btn onClick={schedulePickup}>Schedule Pickup</Btn>
        </Card>

        {/* Pickup Log */}
        <div>
          <div style={{ fontWeight: 700, color: C.dark, fontSize: 15, marginBottom: 14 }}>Pickup Log — Chain of Custody</div>
          {pickups.map(pu => {
            const batch = batches.find(b => b.id === pu.batchId);
            return (
              <Card key={pu.id} style={{ marginBottom: 14, borderLeft: `3px solid ${pu.isPerishable || batch?.category === "perishable" ? C.red : C.green}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: C.dark }}>{pu.id}</span>
                  {statusBadge(pu.status)}
                </div>
                <div style={{ fontSize: 13, color: C.muted, marginBottom: 6 }}>
                  Batch: <strong>{pu.batchId}</strong> · {batch?.sub || "—"}
                </div>
                {(pu.isPerishable || batch?.category === "perishable") && (
                  <div style={{ fontSize: 12, color: C.red, marginBottom: 6 }}>⚡ Perishable — Priority Pickup</div>
                )}
                <div style={{ fontSize: 13, color: C.muted }}>📅 {pu.scheduledDate} · 🚛 {pu.vehicle} · 👤 {pu.driver}</div>
                {pu.notes && <div style={{ fontSize: 13, color: C.muted, marginTop: 6 }}>{pu.notes}</div>}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Dashboard ────────────────────────────────────────────────────
function Dashboard({ batches, pickups, user, setPage }) {
  if (!user) {
    return (
      <div style={{ textAlign: "center", padding: 80 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
        <h3 style={{ color: C.dark, marginBottom: 8 }}>Sign in to view your dashboard</h3>
        <Btn onClick={() => setPage("auth")}>Sign In</Btn>
      </div>
    );
  }

  const total = batches.length;
  const available = batches.filter(b => b.status === "available").length;
  const matched = batches.filter(b => b.status === "matched").length;
  const perishable = batches.filter(b => b.category === "perishable").length;
  const totalQty = batches.reduce((s, b) => s + b.qty, 0);
  const pickupsDone = pickups.filter(p => p.status === "completed").length;

  const kpis = [
    { label: "Total Batches Registered", value: total, sub: "Claim 2 — batch tracking" },
    { label: "Available for Matching", value: available, sub: "Claim 1(d)" },
    { label: "Successfully Matched", value: matched, sub: "Circular reuse" },
    { label: "Perishable Batches", value: perishable, sub: "Claim 3 — priority" },
    { label: "Total Quantity (kg)", value: `${totalQty.toLocaleString()}`, sub: "Platform-wide" },
    { label: "Pickups Completed", value: pickupsDone, sub: "Claim 7 — metrics" },
  ];

  const byType = WASTE_TYPES.map(t => ({ t, count: batches.filter(b => b.type === t).length })).filter(x => x.count > 0);
  const maxCount = Math.max(...byType.map(x => x.count));

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 28, color: C.dark, margin: 0 }}>Dashboard</h2>
          <p style={{ color: C.muted, marginTop: 6, fontSize: 14 }}>Patent Claim 8 — sustainability performance indicators · {user.company}</p>
        </div>
        <div style={{ background: C.greenLt, border: `1px solid ${C.green}`, borderRadius: 8, padding: "8px 16px", fontSize: 12, color: C.greenDk }}>
          Patent IN202641045503 A1
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 32 }}>
        {kpis.map(k => (
          <div key={k.label} style={{ background: C.bg, borderRadius: 10, padding: "16px", border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: C.green, fontFamily: "Georgia, serif" }}>{k.value}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.dark, marginTop: 4 }}>{k.label}</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
        {/* Waste by type bar chart */}
        <Card>
          <div style={{ fontWeight: 700, color: C.dark, marginBottom: 16, fontSize: 15 }}>Waste by Category</div>
          {byType.map(({ t, count }) => (
            <div key={t} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 13 }}>
                <span style={{ color: C.dark }}>{t}</span>
                <span style={{ color: C.muted }}>{count}</span>
              </div>
              <div style={{ background: C.bg, borderRadius: 4, height: 8 }}>
                <div style={{ background: C.green, height: 8, borderRadius: 4, width: `${(count / maxCount) * 100}%`, transition: "width 0.5s" }} />
              </div>
            </div>
          ))}
        </Card>

        {/* Sustainability Score */}
        <Card>
          <div style={{ fontWeight: 700, color: C.dark, marginBottom: 16, fontSize: 15 }}>Sustainability Score — ESG Report</div>
          {[
            { label: "Waste Segregation Compliance", score: 88 },
            { label: "Circular Reuse Rate", score: Math.round((matched / (total || 1)) * 100) },
            { label: "Logistics Efficiency", score: Math.round((pickupsDone / (pickups.length || 1)) * 100) },
            { label: "Perishable Priority Score", score: perishable > 0 ? 75 : 100 },
          ].map(({ label, score }) => (
            <div key={label} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 13 }}>
                <span style={{ color: C.dark }}>{label}</span>
                <span style={{ fontWeight: 700, color: score > 70 ? C.green : C.amber }}>{score}%</span>
              </div>
              <div style={{ background: C.bg, borderRadius: 4, height: 8 }}>
                <div style={{ background: score > 70 ? C.green : C.amber, height: 8, borderRadius: 4, width: `${score}%` }} />
              </div>
            </div>
          ))}
          <div style={{ marginTop: 18, padding: "12px 16px", background: C.greenLt, borderRadius: 8, fontSize: 13, color: C.greenDk, fontWeight: 600 }}>
            Overall ESG Score: {Math.round(([88, Math.round((matched/(total||1))*100), Math.round((pickupsDone/(pickups.length||1))*100), perishable>0?75:100].reduce((a,b)=>a+b,0)/4))}% — Good
          </div>
        </Card>
      </div>

      {/* Recent Batches Table */}
      <Card>
        <div style={{ fontWeight: 700, color: C.dark, marginBottom: 16, fontSize: 15 }}>Recent Waste Batches — Chain of Custody (Claim 2)</div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {["Batch ID", "Sub-Type", "Category", "Qty", "Location", "Status", "Posted"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: C.muted, fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {batches.slice(0, 8).map(b => (
              <tr key={b.id} style={{ borderBottom: `1px solid ${C.bg}` }}>
                <td style={{ padding: "10px 12px", fontFamily: "monospace", color: C.green, fontWeight: 700 }}>{b.id}</td>
                <td style={{ padding: "10px 12px", color: C.dark }}>{b.sub}</td>
                <td style={{ padding: "10px 12px" }}>{badge(b.category, b.category === "perishable" ? C.red : C.greenDk, b.category === "perishable" ? C.redLt : C.greenLt)}</td>
                <td style={{ padding: "10px 12px", color: C.muted }}>{b.qty} {b.unit}</td>
                <td style={{ padding: "10px 12px", color: C.muted }}>{b.location}</td>
                <td style={{ padding: "10px 12px" }}>{statusBadge(b.status)}</td>
                <td style={{ padding: "10px 12px", color: C.muted }}>{b.posted}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ── App Shell ────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [user, setUser] = useState(null);
  const [batches, setBatches] = useState(SEED_BATCHES);
  const [pickups, setPickups] = useState(SEED_PICKUPS);

  const pages = { home: HomePage, marketplace: Marketplace, "register-waste": RegisterWaste, logistics: Logistics, dashboard: Dashboard, auth: AuthPage };
  const Page = pages[page] || HomePage;

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: C.bg, minHeight: "100vh" }}>
      <Navbar page={page} setPage={setPage} user={user} setUser={setUser} />
      <Page
        page={page} setPage={setPage}
        user={user} setUser={setUser}
        batches={batches} setBatches={setBatches}
        pickups={pickups} setPickups={setPickups}
      />
      <footer style={{ borderTop: `1px solid ${C.border}`, background: C.white, padding: "24px", textAlign: "center", marginTop: 60 }}>
        <div style={{ color: C.muted, fontSize: 13 }}>
          <strong style={{ color: C.green }}>EcoForge</strong> — Indian Patent Application No. IN202641045503 A1 · Published 24 Apr 2026 · Sri Sairam Engineering College, Chennai
        </div>
        <div style={{ color: C.muted, fontSize: 12, marginTop: 6 }}>
          Inventors: Manish S, Karthik R, Siva P · Guides: Ms. Maheshlakshmi C, Dr. Naresh Kumar A, Mr. Manickavasagan V
        </div>
      </footer>
    </div>
  );
}

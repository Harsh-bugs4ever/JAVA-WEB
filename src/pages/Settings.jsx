import { useRef, useState } from "react";
import { Download, Eye, EyeOff, KeyRound, RotateCcw, Save, Target, Upload, User, Zap } from "lucide-react";
import { DEFAULT_MODEL, useStore } from "../lib/store.jsx";
import { groqChat, groqModels, useGroqReady } from "../lib/groq.js";
import { fmtMin, today } from "../lib/format.js";
import { Card, PageHeader, Spinner } from "../components/ui.jsx";

export default function Settings() {
  const { state, actions, toast } = useStore();
  const s = state.settings;
  const [key, setKey] = useState(s.apiKey);
  const [model, setModel] = useState(s.model);
  const [show, setShow] = useState(false);
  const [models, setModels] = useState([]);
  const [test, setTest] = useState(null);
  const [goal, setGoal] = useState(s.dailyGoal);
  const [name, setName] = useState(s.name);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef();
  const groq = useGroqReady(s);

  const saveGroq = () => { actions.setSettings({ apiKey: key.trim(), model: model.trim() || DEFAULT_MODEL }); toast("Groq settings saved"); };
  const runTest = async () => {
    saveGroq(); setTest("…");
    try {
      const r = await groqChat({ apiKey: key.trim(), model: model.trim() || DEFAULT_MODEL }, [{ role: "user", content: "Reply with exactly: OK" }], { json: false, temperature: 0 });
      setTest("✓ Connected: " + r.trim().slice(0, 20));
    } catch (e) { setTest("✗ " + e.message); }
  };
  const loadModels = async () => {
    try { const ids = await groqModels(key.trim()); setModels(ids); toast(`${ids.length} models loaded`); }
    catch (e) { toast(e.message); }
  };
  const exportData = () => {
    const copy = { ...state, settings: { ...state.settings, apiKey: "" } };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(copy, null, 2)], { type: "application/json" }));
    a.download = `java-journey-backup-${today()}.json`;
    a.click();
  };
  const importData = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { actions.importData(JSON.parse(await f.text())); toast("Backup imported"); }
    catch { toast("That file isn't a valid backup"); }
    e.target.value = "";
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Groq API, goals and your data." />
      <div className="grid g2">
        <Card title={<span className="row"><Zap size={16} color="var(--amber)" /> Groq API</span>}
          subtitle={groq.server ? "Server key found (GROQ_API_KEY). Leave the field empty to use it." : "No server key found. Set GROQ_API_KEY in .env / Vercel, or paste a personal key here (kept only in this browser)."}>
          <div className="form">
            <label>Personal API key (optional)
              <div className="row">
                <input type={show ? "text" : "password"} value={key} onChange={e => setKey(e.target.value)} placeholder="gsk_..." style={{ flex: 1 }} />
                <button className="btn ghost" onClick={() => setShow(!show)}>{show ? <EyeOff size={15} /> : <Eye size={15} />}</button>
              </div>
            </label>
            <label>Model
              <div className="row">
                {models.length ? (
                  <select value={model} onChange={e => setModel(e.target.value)} style={{ flex: 1 }}>
                    {!models.includes(model) && <option>{model}</option>}
                    {models.map(m => <option key={m}>{m}</option>)}
                  </select>
                ) : <input value={model} onChange={e => setModel(e.target.value)} style={{ flex: 1 }} />}
                <button className="btn ghost" onClick={loadModels}>Load models</button>
              </div>
            </label>
            <div className="row">
              <button className="btn primary" onClick={saveGroq}><Save size={14} /> Save</button>
              <button className="btn" onClick={runTest}><KeyRound size={14} /> Test connection</button>
              {test && <span className={`small ${test.startsWith("✓") ? "c-on" : test.startsWith("✗") ? "c-bad" : ""}`}>{test === "…" ? <Spinner /> : test}</span>}
            </div>
          </div>
        </Card>

        <div className="stack">
          <Card title={<span className="row"><Target size={16} color="var(--accent)" /> Goals & profile</span>}>
            <div className="form">
              <label>Your name (for the greeting)
                <div className="row"><User size={16} className="muted" /><input value={name} onChange={e => setName(e.target.value)} placeholder="Optional" style={{ flex: 1 }} /></div>
              </label>
              <label>Daily study goal (minutes) · {fmtMin(goal || 0)} a day, {Math.round((goal * 7) / 60)}h a week
                <input type="range" min="30" max="600" step="15" value={goal} onChange={e => setGoal(+e.target.value)} />
              </label>
              <button className="btn primary" onClick={() => { actions.setSettings({ dailyGoal: goal, name: name.trim() }); toast("Saved"); }}><Save size={14} /> Save</button>
            </div>
          </Card>

          <Card title="Your data" subtitle="Everything is saved in this browser. Export a backup now and then.">
            <div className="row wrap">
              <button className="btn" onClick={exportData}><Download size={14} /> Export backup</button>
              <button className="btn" onClick={() => fileRef.current.click()}><Upload size={14} /> Import backup</button>
              <input ref={fileRef} type="file" accept=".json" hidden onChange={importData} />
              {!confirmReset
                ? <button className="btn danger" onClick={() => setConfirmReset(true)}><RotateCcw size={14} /> Reset everything</button>
                : <span className="row"><span className="small c-bad">Delete all progress?</span>
                    <button className="btn danger" onClick={() => { actions.reset(); setConfirmReset(false); toast("Progress reset"); }}>Yes, reset</button>
                    <button className="btn ghost" onClick={() => setConfirmReset(false)}>Cancel</button></span>}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

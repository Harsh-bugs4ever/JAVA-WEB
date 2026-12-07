import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, LayoutGrid, List } from "lucide-react";
import { useStore } from "../lib/store.jsx";
import { MODULES, PHASES } from "../data/curriculum.js";
import { MOD, isDone, modPct, moduleMinutes, phasePct, status } from "../lib/progress.js";
import { fmtMin } from "../lib/format.js";
import { Badge, Bar, PageHeader, Ring, StatusBadge } from "../components/ui.jsx";

export default function Roadmap() {
  const { state } = useStore();
  const [mode, setMode] = useState("grid");
  const [filter, setFilter] = useState("all");

  const show = m => filter === "all" || (filter === "todo" ? !isDone(state, m.id) : status(state, m.id) === filter);

  return (
    <>
      <PageHeader title="Topics & Roadmap" subtitle="Every module, in the order to study it.">
        <div className="tabs">
          {[["all", "All"], ["todo", "To do"], ["progress", "In progress"], ["done", "Done"]].map(([k, l]) => (
            <button key={k} className={filter === k ? "active" : ""} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
        <div className="tabs">
          <button className={mode === "grid" ? "active" : ""} onClick={() => setMode("grid")} title="Grid"><LayoutGrid size={15} /></button>
          <button className={mode === "list" ? "active" : ""} onClick={() => setMode("list")} title="Timeline"><List size={15} /></button>
        </div>
      </PageHeader>

      {mode === "grid" ? PHASES.map(p => {
        const ms = MODULES.filter(m => m.phase === p.id && show(m));
        if (!ms.length) return null;
        return (
          <section key={p.id} className="phase">
            <div className="phase-head">
              <span className="phase-dot" style={{ background: p.color, boxShadow: `0 0 12px ${p.color}` }} />
              <h2>{p.name}</h2>
              <span className="muted small">{phasePct(state, p.id)}% complete</span>
            </div>
            <div className="module-grid">
              {ms.map(m => {
                const st = status(state, m.id), pct = modPct(state, m.id), idx = MOD[m.id].index;
                return (
                  <Link key={m.id} to={`/roadmap/${m.id}`} className={`card module ${st}`} style={{ "--phase": p.color }}>
                    <div className="row between">
                      <span className="step">STEP {idx + 1}</span>
                      {m.added && <Badge tone="amber">+ Added prereq</Badge>}
                    </div>
                    <div className="row between top">
                      <div className="module-name">{m.name}</div>
                      <span className="module-pct">{pct}<small>%</small></span>
                    </div>
                    <StatusBadge status={st} />
                    <div className="module-meta">
                      <span>{Object.keys(state.progress[m.id].done).length}/{m.subtopics.length} subtopics</span>
                      <span>{fmtMin(moduleMinutes(state, m.id))}</span>
                    </div>
                    {m.prereqs.length > 0 && (
                      <div className="prq">
                        {m.prereqs.map(id => (
                          <span key={id} className={isDone(state, id) ? "ok" : ""}>
                            {isDone(state, id) ? <CheckCircle2 size={11} /> : <Circle size={11} />} {MOD[id].name}
                          </span>
                        ))}
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        );
      }) : (
        <div className="timeline">
          {MODULES.filter(show).map(m => {
            const st = status(state, m.id), p = PHASES.find(x => x.id === m.phase), pct = modPct(state, m.id);
            return (
              <Link key={m.id} to={`/roadmap/${m.id}`} className={`tl-item ${st}`}>
                <div className="tl-dot" style={{ borderColor: p.color, background: st === "done" ? p.color : "var(--bg)" }}>{MOD[m.id].index + 1}</div>
                <div className="card tl-card">
                  <div className="row between">
                    <div><div className="module-name">{m.name}</div><div className="muted xsmall">{p.name}</div></div>
                    <StatusBadge status={st} />
                  </div>
                  <Bar pct={pct} color={p.color} />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}

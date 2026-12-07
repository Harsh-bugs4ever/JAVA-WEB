import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, CheckCircle2, Circle, CircleDot, PlusCircle } from "lucide-react";
import { useStore } from "../lib/store.jsx";
import { MODULES, PHASES } from "../data/curriculum.js";
import { gaps, isDone, isStarted, MOD, modPct, status, unmetPrereqs } from "../lib/progress.js";
import { Card, PageHeader, StatusBadge } from "../components/ui.jsx";

export default function Prerequisites() {
  const { state } = useStore();
  const gapList = gaps(state);
  const added = MODULES.filter(m => m.added);
  const ready = MODULES.filter(m => status(state, m.id) === "ready");

  const chip = id => {
    const d = isDone(state, id), s = isStarted(state, id);
    return (
      <Link key={id} to={`/roadmap/${id}`} className={`pr-chip ${d ? "ok" : s ? "half" : ""}`}>
        {d ? <CheckCircle2 size={12} /> : s ? <CircleDot size={12} /> : <Circle size={12} />} {MOD[id].name}
      </Link>
    );
  };

  return (
    <>
      <PageHeader title="Prerequisites" subtitle="What each module depends on, and where you've skipped ahead." />

      <div className="grid g3">
        <Card title={<span className="row"><AlertTriangle size={16} color="var(--amber)" /> Current gaps</span>} subtitle="Modules started before their prerequisites were done">
          {gapList.length ? gapList.map(g => (
            <div key={g.id} className="gap-item">
              <Link to={`/roadmap/${g.id}`}><b>{g.name}</b></Link>
              <div className="muted xsmall">Finish first:</div>
              <div className="row wrap">{unmetPrereqs(state, g.id).map(u => (
                <Link key={u} to={`/roadmap/${u}`} className="pr-chip">{MOD[u].name} · {modPct(state, u)}%</Link>
              ))}</div>
            </div>
          )) : <div className="alert ok"><CheckCircle2 size={16} /> No gaps. You're following the order.</div>}
        </Card>

        <Card title={<span className="row"><ArrowRight size={16} color="var(--cyan)" /> Ready to start</span>} subtitle="All prerequisites done, not started yet">
          <div className="row wrap">
            {ready.length ? ready.map(r => <Link key={r.id} to={`/roadmap/${r.id}`} className="chip">{r.name}</Link>) : <span className="muted small">Nothing new unlocked yet.</span>}
          </div>
        </Card>

        <Card title={<span className="row"><PlusCircle size={16} color="var(--accent)" /> Topics added to your list</span>} subtitle="Not in your original list, but you need them">
          {added.map(a => (
            <div key={a.id} className="added">
              <div className="row between"><Link to={`/roadmap/${a.id}`}><b>{a.name}</b></Link><StatusBadge status={status(state, a.id)} /></div>
              <div className="muted xsmall">{a.tip}</div>
            </div>
          ))}
        </Card>
      </div>

      <Card title="Prerequisite map" subtitle="Green = done · half = in progress · empty = not started" className="mt">
        {PHASES.map(p => (
          <div key={p.id} className="pr-phase">
            <div className="pr-phase-title" style={{ color: p.color }}>{p.name}</div>
            {MODULES.filter(m => m.phase === p.id).map(m => (
              <div key={m.id} className="pr-row">
                <Link to={`/roadmap/${m.id}`} className="pr-name"><span className="muted">{MOD[m.id].index + 1}.</span> {m.name}</Link>
                <span className="pr-arrow">needs</span>
                <div className="row wrap pr-needs">{m.prereqs.length ? m.prereqs.map(chip) : <span className="muted small">Nothing, start anytime</span>}</div>
                <StatusBadge status={status(state, m.id)} />
              </div>
            ))}
          </div>
        ))}
      </Card>
    </>
  );
}

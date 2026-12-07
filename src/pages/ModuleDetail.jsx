import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, Brain, CheckCircle2, Circle, Clock, Hammer, Lightbulb, ListChecks, Plus, RotateCcw, Sparkles, Target, Trash2 } from "lucide-react";
import { useStore } from "../lib/store.jsx";
import { MODULES } from "../data/curriculum.js";
import { isDone, MOD, modPct, moduleMinutes, PHASE, quizStats, status, unmetPrereqs } from "../lib/progress.js";
import { fmtMin } from "../lib/format.js";
import { generateProject } from "../lib/groq.js";
import { Badge, Card, Ring, Spinner, StatusBadge } from "../components/ui.jsx";

export default function ModuleDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { state, actions, toast } = useStore();
  const [busy, setBusy] = useState(false);
  const [taskText, setTaskText] = useState("");
  const m = MOD[id];
  if (!m) return <Navigate to="/roadmap" />;

  const p = state.progress[id], phase = PHASE[m.phase];
  const pct = modPct(state, id), st = status(state, id), unmet = unmetPrereqs(state, id);
  const doneCount = Object.keys(p.done).length;
  const q = quizStats(state, id);
  const project = state.projects[id];
  const tasks = state.tasks.filter(t => t.moduleId === id);
  const prev = MODULES[m.index - 1], next = MODULES[m.index + 1];
  const unlocks = MODULES.filter(x => x.prereqs.includes(id));

  const toggle = i => {
    const willFinish = !p.done[i] && doneCount + 1 === m.subtopics.length && p.projectDone;
    actions.toggleSubtopic(id, i);
    if (willFinish) toast(`${m.name} complete`);
  };

  const gen = async () => {
    setBusy(true);
    try {
      const known = MODULES.filter(x => MOD[x.id].index <= m.index && (isDone(state, x.id) || x.id === id)).map(x => x.name);
      actions.setProject(id, await generateProject(state.settings, { module: m, known }));
      toast("Project plan ready");
    } catch (e) { toast(e.message); }
    setBusy(false);
  };

  return (
    <>
      <div className="row between mb">
        <Link to="/roadmap" className="link"><ArrowLeft size={14} /> Roadmap</Link>
        <div className="row">
          {prev && <Link to={`/roadmap/${prev.id}`} className="btn ghost small"><ArrowLeft size={13} /> {prev.name}</Link>}
          {next && <Link to={`/roadmap/${next.id}`} className="btn ghost small">{next.name} <ArrowRight size={13} /></Link>}
        </div>
      </div>

      <div className="card module-hero" style={{ "--phase": phase.color }}>
        <div className="row top between wrap">
          <div style={{ flex: 1, minWidth: 260 }}>
            <div className="row">
              <span className="badge" style={{ color: phase.color, background: phase.color + "22" }}>{phase.name}</span>
              <StatusBadge status={st} />
              {m.added && <Badge tone="amber">Added prerequisite topic</Badge>}
            </div>
            <h1 className="mt-sm">Step {m.index + 1}: {m.name}</h1>
            <p className="tip"><Lightbulb size={15} /> {m.tip}</p>
            <div className="hero-stats">
              <span><Clock size={14} /> {fmtMin(moduleMinutes(state, id))} studied</span>
              <span><ListChecks size={14} /> {doneCount}/{m.subtopics.length} subtopics</span>
              <span><Target size={14} /> {q.acc === null ? "No quizzes yet" : `${q.acc}% MCQ accuracy (${q.count} quizzes)`}</span>
            </div>
          </div>
          <Ring pct={pct} size={130} stroke={6} color={phase.color}>
            <div className="ring-big">{pct}%</div><div className="muted xsmall">complete</div>
          </Ring>
        </div>
      </div>

      {unmet.length > 0 ? (
        <div className="alert warn mt">
          <AlertTriangle size={18} />
          <div>
            <b>Learn these first:</b>{" "}
            {unmet.map((u, i) => <span key={u}>{i > 0 && ", "}<Link to={`/roadmap/${u}`}>{MOD[u].name}</Link> ({modPct(state, u)}%)</span>)}.{" "}
            {m.softPrereq ? "You can start this in parallel once the basics are done." : "You can still start, but you'll likely hit gaps."}
          </div>
        </div>
      ) : m.prereqs.length > 0 && <div className="alert ok mt"><CheckCircle2 size={18} /> All prerequisites complete. You're ready for this module.</div>}

      <div className="grid g-1-1 mt">
        <Card title="Subtopics" subtitle={`${doneCount} of ${m.subtopics.length} done`}
          action={<button className="btn small ghost" onClick={() => actions.setAllSubtopics(id, doneCount !== m.subtopics.length)}>{doneCount === m.subtopics.length ? "Uncheck all" : "Check all"}</button>}>
          <div className="checklist">
            {m.subtopics.map((s, i) => (
              <button key={i} className={`check ${p.done[i] ? "done" : ""}`} onClick={() => toggle(i)}>
                {p.done[i] ? <CheckCircle2 size={18} className="c-on" /> : <Circle size={18} className="c-off" />}
                <span>{s}</span>
                {p.done[i] && <span className="muted xsmall ml-auto">{p.done[i]}</span>}
              </button>
            ))}
          </div>
          <div className="row mt">
            <button className="btn primary" onClick={() => nav(`/mcq?module=${id}`)}><Brain size={15} /> Practice MCQs</button>
          </div>
        </Card>

        <div className="stack">
          <Card title={<span className="row"><Hammer size={16} /> Module project</span>}
            action={<button className={`btn small ${p.projectDone ? "green" : "ghost"}`} onClick={() => actions.toggleProject(id)}>{p.projectDone ? <><CheckCircle2 size={13} /> Built</> : "Mark as built"}</button>}>
            <p className="project-idea">{m.project}</p>
            {project ? (
              <div className="project">
                <h4>{project.title}</h4>
                <p className="muted">{project.description}</p>
                {project.features?.length > 0 && <><h5>Features</h5><ul>{project.features.map((f, i) => <li key={i}>{f}</li>)}</ul></>}
                {project.tasks?.length > 0 && <><h5>Build steps</h5><ol>{project.tasks.map((f, i) => <li key={i}>{f}</li>)}</ol></>}
                {project.stretch?.length > 0 && <><h5>Stretch goals</h5><ul>{project.stretch.map((f, i) => <li key={i}>{f}</li>)}</ul></>}
                <div className="row mt">
                  <button className="btn primary small" onClick={() => { const n = actions.addTasks(id, project.tasks.map(t => `[${project.title}] ${t}`)); toast(`${n} tasks added`); }}><Plus size={13} /> Add steps to Tasks</button>
                  <button className="btn ghost small" onClick={gen} disabled={busy}>{busy ? <Spinner /> : <RotateCcw size={13} />} Regenerate</button>
                </div>
              </div>
            ) : (
              <button className="btn primary" onClick={gen} disabled={busy}>{busy ? <><Spinner /> Generating…</> : <>Generate a project plan with Groq</>}</button>
            )}
          </Card>

          <Card title="Tasks for this module" subtitle={`${tasks.filter(t => t.done).length}/${tasks.length} done`}>
            {tasks.map(t => (
              <div key={t.id} className={`task ${t.done ? "done" : ""}`}>
                <button className="icon-btn" onClick={() => actions.toggleTask(t.id)}>{t.done ? <CheckCircle2 size={17} className="c-on" /> : <Circle size={17} className="c-off" />}</button>
                <span className="task-title">{t.title}</span>
                <button className="icon-btn danger" onClick={() => actions.deleteTask(t.id)}><Trash2 size={14} /></button>
              </div>
            ))}
            <form className="row mt" onSubmit={e => { e.preventDefault(); if (!taskText.trim()) return; actions.addTask(id, taskText.trim()); setTaskText(""); }}>
              <input value={taskText} onChange={e => setTaskText(e.target.value)} placeholder="Add a task…" style={{ flex: 1 }} />
              <button className="btn"><Plus size={14} /></button>
            </form>
          </Card>

          {unlocks.length > 0 && (
            <Card title="Finishing this unlocks">
              <div className="row wrap">{unlocks.map(u => <Link key={u.id} to={`/roadmap/${u.id}`} className="chip">{u.name} <ArrowRight size={11} /></Link>)}</div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

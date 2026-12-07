import { useState } from "react";
import { Link } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BookOpen, CheckCircle2, Circle, Hammer, ListChecks, Plus, Trash2, Trophy } from "lucide-react";
import { useStore } from "../lib/store.jsx";
import { MODULES } from "../data/curriculum.js";
import { isDone, MOD, nextModule, PHASE, totals } from "../lib/progress.js";
import { dayKey, lastNDays, shortDate } from "../lib/format.js";
import { Card, Empty, PageHeader, StatCard } from "../components/ui.jsx";
import { axisProps, C, ChartTooltip, Gradients } from "../components/charts.jsx";

export default function Tasks() {
  const { state, actions } = useStore();
  const [filter, setFilter] = useState("pending");
  const [modFilter, setModFilter] = useState("");
  const [newMod, setNewMod] = useState(nextModule(state)?.id || "core");
  const [title, setTitle] = useState("");
  const t = totals(state);

  const all = state.tasks.filter(x => !modFilter || x.moduleId === modFilter);
  const list = all.filter(x => filter === "all" || (filter === "done" ? x.done : !x.done)).slice().reverse();
  const doneN = state.tasks.filter(x => x.done).length;

  const pie = [
    { name: "Completed", value: doneN, fill: C.green },
    { name: "Pending", value: state.tasks.length - doneN, fill: C.grid },
  ];
  const daily = lastNDays(14).map(d => ({ day: shortDate(d), done: state.tasks.filter(x => x.doneAt === dayKey(d)).length }));
  const finished = MODULES.filter(m => isDone(state, m.id) || state.progress[m.id].projectDone);

  const add = e => { e.preventDefault(); if (!title.trim()) return; actions.addTask(newMod, title.trim()); setTitle(""); };

  return (
    <>
      <PageHeader title="Tasks" subtitle="Project build steps and your own to-dos." />

      <div className="stats">
        <StatCard icon={ListChecks} label="Tasks completed" value={`${doneN} / ${state.tasks.length}`} pct={state.tasks.length ? (doneN / state.tasks.length) * 100 : 0} color={C.green} />
        <StatCard icon={BookOpen} label="Subtopics covered" value={`${t.subsDone} / ${t.subs}`} pct={(t.subsDone / t.subs) * 100} color={C.accent} />
        <StatCard icon={Hammer} label="Projects built" value={`${t.projects} / ${MODULES.length}`} pct={(t.projects / MODULES.length) * 100} color={C.amber} />
        <StatCard icon={Trophy} label="Still to cover" value={t.subs - t.subsDone} sub="subtopics remaining" color={C.pink} />
      </div>

      <div className="grid g-2-1 mt">
        <Card>
          <div className="row between wrap mb">
            <div className="tabs">
              {[["pending", "Pending"], ["done", "Completed"], ["all", "All"]].map(([k, l]) => (
                <button key={k} className={filter === k ? "active" : ""} onClick={() => setFilter(k)}>{l}</button>
              ))}
            </div>
            <select value={modFilter} onChange={e => setModFilter(e.target.value)}>
              <option value="">All modules</option>
              {MODULES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <form className="row mb" onSubmit={add}>
            <select value={newMod} onChange={e => setNewMod(e.target.value)}>{MODULES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Solve 5 array problems on LeetCode" style={{ flex: 1 }} />
            <button className="btn primary"><Plus size={14} /> Add</button>
          </form>
          {list.length ? list.map(x => (
            <div key={x.id} className={`task ${x.done ? "done" : ""}`}>
              <button className="icon-btn" onClick={() => actions.toggleTask(x.id)}>{x.done ? <CheckCircle2 size={18} className="c-on" /> : <Circle size={18} className="c-off" />}</button>
              <div className="task-title">
                {x.title}
                {x.doneAt && <div className="muted xsmall">Completed {x.doneAt}</div>}
              </div>
              <Link to={`/roadmap/${x.moduleId}`} className="tag" style={{ "--c": PHASE[MOD[x.moduleId]?.phase]?.color }}>{MOD[x.moduleId]?.name}</Link>
              <button className="icon-btn danger" onClick={() => actions.deleteTask(x.id)}><Trash2 size={14} /></button>
            </div>
          )) : <Empty icon={ListChecks}>{filter === "done" ? "No completed tasks yet." : "Nothing here. Open a module and generate a project with Groq to get build steps."}</Empty>}
        </Card>

        <div className="stack">
          <Card title="Completion">
            {state.tasks.length ? (
              <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                  <Pie isAnimationActive={false} data={pie} dataKey="value" innerRadius={55} outerRadius={80} startAngle={90} endAngle={-270} stroke="none">
                    {pie.map((p, i) => <Cell key={i} fill={p.fill} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="22" fontWeight="700">
                    {Math.round((doneN / state.tasks.length) * 100)}%
                  </text>
                </PieChart>
              </ResponsiveContainer>
            ) : <Empty icon={ListChecks}>No tasks yet.</Empty>}
          </Card>
          <Card title="Tasks completed per day" subtitle="Last 14 days">
            <ResponsiveContainer width="100%" height={150}>
              <AreaChart data={daily} margin={{ top: 6, right: 4, left: -28, bottom: 0 }}>
                <Gradients />
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="day" {...axisProps} interval={3} /><YAxis {...axisProps} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area isAnimationActive={false} type="monotone" dataKey="done" name="Done" stroke={C.green} fill="url(#g-green)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
          <Card title="Completed modules & projects">
            {finished.length ? finished.map(m => (
              <Link key={m.id} to={`/roadmap/${m.id}`} className="done-mod">
                <span className={`stamp ${isDone(state, m.id) ? "done" : ""}`}>{isDone(state, m.id) ? "DONE" : "BUILT"}</span>
                <div><b>{m.name}</b><div className="muted xsmall">{state.projects[m.id]?.title || m.project}</div></div>
              </Link>
            )) : <Empty>Finish a module to see it here.</Empty>}
          </Card>
        </div>
      </div>
    </>
  );
}

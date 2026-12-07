import { useState } from "react";
import { Bar as RBar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarDays, Clock, Flame, Plus, Timer, Trash2, Trophy } from "lucide-react";
import { useStore } from "../lib/store.jsx";
import { MODULES } from "../data/curriculum.js";
import { bestStreak, minutesOn, MOD, nextModule, streak, totalMinutes } from "../lib/progress.js";
import { dayKey, fmtHours, fmtMin, parseDay, today } from "../lib/format.js";
import { Card, Empty, PageHeader, Ring, StatCard } from "../components/ui.jsx";
import { axisProps, C, ChartTooltip, Gradients } from "../components/charts.jsx";

export default function StudyLog() {
  const { state, actions, toast } = useStore();
  const goal = state.settings.dailyGoal;
  const [mod, setMod] = useState(nextModule(state)?.id || "core");
  const [mins, setMins] = useState("");
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");

  const todayMin = minutesOn(state, today());
  // This week Mon..Sun
  const monday = new Date(); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const week = [...Array(7)].map((_, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return { day: d.toLocaleDateString(undefined, { weekday: "short" }), minutes: minutesOn(state, dayKey(d)), future: d > new Date() }; });
  const weekTotal = week.reduce((a, d) => a + d.minutes, 0);
  const daysStudied = new Set(state.logs.map(l => l.date)).size;

  const submit = e => {
    e.preventDefault();
    const m = parseInt(mins, 10);
    if (!m || m < 1) return toast("Enter minutes studied");
    actions.addLog(mod, m, note.trim() || "Manual", date);
    toast(`Logged ${fmtMin(m)} on ${MOD[mod].name}`);
    setMins(""); setNote("");
  };

  const logs = [...state.logs].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  return (
    <>
      <PageHeader title="Study Log" subtitle="Timer sessions and manual entries." />

      <div className="stats">
        <StatCard icon={Clock} label="Total studied" value={fmtHours(totalMinutes(state))} sub={`${state.logs.length} sessions`} color={C.accent} />
        <StatCard icon={CalendarDays} label="This week" value={fmtHours(weekTotal)} sub={`Weekly goal ${fmtHours(goal * 7)}`} pct={(weekTotal / (goal * 7)) * 100} color={C.cyan} />
        <StatCard icon={Flame} label="Current streak" value={`${streak(state)} days`} sub={`Best: ${bestStreak(state)} days`} color={C.amber} />
        <StatCard icon={Trophy} label="Days studied" value={daysStudied} sub={`Avg ${fmtMin(daysStudied ? totalMinutes(state) / daysStudied : 0)} / day`} color={C.green} />
      </div>

      <div className="grid g-1-2 mt">
        <Card title="Today's goal">
          <div className="center-col">
            <Ring pct={(todayMin / goal) * 100} size={180} stroke={6} color={todayMin >= goal ? C.green : C.accent}>
              <div className="ring-big">{fmtMin(todayMin)}</div>
              <div className="muted xsmall">of {fmtMin(goal)}</div>
            </Ring>
            <p className="muted small center">{todayMin >= goal ? "Goal reached for today" : `${fmtMin(goal - todayMin)} to go today`}</p>
          </div>
        </Card>
        <Card title="This week" subtitle="Monday to Sunday against your daily goal">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={week} margin={{ top: 10, right: 6, left: -18, bottom: 0 }}>
              <Gradients />
              <CartesianGrid stroke={C.grid} vertical={false} />
              <XAxis dataKey="day" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip cursor={{ fill: "rgba(255,255,255,.03)" }} content={<ChartTooltip fmt={fmtMin} />} />
              <ReferenceLine y={goal} stroke={C.amber} strokeDasharray="6 5" label={{ value: "goal", fill: C.amber, fontSize: 11, position: "insideTopRight" }} />
              <RBar isAnimationActive={false} dataKey="minutes" name="Studied" radius={[2, 2, 0, 0]} maxBarSize={44}>
                {week.map((d, i) => <Cell key={i} fill={d.minutes >= goal ? C.accent : C.muted} />)}
              </RBar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid g-1-2 mt">
        <Card title="Add a session">
          <form className="form" onSubmit={submit}>
            <label>Module<select value={mod} onChange={e => setMod(e.target.value)}>{MODULES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
            <div className="grid g2 gap-sm">
              <label>Minutes<input type="number" min="1" value={mins} onChange={e => setMins(e.target.value)} placeholder="60" /></label>
              <label>Date<input type="date" value={date} max={today()} onChange={e => setDate(e.target.value)} /></label>
            </div>
            <label>Note (optional)<input value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Udemy lectures 40–45" /></label>
            <div className="row">{[30, 60, 90, 120].map(v => <button type="button" key={v} className="chip" onClick={() => setMins(String(v))}>{fmtMin(v)}</button>)}</div>
            <button className="btn primary"><Plus size={15} /> Log session</button>
          </form>
        </Card>
        <Card title="All sessions" subtitle={`${state.logs.length} logged`}>
          {logs.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Date</th><th>Module</th><th>Note</th><th className="right">Time</th><th /></tr></thead>
                <tbody>
                  {logs.slice(0, 50).map(l => (
                    <tr key={l.id}>
                      <td className="nowrap">{parseDay(l.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</td>
                      <td>{MOD[l.moduleId]?.name || l.moduleId}</td>
                      <td className="muted">{l.note}</td>
                      <td className="right"><b>{fmtMin(l.minutes)}</b></td>
                      <td className="right"><button className="icon-btn danger" title="Delete" onClick={() => actions.deleteLog(l.id)}><Trash2 size={14} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty icon={Timer}>No sessions yet. Press <b>Start</b> in the top bar or add one here.</Empty>}
        </Card>
      </div>
    </>
  );
}

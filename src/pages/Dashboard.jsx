import { Link } from "react-router-dom";
import { Bar as RBar, CartesianGrid, Cell, ComposedChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, Flame, Target, Trophy } from "lucide-react";
import { useStore } from "../lib/store.jsx";
import { PHASES } from "../data/curriculum.js";
import { gaps, minutesOn, modPct, MOD, PHASE, nextModule, phasePct, quizStats, streak, totalMinutes, totals, unmetPrereqs } from "../lib/progress.js";
import { dayKey, fmtHours, fmtMin, lastNDays, shortDate, today } from "../lib/format.js";
import { Bar, Card, PageHeader, StatCard } from "../components/ui.jsx";
import { axisProps, C, ChartTooltip, Gradients } from "../components/charts.jsx";

export default function Dashboard() {
  const { state } = useStore();
  const goal = state.settings.dailyGoal;
  const t = totals(state);
  const todayMin = minutesOn(state, today());
  const q = quizStats(state);
  const next = nextModule(state);
  const gapList = gaps(state);
  const pending = state.tasks.filter(x => !x.done).slice(-5).reverse();

  const daily = lastNDays(14).map(d => ({ day: shortDate(d), minutes: minutesOn(state, dayKey(d)), goal }));
  const weekMin = lastNDays(7).reduce((a, d) => a + minutesOn(state, dayKey(d)), 0);

  return (
    <>
      <PageHeader title="My Track" subtitle={`${new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}${state.settings.name ? " · " + state.settings.name : ""}`} />

      <div className="stats">
        <StatCard icon={Clock} label="Today" value={fmtMin(todayMin)} sub={`Goal ${fmtMin(goal)}`} pct={(todayMin / goal) * 100} color={C.accent} />
        <StatCard icon={Flame} label="Study streak" value={`${streak(state)} days`} sub={`${fmtHours(weekMin)} this week`} color={C.amber} />
        <StatCard icon={Trophy} label="Modules completed" value={`${t.modulesDone} / ${Object.keys(MOD).length}`} sub={`${t.subsDone} subtopics · ${t.projects} projects`} pct={t.pct} color={C.green} />
        <StatCard icon={Target} label="MCQ accuracy" value={q.acc === null ? "—" : `${q.acc}%`} sub={`${q.total} questions answered`} color={C.pink} />
      </div>

      <div className="grid g-2-1 mt">
        <Card title="Study time · last 14 days" subtitle={`${fmtHours(totalMinutes(state))} logged in total. Orange bars hit the daily goal.`}>
          <ResponsiveContainer width="100%" height={270}>
            <ComposedChart data={daily} margin={{ top: 10, right: 6, left: -18, bottom: 0 }}>
              <Gradients />
              <CartesianGrid stroke={C.grid} vertical={false} />
              <XAxis dataKey="day" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip cursor={{ fill: "rgba(255,255,255,.03)" }} content={<ChartTooltip fmt={v => fmtMin(v)} />} />
              <RBar isAnimationActive={false} dataKey="minutes" name="Studied" radius={[2, 2, 0, 0]} maxBarSize={26}>
                {daily.map((d, i) => <Cell key={i} fill={d.minutes >= goal ? C.accent : C.muted} />)}
              </RBar>
              <ReferenceLine y={goal} stroke={C.amber} strokeDasharray="6 5" strokeWidth={1.5} ifOverflow="extendDomain" label={{ value: "goal", fill: C.amber, fontSize: 11, position: "insideTopRight" }} />
            </ComposedChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Overall">
          <div className="big-num">{t.pct}<span>%</span></div>
          <div className="muted small">{t.done} of {t.items} items · {t.subs - t.subsDone} subtopics and {Object.keys(MOD).length - t.projects} projects left</div>
          <div className="module-cells">
            {Object.values(MOD).map(m => {
              const pct = modPct(state, m.id);
              return <Link key={m.id} to={`/roadmap/${m.id}`} title={`${m.index + 1}. ${m.name}: ${pct}%`} className={`cell ${pct === 100 ? "full" : ""}`} style={{ "--p": pct / 100 }}>{m.index + 1}</Link>;
            })}
          </div>
          <div className="muted xsmall">One cell per module, shaded by completion.</div>
        </Card>
      </div>

      <div className="grid g-1-1-1 mt">
        {next && (
          <div className="card hero">
            <div className="eyebrow">Up next · step {next.index + 1}</div>
            <h2>{next.name}</h2>
            <p>{next.tip}</p>
            <Bar pct={modPct(state, next.id)} color="var(--accent)" />
            <div className="next-list">
              <div className="eyebrow">Remaining</div>
              {next.subtopics.map((st, i) => ({ st, i })).filter(x => !state.progress[next.id].done[x.i]).slice(0, 4).map(x => (
                <div key={x.i} className="next-item">{x.st}</div>
              ))}
            </div>
            <div className="row mt">
              <Link className="btn primary" to={`/roadmap/${next.id}`}>Open module</Link>
              <Link className="btn" to={`/mcq?module=${next.id}`}>Practice</Link>
            </div>
          </div>
        )}

        <Card title="Progress by phase" action={<Link to="/roadmap" className="link small">Roadmap <ArrowRight size={12} /></Link>}>
          <div className="stack-sm">
            {PHASES.map(p => {
              const pct = phasePct(state, p.id);
              return (
                <div key={p.id}>
                  <div className="row between small"><span>{p.name}</span><span className="muted">{pct}%</span></div>
                  <Bar pct={pct} color={p.color} />
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Needs attention">
          {gapList.length ? (
            <div className="stack-sm">
              {gapList.map(g => (
                <Link key={g.id} to="/prerequisites" className="alert warn">
                  <AlertTriangle size={16} />
                  <span><b>{g.name}</b> started before {unmetPrereqs(state, g.id).map(u => MOD[u].name).join(", ")}</span>
                </Link>
              ))}
            </div>
          ) : <div className="alert ok"><CheckCircle2 size={16} /> No prerequisite gaps. You're studying in the right order.</div>}
          <h4 className="mt">Pending tasks</h4>
          {pending.length ? pending.map(tk => (
            <div key={tk.id} className="mini-task"><span className="dot" style={{ background: PHASE[MOD[tk.moduleId]?.phase]?.color || C.axis }} />{tk.title}</div>
          )) : <p className="muted small">No pending tasks. Generate a project for a module to get build steps.</p>}
          <Link to="/tasks" className="link small mt-sm">All tasks <ArrowRight size={12} /></Link>
        </Card>
      </div>
    </>
  );
}

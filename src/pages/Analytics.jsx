import {
  Area, AreaChart, ComposedChart, Bar as RBar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, PolarAngleAxis,
  PolarGrid, PolarRadiusAxis, Radar, RadarChart, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Activity, BarChart3, Brain, PieChart as PieIcon } from "lucide-react";
import { useStore } from "../lib/store.jsx";
import { MODULES, PHASES } from "../data/curriculum.js";
import { completionDates, MOD, moduleMinutes, phasePct, quizStats, totals } from "../lib/progress.js";
import { dayKey, fmtHours, fmtMin, lastNDays, shortDate } from "../lib/format.js";
import { Card, Empty, PageHeader } from "../components/ui.jsx";
import Heatmap from "../components/Heatmap.jsx";
import { axisProps, C, ChartTooltip, Gradients } from "../components/charts.jsx";

const SHORT = { foundation: "Foundations", data: "Data/Web", spring: "Spring", boot: "Boot", adv: "Adv. Spring", ops: "DevOps", ai: "AI" };

export default function Analytics() {
  const { state } = useStore();
  const t = totals(state);

  // 12 weeks of hours
  const weeks = [...Array(12)].map((_, i) => {
    const end = new Date(); end.setHours(0, 0, 0, 0); end.setDate(end.getDate() - (11 - i) * 7);
    const start = new Date(end); start.setDate(end.getDate() - 6);
    const ks = new Set([...Array(7)].map((_, j) => { const d = new Date(start); d.setDate(start.getDate() + j); return dayKey(d); }));
    const m = state.logs.filter(l => ks.has(l.date)).reduce((a, l) => a + l.minutes, 0);
    return { week: shortDate(start), hours: +(m / 60).toFixed(1) };
  });

  // Burn-up: cumulative completed items over 30 days
  const dates = completionDates(state);
  const days30 = lastNDays(30);
  const burn = days30.map(d => {
    const k = dayKey(d);
    return { day: shortDate(d), completed: dates.filter(x => x <= k).length, total: t.items };
  });

  // Time per module (top 7 + other)
  const per = MODULES.map(m => ({ name: m.name, value: moduleMinutes(state, m.id) })).filter(x => x.value > 0).sort((a, b) => b.value - a.value);
  const pie = per.slice(0, 7);
  if (per.length > 7) pie.push({ name: "Other", value: per.slice(7).reduce((a, x) => a + x.value, 0) });

  // Weekday averages
  const wd = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(n => ({ day: n, minutes: 0 }));
  state.logs.forEach(l => { const d = new Date(l.date + "T00:00:00"); wd[(d.getDay() + 6) % 7].minutes += l.minutes; });

  // Time of day
  const slots = [["Night", 0, 5], ["Morning", 5, 12], ["Afternoon", 12, 17], ["Evening", 17, 21], ["Late", 21, 24]].map(([name, a, b]) => ({
    name, minutes: state.logs.filter(l => l.hour !== undefined && l.hour >= a && l.hour < b).reduce((s, l) => s + l.minutes, 0),
  }));

  // Skill radar per phase
  const radar = PHASES.map(p => {
    const ids = MODULES.filter(m => m.phase === p.id).map(m => m.id);
    const qs = state.quizzes.filter(q => ids.includes(q.moduleId));
    const tot = qs.reduce((a, q) => a + q.total, 0);
    return { phase: SHORT[p.id] || p.name, completion: phasePct(state, p.id), mcq: tot ? Math.round(qs.reduce((a, q) => a + q.correct, 0) / tot * 100) : 0 };
  });

  // Phase radial
  const radial = PHASES.map(p => ({ name: p.name, value: phasePct(state, p.id), fill: p.color })).reverse();

  // MCQ
  const acc = MODULES.map(m => ({ name: m.name, ...quizStats(state, m.id) })).filter(x => x.count);
  const trend = state.quizzes.slice(-20).map((q, i) => ({ n: i + 1, score: Math.round(q.correct / q.total * 100), module: MOD[q.moduleId]?.name }));

  // Subtopic completion per module (stacked)
  const stacked = MODULES.filter(m => !m.known).map(m => {
    const d = Object.keys(state.progress[m.id].done).length;
    return { name: m.name.length > 14 ? m.name.slice(0, 13) + "…" : m.name, done: d, left: m.subtopics.length - d };
  });

  const noTime = !state.logs.length;

  return (
    <>
      <PageHeader title="Analytics" subtitle="Where the hours go, and what they turned into." />

      <Card title="Consistency" subtitle="Past 12 months, one square per day">
        <Heatmap state={state} weeks={52} />
      </Card>

      <div className="grid g2 mt">
        <Card title="Weekly hours" subtitle="Last 12 weeks">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={weeks} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
              <Gradients />
              <CartesianGrid stroke={C.grid} vertical={false} />
              <XAxis dataKey="week" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip content={<ChartTooltip fmt={v => v + " h"} />} />
              <Area isAnimationActive={false} type="monotone" dataKey="hours" name="Hours" stroke={C.accent} strokeWidth={2.5} fill="url(#g-accent)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Burn-up" subtitle="Items completed, past 30 days">
          <ResponsiveContainer width="100%" height={250}>
            <ComposedChart data={burn} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
              <Gradients />
              <CartesianGrid stroke={C.grid} vertical={false} />
              <XAxis dataKey="day" {...axisProps} interval={4} />
              <YAxis {...axisProps} domain={[0, t.items]} />
              <Tooltip content={<ChartTooltip />} />
              <Area isAnimationActive={false} type="stepAfter" dataKey="completed" name="Completed" stroke={C.green} strokeWidth={2.5} fill="url(#g-green)" />
              <Line isAnimationActive={false} dataKey="total" name="Total" stroke={C.axis} strokeDasharray="4 4" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid g3 mt">
        <Card title="Time per module">
          {noTime ? <Empty icon={PieIcon}>Log study time to see this.</Empty> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie isAnimationActive={false} data={pie} dataKey="value" nameKey="name" innerRadius={60} outerRadius={92} paddingAngle={1} stroke="none">
                  {pie.map((_, i) => <Cell key={i} fill={C.series[i % C.series.length]} />)}
                </Pie>
                <Tooltip content={<ChartTooltip fmt={fmtMin} />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: C.axis }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
        <Card title="Phase completion">
          <ResponsiveContainer width="100%" height={260}>
            <RadialBarChart data={radial} innerRadius="18%" outerRadius="86%" cy="42%" startAngle={90} endAngle={-270}>
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <RadialBar isAnimationActive={false} dataKey="value" background={{ fill: C.grid }} cornerRadius={0} />
              <Tooltip content={<ChartTooltip fmt={v => v + "%"} />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: C.axis }} />
            </RadialBarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Skill radar" subtitle="Completion against quiz accuracy">
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radar} outerRadius="66%">
              <PolarGrid stroke={C.grid} />
              <PolarAngleAxis dataKey="phase" tick={{ fill: C.axis, fontSize: 10 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar isAnimationActive={false} name="Completion" dataKey="completion" stroke={C.accent} fill={C.accent} fillOpacity={0.3} />
              <Radar isAnimationActive={false} name="MCQ accuracy" dataKey="mcq" stroke={C.pink} fill={C.pink} fillOpacity={0.2} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              <Tooltip content={<ChartTooltip fmt={v => v + "%"} />} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid g2 mt">
        <Card title="By day of week" subtitle="Total minutes per weekday">
          {noTime ? <Empty icon={BarChart3}>No data yet.</Empty> : (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={wd} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                <Gradients />
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="day" {...axisProps} /><YAxis {...axisProps} />
                <Tooltip cursor={{ fill: "rgba(255,255,255,.03)" }} content={<ChartTooltip fmt={fmtMin} />} />
                <RBar isAnimationActive={false} dataKey="minutes" name="Studied" fill="url(#g-bar)" radius={[2, 2, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
        <Card title="Time of day" subtitle="Minutes by time of day">
          {noTime ? <Empty icon={Activity}>No data yet.</Empty> : (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={slots} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid stroke={C.grid} horizontal={false} />
                <XAxis type="number" {...axisProps} /><YAxis type="category" dataKey="name" {...axisProps} width={70} />
                <Tooltip cursor={{ fill: "rgba(255,255,255,.03)" }} content={<ChartTooltip fmt={fmtMin} />} />
                <RBar isAnimationActive={false} dataKey="minutes" name="Studied" radius={[0, 2, 2, 0]} maxBarSize={22}>
                  {slots.map((_, i) => <Cell key={i} fill={C.series[(i + 1) % C.series.length]} />)}
                </RBar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      <Card title="Subtopics per module" subtitle="Covered vs remaining" className="mt">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={stacked} margin={{ top: 10, right: 8, left: -18, bottom: 50 }}>
            <CartesianGrid stroke={C.grid} vertical={false} />
            <XAxis dataKey="name" {...axisProps} angle={-40} textAnchor="end" interval={0} fontSize={10} />
            <YAxis {...axisProps} />
            <Tooltip cursor={{ fill: "rgba(255,255,255,.03)" }} content={<ChartTooltip />} />
            <RBar isAnimationActive={false} dataKey="done" name="Covered" stackId="a" fill={C.green} maxBarSize={26} />
            <RBar isAnimationActive={false} dataKey="left" name="Remaining" stackId="a" fill={C.grid} radius={[2, 2, 0, 0]} maxBarSize={26} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid g2 mt">
        <Card title="MCQ accuracy by module">
          {acc.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={acc} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="name" {...axisProps} /><YAxis {...axisProps} domain={[0, 100]} unit="%" />
                <Tooltip cursor={{ fill: "rgba(255,255,255,.03)" }} content={<ChartTooltip fmt={v => v + "%"} />} />
                <RBar isAnimationActive={false} dataKey="acc" name="Accuracy" radius={[2, 2, 0, 0]} maxBarSize={40}>
                  {acc.map((a, i) => <Cell key={i} fill={a.acc >= 70 ? C.green : a.acc >= 40 ? C.amber : C.red} />)}
                </RBar>
              </BarChart>
            </ResponsiveContainer>
          ) : <Empty icon={Brain}>Take a quiz to see accuracy.</Empty>}
        </Card>
        <Card title="Quiz score trend" subtitle="Last 20 quizzes">
          {trend.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={trend} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="n" {...axisProps} /><YAxis {...axisProps} domain={[0, 100]} unit="%" />
                <Tooltip content={<ChartTooltip fmt={(v, p) => `${v}% · ${p.payload.module}`} />} />
                <Line isAnimationActive={false} type="monotone" dataKey="score" name="Score" stroke={C.pink} strokeWidth={2.5} dot={{ r: 3, fill: C.pink }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <Empty icon={Brain}>No quizzes yet.</Empty>}
        </Card>
      </div>
      <p className="muted xsmall mt">Total studied: {fmtHours(state.logs.reduce((a, l) => a + l.minutes, 0))}</p>
    </>
  );
}

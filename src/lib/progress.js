import { MODULES, PHASES } from "../data/curriculum.js";
import { dayKey, today } from "./format.js";

export const MOD = Object.fromEntries(MODULES.map((m, i) => [m.id, { ...m, index: i }]));
export const PHASE = Object.fromEntries(PHASES.map(p => [p.id, p]));

const doneCount = (s, id) => Object.keys(s.progress[id].done).length;

export function modPct(s, id) {
  const total = MOD[id].subtopics.length + 1;
  return Math.round(((doneCount(s, id) + (s.progress[id].projectDone ? 1 : 0)) / total) * 100);
}
export const isDone = (s, id) => modPct(s, id) === 100;
export const isStarted = (s, id) => doneCount(s, id) > 0 || !!s.progress[id].projectDone;
// softPrereq modules (e.g. DSA) may run in parallel once their prerequisite is started
export const unmetPrereqs = (s, id) => MOD[id].prereqs.filter(p => !isDone(s, p) && !(MOD[id].softPrereq && isStarted(s, p)));

export function status(s, id) {
  if (isDone(s, id)) return "done";
  if (isStarted(s, id)) return unmetPrereqs(s, id).length ? "gap" : "progress";
  return unmetPrereqs(s, id).length ? "locked" : "ready";
}

export function totals(s) {
  let items = 0, done = 0, subs = 0, subsDone = 0, projects = 0;
  MODULES.forEach(m => {
    const n = doneCount(s, m.id);
    items += m.subtopics.length + 1; done += n + (s.progress[m.id].projectDone ? 1 : 0);
    subs += m.subtopics.length; subsDone += n; if (s.progress[m.id].projectDone) projects++;
  });
  return {
    items, done, subs, subsDone, projects,
    pct: Math.round((done / items) * 100),
    modulesDone: MODULES.filter(m => isDone(s, m.id)).length,
  };
}

export function phasePct(s, phaseId) {
  const ms = MODULES.filter(m => m.phase === phaseId);
  return Math.round(ms.reduce((a, m) => a + modPct(s, m.id), 0) / ms.length);
}

export const minutesOn = (s, day) => s.logs.filter(l => l.date === day).reduce((a, l) => a + l.minutes, 0);
export const totalMinutes = s => s.logs.reduce((a, l) => a + l.minutes, 0);
export const moduleMinutes = (s, id) => s.logs.filter(l => l.moduleId === id).reduce((a, l) => a + l.minutes, 0);

export function streak(s) {
  const days = new Set(s.logs.map(l => l.date));
  let n = 0; const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export function bestStreak(s) {
  const days = [...new Set(s.logs.map(l => l.date))].sort();
  let best = 0, cur = 0, prev = null;
  days.forEach(k => {
    const d = new Date(k + "T00:00:00");
    cur = prev && (d - prev) / 864e5 === 1 ? cur + 1 : 1;
    best = Math.max(best, cur); prev = d;
  });
  return best;
}

export function quizStats(s, id) {
  const qs = id ? s.quizzes.filter(q => q.moduleId === id) : s.quizzes;
  const total = qs.reduce((a, q) => a + q.total, 0), correct = qs.reduce((a, q) => a + q.correct, 0);
  return { count: qs.length, total, correct, acc: total ? Math.round((correct / total) * 100) : null };
}

export function nextModule(s) {
  const all = Object.values(MOD);
  return all.find(m => status(s, m.id) === "progress")
    || all.find(m => status(s, m.id) === "ready")
    || all.find(m => !isDone(s, m.id));
}

export const gaps = s => MODULES.filter(m => status(s, m.id) === "gap");

// All completion events (subtopics + projects) as dates, for burn-up charts
export function completionDates(s) {
  const out = [];
  MODULES.forEach(m => {
    Object.values(s.progress[m.id].done).forEach(d => out.push(d));
    if (s.progress[m.id].projectDone) out.push(s.progress[m.id].projectDone);
  });
  return out;
}

export const isToday = k => k === today();

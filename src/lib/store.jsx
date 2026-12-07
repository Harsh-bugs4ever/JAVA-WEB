import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { MODULES } from "../data/curriculum.js";
import { today, uid } from "./format.js";

const STORE_KEY = "javaJourney.react.v1";
export const DEFAULT_MODEL = "openai/gpt-oss-120b";
// Models Groq has retired; saved settings pointing at them are moved to the default.
const RETIRED_MODELS = ["llama-3.3-70b-versatile", "llama3-70b-8192", "llama-3.1-70b-versatile"];

/*
  progress[moduleId] = { done: { [subtopicIndex]: "YYYY-MM-DD" }, projectDone: "YYYY-MM-DD" | null }
  logs:    { id, date, minutes, moduleId, note, hour }
  quizzes: { id, date, moduleId, total, correct, difficulty, weak: string[] }
  tasks:   { id, moduleId, title, done, createdAt, doneAt }
*/
function defaultState() {
  const progress = {};
  MODULES.forEach(m => {
    progress[m.id] = m.known
      ? { done: Object.fromEntries(m.subtopics.map((_, i) => [i, today()])), projectDone: today() }
      : { done: {}, projectDone: null };
  });
  return {
    settings: { apiKey: "", model: DEFAULT_MODEL, dailyGoal: 180, name: "" },
    progress, logs: [], quizzes: [], tasks: [], projects: {}, timer: null,
  };
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (!s) return defaultState();
    return normalize(s);
  } catch { return defaultState(); }
}
function normalize(s) {
  const d = defaultState();
  const out = { ...d, ...s, settings: { ...d.settings, ...s.settings }, progress: { ...d.progress } };
  if (!out.settings.model || RETIRED_MODELS.includes(out.settings.model)) out.settings.model = DEFAULT_MODEL;
  MODULES.forEach(m => { if (s.progress?.[m.id]) out.progress[m.id] = { done: {}, projectDone: null, ...s.progress[m.id] }; });
  return out;
}

const StoreCtx = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [toastMsg, setToastMsg] = useState(null);

  useEffect(() => { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }, [state]);

  // update(draft => { ...mutate... })
  const update = useCallback(fn => setState(s => { const n = structuredClone(s); fn(n); return n; }), []);

  const toast = useCallback(msg => {
    setToastMsg({ msg, key: Date.now() });
    clearTimeout(toast.t);
    toast.t = setTimeout(() => setToastMsg(null), 2800);
  }, []);

  const actions = {
    toggleSubtopic: (id, i) => update(s => {
      const d = s.progress[id].done;
      if (d[i]) delete d[i]; else d[i] = today();
    }),
    setAllSubtopics: (id, on) => update(s => {
      const m = MODULES.find(x => x.id === id);
      s.progress[id].done = on ? Object.fromEntries(m.subtopics.map((_, i) => [i, s.progress[id].done[i] || today()])) : {};
    }),
    toggleProject: id => update(s => { s.progress[id].projectDone = s.progress[id].projectDone ? null : today(); }),
    addLog: (moduleId, minutes, note = "Manual", date = today()) => update(s => {
      s.logs.push({ id: uid(), date, minutes, moduleId, note, hour: new Date().getHours() });
    }),
    deleteLog: id => update(s => { s.logs = s.logs.filter(l => l.id !== id); }),
    startTimer: moduleId => update(s => { s.timer = { start: Date.now(), moduleId }; }),
    stopTimer: () => {
      const t = state.timer;
      if (!t) return { logged: 0, mod: null };
      const mins = Math.round((Date.now() - t.start) / 60000);
      const log = { id: uid(), date: today(), minutes: mins, moduleId: t.moduleId, note: "Timer", hour: new Date(t.start).getHours() };
      update(s => { if (mins >= 1) s.logs.push(log); s.timer = null; });
      return { logged: mins >= 1 ? mins : 0, mod: t.moduleId };
    },
    addQuiz: q => update(s => { s.quizzes.push({ id: uid(), date: today(), ...q }); }),
    addTask: (moduleId, title) => update(s => { s.tasks.push({ id: uid(), moduleId, title, done: false, createdAt: today(), doneAt: null }); }),
    addTasks: (moduleId, titles) => {
      const fresh = titles.filter(title => !state.tasks.some(t => t.title === title))
        .map(title => ({ id: uid(), moduleId, title, done: false, createdAt: today(), doneAt: null }));
      update(s => { s.tasks.push(...fresh); });
      return fresh.length;
    },
    toggleTask: id => update(s => { const t = s.tasks.find(x => x.id === id); t.done = !t.done; t.doneAt = t.done ? today() : null; }),
    deleteTask: id => update(s => { s.tasks = s.tasks.filter(t => t.id !== id); }),
    setProject: (id, project) => update(s => { s.projects[id] = project; }),
    setSettings: patch => update(s => { Object.assign(s.settings, patch); }),
    importData: data => update(s => { const key = s.settings.apiKey; Object.assign(s, normalize(data)); if (!s.settings.apiKey) s.settings.apiKey = key; }),
    reset: () => update(s => { const key = s.settings.apiKey; Object.assign(s, defaultState()); s.settings.apiKey = key; }),
  };

  return (
    <StoreCtx.Provider value={{ state, actions, toast }}>
      {children}
      {toastMsg && <div className="toast" key={toastMsg.key}>{toastMsg.msg}</div>}
    </StoreCtx.Provider>
  );
}

export const useStore = () => useContext(StoreCtx);

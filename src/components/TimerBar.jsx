import { useEffect, useState } from "react";
import { Play, Square } from "lucide-react";
import { useStore } from "../lib/store.jsx";
import { MODULES } from "../data/curriculum.js";
import { MOD, minutesOn, nextModule } from "../lib/progress.js";
import { fmtMin, today } from "../lib/format.js";

const hms = s => [s / 3600, (s % 3600) / 60, s % 60].map(v => String(Math.floor(v)).padStart(2, "0")).join(":");

export default function TimerBar() {
  const { state, actions, toast } = useStore();
  const [mod, setMod] = useState(() => state.timer?.moduleId || nextModule(state)?.id || "core");
  const [, tick] = useState(0);
  const running = !!state.timer;

  useEffect(() => {
    if (!running) return;
    const i = setInterval(() => tick(t => t + 1), 1000);
    return () => clearInterval(i);
  }, [running]);

  const elapsed = running ? Math.floor((Date.now() - state.timer.start) / 1000) : 0;
  const todayMin = minutesOn(state, today());

  const toggle = () => {
    if (running) {
      const { logged, mod: m } = actions.stopTimer();
      toast(logged ? `Logged ${fmtMin(logged)} on ${MOD[m].name}` : "Session under 1 minute, not logged");
    } else actions.startTimer(mod);
  };

  return (
    <div className={`timer ${running ? "running" : ""}`}>
      <div className="timer-today"><span className="muted xsmall">Today</span><b>{fmtMin(todayMin)}</b></div>
      <select value={running ? state.timer.moduleId : mod} onChange={e => setMod(e.target.value)} disabled={running}>
        {MODULES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
      </select>
      <span className="timer-clock">{hms(elapsed)}</span>
      <button className={`btn ${running ? "green" : "primary"}`} onClick={toggle}>
        {running ? <><Square size={14} /> Stop & log</> : <><Play size={14} /> Start</>}
      </button>
    </div>
  );
}

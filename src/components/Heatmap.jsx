import { dayKey, fmtMin } from "../lib/format.js";
import { minutesOn } from "../lib/progress.js";

export default function Heatmap({ state, weeks = 26 }) {
  const goal = state.settings.dailyGoal;
  const end = new Date();
  const start = new Date(); start.setDate(end.getDate() - weeks * 7 + 1); start.setDate(start.getDate() - start.getDay());
  const cells = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const m = minutesOn(state, dayKey(d));
    const lvl = m === 0 ? 0 : m < goal * 0.33 ? 1 : m < goal * 0.66 ? 2 : m < goal ? 3 : 4;
    cells.push({ k: dayKey(d), m, lvl, month: d.getDate() <= 7 && d.getDay() === 0 ? d.toLocaleDateString(undefined, { month: "short" }) : null });
  }
  const cols = Math.ceil(cells.length / 7);
  return (
    <div className="heatmap-wrap">
      <div className="heat-months" style={{ gridTemplateColumns: `repeat(${cols}, 14px)` }}>
        {Array.from({ length: cols }, (_, c) => <span key={c}>{cells[c * 7]?.month || ""}</span>)}
      </div>
      <div className="heatmap">
        {cells.map(c => <div key={c.k} className={`heat l${c.lvl}`} title={`${c.k}: ${fmtMin(c.m)}`} />)}
      </div>
      <div className="heat-legend">Less {[0, 1, 2, 3, 4].map(l => <span key={l} className={`heat l${l}`} />)} More · darkest = daily goal hit</div>
    </div>
  );
}

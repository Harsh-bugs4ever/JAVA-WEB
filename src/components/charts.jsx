// Chart styling. One accent (burnt orange) for "the thing that matters",
// warm greys for everything else.
export const C = {
  grid: "#24221f",
  axis: "#7d776e",
  muted: "#45413b",
  accent: "#e8772e",
  sand: "#d8ccb8",
  green: "#8aab5f",
  amber: "#d4a72c",
  red: "#c95b45",
  cyan: "#6f9bb0",
  pink: "#d8ccb8",
  series: ["#e8772e", "#d8ccb8", "#8aab5f", "#6f9bb0", "#d4a72c", "#8c857b", "#b06f5b", "#5a554d"],
};

export const axisProps = { stroke: C.axis, fontSize: 11, minTickGap: 18, tickLine: false, axisLine: false, fontFamily: "IBM Plex Mono, monospace" };

export function ChartTooltip({ active, payload, label, fmt = v => v }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      {label !== undefined && <div className="chart-tip-label">{label}</div>}
      {payload.map(p => (
        <div key={p.dataKey + p.name} className="chart-tip-row">
          <span className="dot" style={{ background: p.color || p.payload?.fill }} />
          <span>{p.name}</span>
          <b>{fmt(p.value, p)}</b>
        </div>
      ))}
    </div>
  );
}

// Fill definitions referenced as url(#g-…) by charts. Kept flat on purpose.
export const Gradients = () => (
  <defs>
    {Object.entries({ accent: C.accent, cyan: C.cyan, green: C.green, pink: C.sand, amber: C.amber }).map(([k, c]) => (
      <linearGradient key={k} id={`g-${k}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={c} stopOpacity={0.18} />
        <stop offset="100%" stopColor={c} stopOpacity={0.04} />
      </linearGradient>
    ))}
    <linearGradient id="g-bar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={C.accent} /><stop offset="100%" stopColor={C.accent} />
    </linearGradient>
    <linearGradient id="g-bar-green" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={C.accent} /><stop offset="100%" stopColor={C.accent} />
    </linearGradient>
  </defs>
);

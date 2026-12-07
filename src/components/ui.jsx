import { AlertTriangle, Check, Lock } from "lucide-react";

export const Card = ({ title, subtitle, action, children, className = "", style }) => (
  <div className={`card ${className}`} style={style}>
    {(title || action) && (
      <div className="card-head">
        <div>
          {title && <h3>{title}</h3>}
          {subtitle && <p className="muted small">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
  </div>
);

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="page-header">
    <div>
      <h1>{title}</h1>
      {subtitle && <p className="muted">{subtitle}</p>}
    </div>
    {children && <div className="row">{children}</div>}
  </div>
);

// Stat cell. `icon` and `color` are accepted for compatibility but not drawn:
// the number is the point.
export function StatCard({ label, value, sub, pct }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
      {pct !== undefined && <Bar pct={pct} height={3} />}
    </div>
  );
}

export const Bar = ({ pct, color = "var(--accent)", height = 4 }) => (
  <div className="bar" style={{ height }}>
    <div className="bar-fill" style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: color }} />
  </div>
);

export function Ring({ pct, size = 120, stroke = 6, color = "var(--accent)", children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--line)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={c - (Math.min(100, pct) / 100) * c}
          style={{ transform: "rotate(-90deg)", transformOrigin: "center", transition: "stroke-dashoffset .6s ease" }} />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

export const Badge = ({ tone = "plain", children, icon: Icon }) => (
  <span className={`badge ${tone}`}>{Icon && <Icon size={11} />}{children}</span>
);

const STATUS = {
  done: ["green", Check, "done"],
  progress: ["accent", null, "in progress"],
  gap: ["amber", AlertTriangle, "in progress, gaps"],
  locked: ["muted", Lock, "locked"],
  ready: ["plain", null, "ready"],
};
export function StatusBadge({ status }) {
  const [tone, Icon, label] = STATUS[status];
  return <Badge tone={tone} icon={Icon}>{label}</Badge>;
}

export const Empty = ({ children }) => <div className="empty">{children}</div>;

export const Spinner = () => <span className="spinner" />;

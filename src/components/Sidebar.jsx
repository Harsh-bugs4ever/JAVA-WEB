import { NavLink } from "react-router-dom";
import { useStore } from "../lib/store.jsx";
import { gaps, totals } from "../lib/progress.js";
import { Bar } from "./ui.jsx";

const LINKS = [
  { to: "/", label: "My Track", end: true },
  { to: "/study", label: "Study Log" },
  { to: "/analytics", label: "Analytics" },
  { to: "/roadmap", label: "Topics & Roadmap" },
  { to: "/mcq", label: "MCQ Practice" },
  { to: "/prerequisites", label: "Prerequisites", badge: "gaps" },
  { to: "/tasks", label: "Tasks", badge: "tasks" },
  { to: "/settings", label: "Settings" },
];

export default function Sidebar() {
  const { state } = useStore();
  const t = totals(state);
  const counts = { gaps: gaps(state).length, tasks: state.tasks.filter(x => !x.done).length };
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">java<span>/</span>journey</span>
        <span className="brand-sub">backend track</span>
      </div>
      <nav>
        {LINKS.map(({ to, label, end, badge }, i) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <span className="nav-num">{String(i + 1).padStart(2, "0")}</span>
            <span>{label}</span>
            {badge && counts[badge] > 0 && <span className={`nav-count ${badge === "gaps" ? "warn" : ""}`}>{counts[badge]}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-foot">
        <div className="row between"><span className="label">Overall</span><span className="mono">{t.pct}%</span></div>
        <Bar pct={t.pct} height={3} />
        <div className="muted xsmall mono">{t.modulesDone}/{Object.keys(state.progress).length} modules · {t.done}/{t.items} items</div>
      </div>
    </aside>
  );
}

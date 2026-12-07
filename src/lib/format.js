export const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const today = () => dayKey(new Date());
export const uid = () => Math.random().toString(36).slice(2, 10);
export const fmtMin = m => (m >= 60 ? `${Math.floor(m / 60)}h ${Math.round(m % 60)}m` : `${Math.round(m)}m`);
export const fmtHours = m => `${(m / 60).toFixed(1)}h`;
export const parseDay = k => { const [y, mo, d] = k.split("-").map(Number); return new Date(y, mo - 1, d); };
export const shortDate = d => d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
export function lastNDays(n) {
  return [...Array(n)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (n - 1) + i); return d; });
}
export const pctColor = p => (p >= 70 ? "var(--green)" : p >= 40 ? "var(--amber)" : "var(--red)");

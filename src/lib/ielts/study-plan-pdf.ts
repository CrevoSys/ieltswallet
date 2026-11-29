import { addDays, type StoredPlanDay } from "./study-plan";

const esc = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const MODULE_COLOR: Record<string, string> = {
  listening: "#2563eb", reading: "#d97706", writing: "#7c3aed", speaking: "#059669",
};
const PHASE_BG: Record<string, string> = { Foundation: "#eff6ff", Practice: "#ffffff", "Mock & review": "#fef3c7" };

/** Opens a spreadsheet-style "Study Plan" page and the print dialog; the user picks "Save as PDF". */
export function downloadStudyPlanPdf(opts: {
  days: StoredPlanDay[];
  completed: string[];
  today: string;
  targetBand: number;
  duration?: string | null;
  examDate?: string | null;
  userName?: string;
}) {
  const win = window.open("", "_blank", "width=1100,height=800");
  if (!win) return false;

  const done = new Set(opts.completed);
  const weeks: StoredPlanDay[][] = [];
  for (const d of opts.days) (weeks[d.week - 1] ??= []).push(d);
  // Dates are calendar days; format in UTC so the label never shifts by the viewer's timezone.
  const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
  const meta = [
    opts.userName,
    `Target band ${opts.targetBand}`,
    `Duration: ${opts.duration || "1 month (default)"}`,
    opts.examDate && `Exam: ${opts.examDate}`,
    `${weeks.length} weeks`,
    `${done.size}/${opts.days.length} days done`,
  ].filter(Boolean).map((m) => esc(String(m))).join(" &nbsp;|&nbsp; ");

  const rows = weeks.map((w) => {
    const first = w[0];
    const hours = (w.reduce((s, d) => s + d.minutes, 0) / 60).toFixed(1);
    const cells = w.map((d) => {
      const mock = d.module === "mock";
      const label = mock ? "Mock test" : d.module[0].toUpperCase() + d.module.slice(1);
      const status = done.has(d.date) ? '<span class="ok">✓ Done</span>' : d.date < opts.today ? '<span class="miss">Missed</span>' : "";
      return `<td><b style="color:${mock ? "#b45309" : MODULE_COLOR[d.module]}">${fmt(d.date, { weekday: "short" })} · ${label}</b><br>${esc(d.title)}<span class="m">${d.minutes} min ${status}</span></td>`;
    }).join("");
    const range = `${fmt(first.date, { month: "short", day: "numeric" })} – ${fmt(addDays(first.date, 6), { month: "short", day: "numeric" })}`;
    return `<tr style="background:${PHASE_BG[first.phase]}"><td class="n">${first.week}</td><td class="nw">${range}</td><td class="nw">${first.phase}</td>${cells}<td class="n">${hours}</td></tr>`;
  }).join("");

  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Study Plan</title><style>
    @page{size:A4 landscape;margin:10mm}
    body{font-family:Arial,Helvetica,sans-serif;color:#0f172a;margin:16px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    h1{margin:0 0 4px;font-size:22px}.meta{color:#475569;font-size:12px;margin-bottom:14px}
    table{width:100%;border-collapse:collapse;font-size:10px;table-layout:fixed}
    th,td{border:1px solid #cbd5e1;padding:5px 6px;vertical-align:top;text-align:left;line-height:1.35}
    th{background:#1e3a8a;color:#fff;font-size:10px;font-weight:600}
    tr{break-inside:avoid}.n{text-align:center;font-weight:600}.nw{white-space:nowrap}
    .m{display:block;color:#64748b;margin-top:2px}.ok{color:#059669;font-weight:700}.miss{color:#dc2626;font-weight:700}
    col.c1{width:34px}col.c2{width:92px}col.c3{width:76px}col.c11{width:44px}
    .legend{margin-top:10px;font-size:10px;color:#475569}
    .legend span{display:inline-block;width:10px;height:10px;border:1px solid #cbd5e1;vertical-align:middle;margin:0 4px 0 12px}
  </style></head><body>
    <h1>Study Plan</h1><div class="meta">${meta}</div>
    <table><colgroup><col class="c1"><col class="c2"><col class="c3"><col span="7"><col class="c11"></colgroup>
      <thead><tr><th>Wk</th><th>Dates</th><th>Phase</th>${[1, 2, 3, 4, 5, 6, 7].map((i) => `<th>Day ${i}</th>`).join("")}<th>Hours</th></tr></thead>
      <tbody>${rows}</tbody></table>
    <div class="legend">Phases:${Object.entries(PHASE_BG).map(([p, c]) => `<span style="background:${c}"></span>${p}`).join("")}</div>
  </body></html>`);
  win.document.close();
  win.focus();
  win.print();
  return true;
}

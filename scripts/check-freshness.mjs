// Warn-only (add --enforce to fail): flags register rows whose source_date is older than the
// thresholds in data/verified_sources/README.md. Rows named in register_exemptions.csv are skipped.
import { readFileSync } from "node:fs";

const MONTHS = { fast: 24, mid: 36, structural: 60 };
// 24 months: costs, safety, air, business activity · 36: health, education, labour, utilities · rest: structural (60).
const fast = /(_cost|^rent$|^utilities$|gross_income|safety|clean_air|entrepreneur|investment|friction|visitor_flow|gdp_growth)/;
const mid = /(health|education|working_time|water_sanitation|utilit|digital_infrastructure|suicide)/;
const limitFor = (field) => (fast.test(field) ? MONTHS.fast : mid.test(field) ? MONTHS.mid : MONTHS.structural);

function csv(path) {
  const rows = []; let row = [], cell = "", q = false;
  for (const ch of readFileSync(path, "utf8") + "\n") {
    if (q) { if (ch === '"') q = false; else cell += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); cell = ""; if (row.length > 1 || row[0]) rows.push(row); row = []; }
    else if (ch !== "\r") cell += ch;
  }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

const exempt = new Set(csv("data/verified_sources/register_exemptions.csv").map((r) => `${r.city_id}|${r.input_key}`));
const now = new Date();
const stale = {};
let dated = 0;
const undated = {};
for (const r of csv("data/verified_sources/city_inputs.csv")) {
  if (exempt.has(`${r.city_id}|${r.field}`)) continue;
  const d = new Date(r.source_date);
  if (!r.source_date || Number.isNaN(+d)) { if (r.value) undated[r.field] = (undated[r.field] ?? 0) + 1; continue; }
  dated++;
  const months = (now - d) / (30.44 * 864e5);
  const limit = limitFor(r.field);
  if (months > limit) (stale[r.field] ??= []).push({ city: r.city_id, date: r.source_date, months: Math.round(months), limit });
}
const total = Object.values(stale).reduce((n, a) => n + a.length, 0);
console.log(`freshness: ${dated} dated register rows checked, ${total} older than their limit`);
for (const [field, rows] of Object.entries(stale).sort((a, b) => b[1].length - a[1].length)) {
  const oldest = rows.reduce((m, x) => (x.months > m.months ? x : m));
  console.log(`  ${field}: ${rows.length} rows over ${rows[0].limit} months (oldest ${oldest.city} ${oldest.date}, ${oldest.months} months)`);
}
const noDate = Object.values(undated).reduce((n, v) => n + v, 0);
if (noDate) {
  console.log(`undated: ${noDate} rows carry a value but no usable source_date (cannot be checked)`);
  for (const [f, n] of Object.entries(undated).sort((x, y) => y[1] - x[1])) console.log(`  ${f}: ${n}`);
}
if ((total || noDate) && process.argv.includes("--enforce")) { console.error("FRESHNESS GATE FAILED"); process.exit(1); }
console.log(total ? "warn-only: not failing the build" : "FRESHNESS GATE PASSED");

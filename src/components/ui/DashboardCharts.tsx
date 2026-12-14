import { Link } from "react-router-dom";
import { ChartFrame, RemediationProgress, type StatusPart } from "./Charts";
import { Legend, LineArea, SEVERITY_SERIES, StackedBars, type BarRow } from "./Plots";
import { destination } from "../../lib/nav";
import type { NavItem, Product } from "../../types/nav";

const SEV = ["Critical", "High", "Medium", "Low"];
const STATUS_COLOR: Record<string, string> = { Open: "var(--high)", "In progress": "var(--accent)", Fixed: "var(--good)" };
const STATUS_ORDER = ["Open", "In progress", "Fixed"];

const findingsTable = (product: Product) =>
  product.sections.find((s) => s.id === "findings")?.items.find((i) => i.id === "all")?.table;

/** Findings counted by status, from the product's own findings table. */
function statusParts(product: Product): StatusPart[] {
  const t = findingsTable(product);
  if (!t) return [];
  const col = t.cols.indexOf("Status");
  const counts = new Map<string, number>();
  for (const r of t.rows) counts.set(r[col], (counts.get(r[col]) ?? 0) + 1);
  return [...counts]
    .sort(([a], [b]) => (STATUS_ORDER.indexOf(a) + 99) % 99 - (STATUS_ORDER.indexOf(b) + 99) % 99)
    .map(([label, n]) => [label, n, STATUS_COLOR[label] ?? "var(--info)"]);
}

/** Open findings per target or asset and severity, counted from the findings table. */
function riskRows(product: Product): BarRow[] {
  const t = findingsTable(product);
  if (!t) return [];
  const sev = t.cols.indexOf("Severity");
  const status = t.cols.indexOf("Status");
  const where = t.cols.findIndex((c) => c === "Target" || c === "Asset");
  const by = new Map<string, Record<string, number>>();
  for (const r of t.rows) {
    if (r[status] === "Fixed" || r[status] === "Ignored" || !SEV.includes(r[sev])) continue;
    const v = by.get(r[where]) ?? {};
    v[r[sev]] = (v[r[sev]] ?? 0) + 1;
    by.set(r[where], v);
  }
  return [...by].map(([label, values]) => ({ key: label, label, values, to: destination(product, "findings", "all", { needle: label }) }));
}

/**
 * Progress at a glance, for whoever asks "are we getting better?": the trend over recent scans and
 * how many findings are fixed. Every number is one the page data already holds.
 */
export function DashboardOverview({ product, item }: { product: Product; item: NavItem }) {
  const values = item.chart ?? [];
  const title = item.chartTitle ?? "Trend";
  const point = (i: number) => `Scan ${i + 1}${i === values.length - 1 ? " (latest)" : ""}`;
  const parts = statusParts(product);
  const all = destination(product, "findings", "all");

  return (
    <div className="grid2">
      <ChartFrame
        title={title}
        to={destination(product, "scans", "all")}
        toLabel="View scans"
        meta={`oldest to latest, latest ${values[values.length - 1]}`}
        table={{ head: ["Scan", "Value"], rows: values.map((v, i) => [point(i), v]) }}
      >
        <LineArea
          to={destination(product, "scans", "all")}
          name={title}
          points={values.map((v, i) => ({ key: String(i), label: point(i), short: String(i + 1), value: v }))}
        />
      </ChartFrame>
      {parts.length > 0 && (
        <div className="card">
          <div className="cardhead">
            <h4>Remediation progress</h4>
            {all && <Link className="cardlink" to={all}>View findings</Link>}
          </div>
          <RemediationProgress parts={parts} linkFor={(l) => destination(product, "findings", "all", { filters: { Status: l } })} />
        </div>
      )}
    </div>
  );
}

/** For whoever fixes things: where the open findings are, split by severity. */
export function RiskByTarget({ product }: { product: Product }) {
  const bars = riskRows(product);
  if (!bars.length) return null;
  return (
    <ChartFrame
      title="Open findings by target"
      to={destination(product, "findings", "all")}
      toLabel="View findings"
      meta={`${bars.length} with open findings`}
      table={{ head: ["Target", ...SEV], rows: bars.map((b) => [b.label, ...SEV.map((s) => b.values[s] ?? 0)]) }}
    >
      <Legend series={SEVERITY_SERIES} />
      <StackedBars rows={bars} series={SEVERITY_SERIES} />
    </ChartFrame>
  );
}

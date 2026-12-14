import { ChartFrame, PostureGauge, SeverityBreakdown, WEEKDAYS } from "./Charts";
import { Legend, LineArea, SEVERITY_SERIES, StackedBars, StackedColumns, type BarRow, type StackRow } from "./Plots";
import { Link } from "react-router-dom";
import { destination } from "../../lib/nav";
import type { NavItem, Product } from "../../types/nav";

const SEV = ["Critical", "High", "Medium", "Low"];

/** Open findings per target or asset and severity, from the product's own findings table. */
function riskRows(product: Product): BarRow[] {
  const t = product.sections.find((s) => s.id === "findings")?.items.find((i) => i.id === "all")?.table;
  if (!t) return [];
  const sev = t.cols.indexOf("Severity");
  const status = t.cols.indexOf("Status");
  const where = t.cols.findIndex((c) => c === "Target" || c === "Asset");
  const by = new Map<string, Record<string, number>>();
  for (const r of t.rows) {
    if (r[status] === "Fixed" || !SEV.includes(r[sev])) continue;
    const v = by.get(r[where]) ?? {};
    v[r[sev]] = (v[r[sev]] ?? 0) + 1;
    by.set(r[where], v);
  }
  return [...by].map(([label, values]) => ({ key: label, label, values, to: destination(product, "findings", "all", { needle: label }) }));
}

/**
 * Dashboard charts for a landing page, in the console's chart style: the trend line, a severity
 * stack per day, and open findings by target. The per-day severity split is the product's current
 * severity mix applied to each day's total, because the sample data has no per-day breakdown.
 */
export function DashboardCharts({ product, item }: { product: Product; item: NavItem }) {
  const values = item.chart ?? [];
  const total = product.severity.reduce((n, p) => n + p[1], 0) || 1;
  const days: StackRow[] = values.map((v, i) => {
    const split: Record<string, number> = {};
    for (const [label, count] of product.severity) split[label] = Math.round((v * count) / total);
    return { key: String(i), label: WEEKDAYS[i] ?? String(i + 1), short: WEEKDAYS[i] ?? String(i + 1), values: split };
  });
  const bars = riskRows(product);

  return (
    <>
      <div className="grid2">
        <ChartFrame
          title={item.chartTitle ?? "Trend"}
          meta={`latest ${values[values.length - 1]}`}
          table={{ head: ["Scan", "Value"], rows: values.map((v, i) => [`Scan ${i + 1}`, v]) }}
        >
          <LineArea
            to={destination(product, "scans", "all")}
            name={item.chartTitle ?? "Trend"}
            points={values.map((v, i) => ({ key: String(i), label: `Scan ${i + 1}`, short: String(i + 1), value: v }))}
          />
        </ChartFrame>
        <div className="stack">
          <div className="card">
            <h4>Security posture <span className="tag" title="Weights are chosen for this mock, not measured">sample score</span></h4>
            <PostureGauge parts={product.severity} />
          </div>
          <div className="card">
            <div className="cardhead">
            <h4>Open findings by severity</h4>
            {destination(product, "findings", "all") && <Link className="cardlink" to={destination(product, "findings", "all")!}>View findings</Link>}
          </div>
            <SeverityBreakdown parts={product.severity} linkFor={(l) => destination(product, "findings", "all", { filters: { Severity: l } })} />
          </div>
        </div>
      </div>

      <div className="grid2 even">
        <ChartFrame
          title="Open findings by severity"
          meta="per day, illustrative split"
          table={{ head: ["Day", ...SEV], rows: days.map((d) => [d.short, ...SEV.map((s) => d.values[s] ?? 0)]) }}
        >
          <Legend series={SEVERITY_SERIES} />
          <StackedColumns rows={days} series={SEVERITY_SERIES} />
        </ChartFrame>
        {bars.length > 0 && (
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
        )}
      </div>
    </>
  );
}

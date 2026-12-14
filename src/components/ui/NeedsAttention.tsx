import { Link } from "react-router-dom";
import { SeverityPill } from "./Badges";
import { pagePath } from "../../lib/nav";
import type { NavItem, Product } from "../../types/nav";

const RANK: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3, Info: 4 };

const find = (product: Product, section: string, item: string): NavItem | undefined =>
  product.sections.find((s) => s.id === section)?.items.find((i) => i.id === item);

/**
 * "Fix first" strip for a product's landing dashboard, built from that product's own findings
 * (and, for Surfacia, its attack chains). Same data as the findings pages; nothing new is invented.
 */
export function NeedsAttention({ product }: { product: Product }) {
  const all = find(product, "findings", "all")?.table;
  const chains = find(product, "findings", "chains")?.table;
  if (!all) return null;
  const col = (name: string) => all.cols.indexOf(name);
  const sev = col("Severity"), name = col("Finding"), status = col("Status");
  const where = all.cols.findIndex((c) => c === "Target" || c === "Asset");
  const urgent = all.rows
    .filter((r) => r[status] !== "Fixed" && r[status] !== "Ignored")
    .sort((a, b) => RANK[a[sev]] - RANK[b[sev]])
    .slice(0, 4);

  return (
    <div className="grid2 attn">
      <div className="card">
        <div className="cardhead"><h4>Fix first: open findings by severity</h4></div>
        <ul className="urgent">
          {urgent.map((r) => (
            <li key={r[name]}>
              <SeverityPill level={r[sev]} />
              <Link to={pagePath(product.id, "findings", "all")}>{r[name]}</Link>
              <span>{r[where]}</span>
              <em>{r[status]}</em>
            </li>
          ))}
        </ul>
        <Link className="link" to={pagePath(product.id, "findings", "all")}>View all findings</Link>
      </div>
      {chains && (
        <div className="card">
          <div className="cardhead"><h4>Attack chains: fix one point, break the chain</h4></div>
          <ul className="urgent">
            {chains.rows.map((r) => (
              <li key={r[0]} className="chain">
                <SeverityPill level={r[1]} />
                <Link to={pagePath(product.id, "findings", "chains")}>{r[0]}</Link>
                <span>{r[2]} steps</span>
                <em>Fix: {r[3]}</em>
              </li>
            ))}
          </ul>
          <Link className="link" to={pagePath(product.id, "findings", "chains")}>View attack chains</Link>
        </div>
      )}
    </div>
  );
}

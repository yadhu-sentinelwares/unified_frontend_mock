import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { destination } from "../../lib/nav";
import { SeverityPill } from "./Badges";
import type { GraphData, GraphKind, GraphNode, Product } from "../../types/nav";

const KIND: Record<GraphKind, string> = { domain: "Domain", host: "Host", service: "Service or route", finding: "Finding", data: "Data at risk" };
const COL = 220, ROW = 66, NW = 168, NH = 40, PAD = 16;
const riskVar = (r?: string) => (r ? `var(--${{ Critical: "crit", High: "high", Medium: "med", Low: "low" }[r]})` : "var(--line)");

/**
 * Connected map of assets and findings, left to right. Hover or focus a node for its context and
 * its direct neighbours; "Attack path" highlights the chain an attacker would follow. Sample data.
 */
export function AssetGraph({ graph, product }: { graph: GraphData; product: Product }) {
  const navigate = useNavigate();
  /** The page that lists this node, or undefined when no row matches it (then the node is not a link). */
  const go = (n: GraphNode): string | undefined => {
    if (n.kind === "finding" || n.kind === "service") return destination(product, "findings", "all", { needle: n.label });
    if (n.kind === "host" || n.kind === "domain")
      return destination(product, "assets", "hosts", { needle: n.label }) ?? destination(product, "assets", "assets", { needle: n.label });
    return undefined;
  };
  const { nodes, edges, path } = graph;
  const [active, setActive] = useState<string | null>(null);
  const [showPath, setShowPath] = useState(!!path);

  const layers = Math.max(...nodes.map((n) => n.layer)) + 1;
  const perLayer = (l: number) => nodes.filter((n) => n.layer === l);
  const rows = Math.max(...Array.from({ length: layers }, (_, l) => perLayer(l).length));
  const W = PAD * 2 + (layers - 1) * COL + NW;
  const H = PAD * 2 + (rows - 1) * ROW + NH;
  const pos = (n: GraphNode) => {
    const list = perLayer(n.layer);
    const offset = ((rows - list.length) * ROW) / 2;
    return { x: PAD + n.layer * COL, y: PAD + offset + list.indexOf(n) * ROW };
  };
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

  const pathSet = new Set(showPath && path ? path.steps : []);
  const onPath = (a: string, b: string) => {
    if (!showPath || !path) return false;
    const i = path.steps.indexOf(a);
    return i >= 0 && path.steps[i + 1] === b;
  };
  const near = new Set(active ? [active, ...edges.flatMap(([a, b]) => (a === active ? [b] : b === active ? [a] : []))] : []);
  const shown = active ? byId[active] : undefined;

  return (
    <div className="card graphcard">
      <div className="ghead">
        <h4>Connected map <span className="meta">Sample data, from the tables on this page</span></h4>
        <div className="glegend">
          {(["Critical", "High", "Medium", "Low"] as const).map((r) => (
            <span key={r}><i style={{ background: riskVar(r) }} />{r}</span>
          ))}
        </div>
        {path && (
          <button className={`btn sm ${showPath ? "" : "sec"}`} type="button" aria-pressed={showPath} onClick={() => setShowPath((s) => !s)}>
            Attack path
          </button>
        )}
      </div>

      <div className="gbody">
        <div className="gscroll">
          <svg className="agraph" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Connected map of ${nodes.length} nodes`}>
            <defs>
              <marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0L8 4L0 8z" className="ah" />
              </marker>
              <marker id="arrp" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0L8 4L0 8z" className="ahp" />
              </marker>
            </defs>
            {edges.map(([a, b]) => {
              const p = pos(byId[a]), q = pos(byId[b]);
              const x1 = p.x + NW, y1 = p.y + NH / 2, x2 = q.x, y2 = q.y + NH / 2, mx = (x1 + x2) / 2;
              const hot = onPath(a, b);
              const dim = active ? !(a === active || b === active) : showPath && !!path && !hot;
              return (
                <path
                  key={a + b}
                  d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2 - 2},${y2}`}
                  className={`edge${hot ? " hot" : ""}${dim ? " dim" : ""}`}
                  markerEnd={`url(#${hot ? "arrp" : "arr"})`}
                />
              );
            })}
            {nodes.map((n) => {
              const { x, y } = pos(n);
              const dim = active ? !near.has(n.id) : showPath && !!path && !pathSet.has(n.id);
              return (
                <g
                  key={n.id}
                  className={`gnode${go(n) ? " go" : ""}${dim ? " dim" : ""}${active === n.id ? " sel" : ""}${pathSet.has(n.id) ? " onp" : ""}`}
                  transform={`translate(${x},${y})`}
                  tabIndex={0}
                  role={go(n) ? "link" : "img"}
                  aria-label={`${KIND[n.kind]}: ${n.label}${n.risk ? `, ${n.risk}` : ""}`}
                  onMouseEnter={() => setActive(n.id)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(n.id)}
                  onBlur={() => setActive(null)}
                  onClick={() => go(n) && navigate(go(n)!)}
                  onKeyDown={(e) => e.key === "Enter" && go(n) && navigate(go(n)!)}
                >
                  <rect width={NW} height={NH} rx={8} className="nbox" />
                  <rect width={5} height={NH} rx={2} fill={riskVar(n.risk)} />
                  <text x={16} y={16} className="nk">{KIND[n.kind]}</text>
                  <text x={16} y={31} className="nl">{n.label.length > 22 ? n.label.slice(0, 21) + "…" : n.label}</text>
                  <title>{n.label}</title>
                </g>
              );
            })}
          </svg>
        </div>

        <aside className="gctx" aria-live="polite">
          {shown ? (
            <>
              <small>{KIND[shown.kind]}</small>
              <h5>{shown.label}</h5>
              {shown.risk && <SeverityPill level={shown.risk} />}
              <p>{shown.note}</p>
              {go(shown) && <Link className="nodelink" to={go(shown)!}>Open details</Link>}
              <small>Connected to {near.size - 1}</small>
            </>
          ) : showPath && path ? (
            <>
              <small>Attack path</small>
              <h5>{path.name}</h5>
              <ol>
                {path.steps.map((id) => (
                  <li key={id}>{byId[id].label}</li>
                ))}
              </ol>
            </>
          ) : (
            <p className="hint">Hover or focus a node to see its context and what it connects to.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

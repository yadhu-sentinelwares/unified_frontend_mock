import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { PartsBar } from "./Plots";

/** Severity share as one stacked bar plus a legend list with counts and percentages. */
/** A status and its count, with the colour it is drawn in. */
export type StatusPart = [label: string, count: number, color: string];

/**
 * Where findings stand, as one stacked bar plus a list with counts. The big figure is the share
 * already fixed, so progress can be read at a glance. `linkFor` gives the page for a status.
 */
export function RemediationProgress({ parts, linkFor }: { parts: StatusPart[]; linkFor?: (label: string) => string | undefined }) {
  const total = parts.reduce((n, p) => n + p[1], 0);
  const fixed = parts.find((p) => p[0] === "Fixed")?.[1] ?? 0;
  return (
    <div>
      <div className="stat-line">
        <b className="stat-figure">{total ? Math.round((fixed / total) * 100) : 0}%</b>
        <span>fixed ({fixed} of {total} listed findings)</span>
      </div>
      <PartsBar parts={parts.map(([label, value, color]) => ({ key: label, label, value, color, to: linkFor?.(label) }))} />
      <div className="sevlist">
        {parts.map(([label, count, color]) => {
          const row = (
            <>
              <i style={{ background: color }} />
              {label}
              <b>{count}</b>
              <span>{total ? Math.round((count / total) * 100) : 0}%</span>
            </>
          );
          const to = linkFor?.(label);
          return to ? (
            <Link key={label} to={to} title={`Open ${label.toLowerCase()} findings`}>{row}</Link>
          ) : (
            <div key={label}>{row}</div>
          );
        })}
      </div>
    </div>
  );
}

/** Card with a title and a chart/table switch, so every value is reachable without colour. */
export function ChartFrame({ title, meta, table, children, to, toLabel }: {
  title: string;
  meta?: string;
  /** Page with this chart's detail. Absent: no link is shown. */
  to?: string;
  toLabel?: string;
  table: { head: string[]; rows: (string | number)[][] };
  children: ReactNode;
}) {
  const [view, setView] = useState<"chart" | "table">("chart");
  return (
    <section className="cframe">
      <header>
        <h3>{title}</h3>
        {meta && <span className="meta">{meta}</span>}
        {to && <Link className="cardlink" to={to}>{toLabel ?? "View details"}</Link>}
        <div className="vsw" role="group" aria-label="View">
          {(["chart", "table"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{v}</button>
          ))}
        </div>
      </header>
      <div className="cbody">
        {view === "chart" ? (
          children
        ) : (
          <div className="tscroll">
            <table>
              <thead><tr>{table.head.map((h) => <th key={h}><span className="sortbtn">{h}</span></th>)}</tr></thead>
              <tbody>
                {table.rows.map((r, i) => (
                  <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}


import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import type { SeverityPart } from "../../types/nav";
import { PartsBar } from "./Plots";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Severity share as one stacked bar plus a legend list with counts and percentages. */
/** `linkFor` gives the page for a severity; rows without one are plain text. */
export function SeverityBreakdown({ parts, linkFor }: { parts: SeverityPart[]; linkFor?: (label: string) => string | undefined }) {
  const total = parts.reduce((n, p) => n + p[1], 0);
  return (
    <div>
      <div className="stat-line"><b className="stat-figure">{total}</b><span>open findings</span></div>
      <PartsBar parts={parts.map(([label, value, color]) => ({ key: label, label, value, color, to: linkFor?.(label) }))} />
      <div className="sevlist">
        {parts.map(([label, count, color]) => {
          const row = (
            <>
              <i style={{ background: color }} />
              {label}
              <b>{count}</b>
              <span>{Math.round((count / total) * 100)}%</span>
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

const WEIGHT: Record<string, number> = { Critical: 6, High: 2, Medium: 0.7, Low: 0.15 };

/** Weighted score out of 100 from open findings by severity. Derived from the sample counts. */
export function postureScore(parts: SeverityPart[]): number {
  const penalty = parts.reduce((n, [label, c]) => n + (WEIGHT[label] ?? 0) * c, 0);
  return Math.max(0, Math.min(100, Math.round(100 - penalty)));
}

export function PostureGauge({ parts }: { parts: SeverityPart[] }) {
  const score = postureScore(parts);
  const R = 40;
  const C = 2 * Math.PI * R;
  const grade = score >= 80 ? "Good" : score >= 60 ? "Fair" : "At risk";
  const color = score >= 80 ? "var(--good)" : score >= 60 ? "var(--warn)" : "var(--crit)";
  const drivers = parts
    .map(([label, c, col]) => ({ label, col, pts: Math.round((WEIGHT[label] ?? 0) * c) }))
    .filter((d) => d.pts > 0);
  const top = Math.max(1, ...drivers.map((d) => d.pts));
  return (
    <>
    <div className="posture">
      <svg className="donut" viewBox="0 0 100 100" role="img" aria-label={`Security posture ${score} out of 100, ${grade}`}>
        <circle cx={50} cy={50} r={R} fill="none" className="track" strokeWidth={9} />
        <circle
          cx={50} cy={50} r={R} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round"
          strokeDasharray={`${(C * score) / 100} ${C}`} transform="rotate(-90 50 50)"
        />
        <text x={50} y={54} textAnchor="middle" fontSize={22} fontWeight={700}>{score}</text>
      </svg>
      <div>
        <b style={{ color }}>{grade}</b>
        <p>Security posture, out of 100. Critical and high findings weigh most.</p>
      </div>
    </div>
    <div className="drivers" aria-label="What lowers the score">
      <small>What lowers the score</small>
      {drivers.map((d) => (
        <div key={d.label}>
          <span>{d.label}</span>
          <div className="bar"><i style={{ width: `${(d.pts / top) * 100}%`, background: d.col }} /></div>
          <b>&minus;{d.pts}</b>
        </div>
      ))}
    </div>
    </>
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

export const WEEKDAYS = DAYS;

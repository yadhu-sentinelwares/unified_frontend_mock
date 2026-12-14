/**
 * Small SVG charts, ported from the Sentiness console (ui/src/components/charts.tsx): thin marks
 * (columns up to 24px, 4px rounded data end, square at the baseline), a 2px gap between stacked
 * segments, 2px lines, hairline gridlines, text in muted ink (never the series colour), and a hover
 * tooltip on every mark. No chart library. Wrap each in ChartFrame so it also has a table view.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";

export interface Series {
  key: string;
  label: string;
  color: string;
}

/** Severity series in stacking order: the most severe sits on the baseline. */
export const SEVERITY_SERIES: Series[] = [
  { key: "Critical", label: "Critical", color: "var(--crit)" },
  { key: "High", label: "High", color: "var(--high)" },
  { key: "Medium", label: "Medium", color: "var(--med)" },
  { key: "Low", label: "Low", color: "var(--low)" },
];

/** Width of an element, kept current: charts draw in real pixels. */
function useWidth<T extends HTMLElement>(): [React.RefObject<T>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** Clean axis ticks: 0 and 3 to 4 round steps up to at least `max`. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const top = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += step) out.push(Number(v.toFixed(6)));
  return out;
}

const fmtTick = (v: number) => (v >= 10_000 ? `${Math.round(v / 1000)}K` : Math.round(v).toLocaleString());

/** Column path: square at the baseline, `r` rounded corners on top. */
function colPath(x: number, y: number, w: number, h: number, r: number): string {
  if (h <= 0) return "";
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`;
}

/** Horizontal bar path: square at the left baseline, rounded at the right end. */
function barPath(x: number, y: number, w: number, h: number, r: number): string {
  if (w <= 0) return "";
  const rr = Math.min(r, h / 2, w);
  return `M${x},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h - rr} Q${x + w},${y + h} ${x + w - rr},${y + h} H${x} Z`;
}

export function Legend({ series }: { series: Series[] }) {
  return (
    <ul className="plegend">
      {series.map((s) => (
        <li key={s.key}>
          <i style={{ background: s.color }} aria-hidden="true" />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

function Tooltip({ x, y, width, children }: { x: number; y: number; width: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [tw, setTw] = useState(160);
  useEffect(() => {
    if (ref.current) setTw(ref.current.offsetWidth);
  });
  return (
    <div ref={ref} role="status" className="ptip" style={{ left: Math.max(0, Math.min(x + 12, width - tw)), top: Math.max(0, y) }}>
      {children}
    </div>
  );
}

function TipRow({ color, label, value }: { color?: string; label: string; value: ReactNode }) {
  return (
    <div className="tiprow">
      {color && <i style={{ background: color }} aria-hidden="true" />}
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

// ------------------------------------------------------------ stacked columns

export interface StackRow {
  key: string;
  label: string;
  short: string;
  values: Record<string, number>;
}

/** Columns over time, each split by series (stacked bottom-up in series order). */
export function StackedColumns({ rows, series, height = 190 }: { rows: StackRow[]; series: Series[]; height?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const padL = 34, padB = 20, padT = 6;
  const plotW = Math.max(0, width - padL);
  const plotH = height - padB - padT;
  const totals = rows.map((r) => series.reduce((a, s) => a + (r.values[s.key] ?? 0), 0));
  const ticks = niceTicks(Math.max(...totals, 0));
  const top = ticks[ticks.length - 1] || 1;
  const band = rows.length ? plotW / rows.length : 0;
  const colW = Math.max(2, Math.min(24, band * 0.62));
  const y = (v: number) => padT + plotH - (v / top) * plotH;
  const labelEvery = Math.max(1, Math.ceil(rows.length / Math.max(1, Math.floor(plotW / 56))));
  const h = hover != null ? rows[hover] : null;

  return (
    <div ref={ref} className="pchart" onMouseLeave={() => setHover(null)}>
      {width === 0 && <div className="skel" style={{ height }} aria-hidden="true" />}
      {width === 0 && <div className="skel" style={{ height }} aria-hidden="true" />}
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label="Stacked column chart">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} x2={width} y1={y(t)} y2={y(t)} className="pgrid" />
              <text x={padL - 6} y={y(t) + 3.5} textAnchor="end" className="ptick">{fmtTick(t)}</text>
            </g>
          ))}
          {rows.map((r, i) => {
            const x = padL + i * band + (band - colW) / 2;
            let acc = 0;
            const segs = series.filter((s) => (r.values[s.key] ?? 0) > 0);
            return (
              <g key={r.key} opacity={hover == null || hover === i ? 1 : 0.45}>
                {segs.map((s, si) => {
                  const v = r.values[s.key];
                  const y0 = y(acc), y1 = y(acc + v);
                  acc += v;
                  const hgt = Math.max(0, y0 - y1 - (si > 0 ? 2 : 0));
                  return si === segs.length - 1 ? (
                    <path key={s.key} d={colPath(x, y1, colW, hgt, 4)} fill={s.color} />
                  ) : (
                    <rect key={s.key} x={x} y={y1} width={colW} height={hgt} fill={s.color} />
                  );
                })}
                <rect x={padL + i * band} y={padT} width={band} height={plotH} fill="transparent" onMouseEnter={() => setHover(i)} />
                {i % labelEvery === 0 && (
                  <text x={x + colW / 2} y={height - 5} textAnchor="middle" className="ptick">{r.short}</text>
                )}
              </g>
            );
          })}
        </svg>
      )}
      {h && hover != null && (
        <Tooltip x={padL + hover * band + band / 2} y={8} width={width}>
          <div className="tiphead">{h.label}</div>
          {series.map((s) => (
            <TipRow key={s.key} color={s.color} label={s.label} value={h.values[s.key] ?? 0} />
          ))}
          <div className="tiptotal"><TipRow label="Total" value={totals[hover]} /></div>
        </Tooltip>
      )}
    </div>
  );
}

// ---------------------------------------------------------- horizontal stacks

export interface BarRow {
  key: string;
  label: string;
  values: Record<string, number>;
  /** Page with this row's detail. Absent: the row is not clickable. */
  to?: string;
}

/** One horizontal bar per row, split by series; the total sits at the bar's end. */
export function StackedBars({ rows, series }: { rows: BarRow[]; series: Series[] }) {
  const navigate = useNavigate();
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const labelW = Math.min(180, Math.max(90, width * 0.34));
  const valW = 34, rowH = 28, barH = 14;
  const plotW = Math.max(0, width - labelW - valW);
  const totals = rows.map((r) => series.reduce((a, s) => a + (r.values[s.key] ?? 0), 0));
  const max = Math.max(1, ...totals);
  const height = rows.length * rowH;
  const h = hover != null ? rows[hover] : null;
  const maxChars = Math.max(8, Math.floor((labelW - 12) / 6.6));
  const fit = (s: string) => (s.length > maxChars ? `...${s.slice(s.length - maxChars + 3)}` : s);

  return (
    <div ref={ref} className="pchart" onMouseLeave={() => setHover(null)}>
      {width === 0 && <div className="skel" style={{ height }} aria-hidden="true" />}
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label="Stacked bar chart">
          {rows.map((r, i) => {
            const y = i * rowH + (rowH - barH) / 2;
            let x = labelW;
            const segs = series.filter((s) => (r.values[s.key] ?? 0) > 0);
            return (
              <g key={r.key} opacity={hover == null || hover === i ? 1 : 0.5}>
                <text x={labelW - 8} y={y + barH - 3} textAnchor="end" className="plabel">
                  <title>{r.label}</title>
                  {fit(r.label)}
                </text>
                {segs.map((s, si) => {
                  const w = (r.values[s.key] / max) * plotW - (si > 0 ? 2 : 0);
                  const sx = x + (si > 0 ? 2 : 0);
                  x += (r.values[s.key] / max) * plotW;
                  return si === segs.length - 1 ? (
                    <path key={s.key} d={barPath(sx, y, Math.max(1, w), barH, 4)} fill={s.color} />
                  ) : (
                    <rect key={s.key} x={sx} y={y} width={Math.max(1, w)} height={barH} fill={s.color} />
                  );
                })}
                <text x={x + 6} y={y + barH - 3} className="pval">{totals[i]}</text>
                <rect
                  x={0} y={i * rowH} width={width} height={rowH} fill="transparent"
                  className={r.to ? "plink" : undefined}
                  role={r.to ? "link" : undefined} tabIndex={r.to ? 0 : undefined} aria-label={r.to ? `Open details for ${r.label}` : undefined}
                  onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)}
                  onClick={r.to ? () => navigate(r.to!) : undefined}
                  onKeyDown={r.to ? (e) => e.key === "Enter" && navigate(r.to!) : undefined}
                />
              </g>
            );
          })}
        </svg>
      )}
      {h && hover != null && (
        <Tooltip x={labelW + (totals[hover] / max) * plotW} y={hover * rowH + rowH} width={width}>
          <div className="tiphead">{h.label}</div>
          {series.filter((s) => h.values[s.key]).map((s) => (
            <TipRow key={s.key} color={s.color} label={s.label} value={h.values[s.key]} />
          ))}
          {h.to && <div className="tipsub">Click to open the findings</div>}
        </Tooltip>
      )}
    </div>
  );
}

// ------------------------------------------------------------- line over time

export interface LinePoint {
  key: string;
  label: string;
  short: string;
  value: number;
  sub?: string;
}

/** One series over time: 2px line, 10% area wash, crosshair tooltip, end marker. */
export function LineArea({ points, name, height = 190, to }: { points: LinePoint[]; name: string; height?: number; to?: string }) {
  const navigate = useNavigate();
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const color = "var(--accent)";
  const padL = 40, padR = 12, padB = 20, padT = 10;
  const plotW = Math.max(0, width - padL - padR);
  const plotH = height - padB - padT;
  const ticks = niceTicks(Math.max(0, ...points.map((p) => p.value)));
  const top = ticks[ticks.length - 1] || 1;
  const n = points.length;
  const x = (i: number) => padL + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW);
  const y = (v: number) => padT + plotH - (v / top) * plotH;
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.value)}`).join(" ");
  const area = n ? `${line} L${x(n - 1)},${y(0)} L${x(0)},${y(0)} Z` : "";
  const labelEvery = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(plotW / 56))));
  const h = hover != null ? points[hover] : null;

  function onMove(e: React.MouseEvent<SVGRectElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - rect.left) / Math.max(1, rect.width);
    setHover(Math.max(0, Math.min(n - 1, Math.round(rel * (n - 1)))));
  }

  return (
    <div ref={ref} className="pchart" onMouseLeave={() => setHover(null)}>
      {width === 0 && <div className="skel" style={{ height }} aria-hidden="true" />}
      {width > 0 && n > 0 && (
        <svg width={width} height={height} role="img" aria-label={`${name} over time`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} x2={width - padR} y1={y(t)} y2={y(t)} className="pgrid" />
              <text x={padL - 6} y={y(t) + 3.5} textAnchor="end" className="ptick">{fmtTick(t)}</text>
            </g>
          ))}
          <path d={area} fill={color} opacity={0.1} />
          <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {points.map((p, i) => i % labelEvery === 0 && (
            <text key={p.key} x={x(i)} y={height - 5} textAnchor="middle" className="ptick">{p.short}</text>
          ))}
          <circle cx={x(n - 1)} cy={y(points[n - 1].value)} r={4} fill={color} className="pring" />
          {h && hover != null && (
            <>
              <line x1={x(hover)} x2={x(hover)} y1={padT} y2={padT + plotH} className="pcross" />
              <circle cx={x(hover)} cy={y(h.value)} r={4.5} fill={color} className="pring" />
            </>
          )}
          <rect
            x={padL} y={padT} width={plotW} height={plotH} fill="transparent" onMouseMove={onMove}
            className={to ? "plink" : undefined} onClick={to ? () => navigate(to) : undefined}
          />
        </svg>
      )}
      {h && hover != null && (
        <Tooltip x={x(hover)} y={8} width={width}>
          <div className="tiphead">{h.label}</div>
          <TipRow color={color} label={name} value={h.value.toLocaleString()} />
          {h.sub && <div className="tipsub">{h.sub}</div>}
          {to && <div className="tipsub">Click to open the list</div>}
        </Tooltip>
      )}
    </div>
  );
}

// ------------------------------------------------------------- part-to-whole

/** One horizontal bar split into parts with 2px gaps. A part with `to` is a link. */
export function PartsBar({ parts }: { parts: (Series & { value: number; to?: string })[] }) {
  const sum = parts.reduce((a, p) => a + p.value, 0);
  const shown = parts.filter((p) => p.value > 0);
  return (
    <div className="partsbar" role="img" aria-label={shown.map((p) => `${p.label} ${p.value}`).join(", ")}>
      {shown.map((p) => {
        const style = { width: `${(p.value / Math.max(1, sum)) * 100}%`, background: p.color };
        return p.to ? (
          <Link key={p.key} to={p.to} title={`${p.label}: ${p.value}. Click to open`} style={style} aria-label={`Open ${p.label} findings`} />
        ) : (
          <div key={p.key} title={`${p.label}: ${p.value}`} style={style} />
        );
      })}
    </div>
  );
}

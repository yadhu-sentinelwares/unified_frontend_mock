import type { SeverityPart } from "../../types/nav";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function BarChart({ values }: { values: number[] }) {
  return (
    <>
      <div className="chart">
        {values.map((v, i) => (
          <i key={i} style={{ height: `${v}%` }} data-v={v} title={`${DAYS[i]}: ${v}`} />
        ))}
      </div>
      <div className="chart-days">
        {values.map((_, i) => (
          <span key={i}>{DAYS[i]}</span>
        ))}
      </div>
    </>
  );
}

export function Donut({ parts }: { parts: SeverityPart[] }) {
  const total = parts.reduce((n, p) => n + p[1], 0);
  const R = 40;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="donutwrap">
      <svg className="donut" viewBox="0 0 100 100" role="img" aria-label={`${total} open findings by severity`}>
        {parts.map(([label, count, color]) => {
          const len = (C * count) / total;
          const circle = (
            <circle
              key={label}
              cx={50}
              cy={50}
              r={R}
              fill="none"
              stroke={color}
              strokeWidth={14}
              strokeDasharray={`${len - 2} ${C - len + 2}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 50 50)"
            />
          );
          offset += len;
          return circle;
        })}
        <text x={50} y={49} textAnchor="middle" fontSize={17} fontWeight={700}>
          {total}
        </text>
        <text x={50} y={62} textAnchor="middle" fontSize={7} className="donut-sub">
          open
        </text>
      </svg>
      <div className="dleg">
        {parts.map(([label, count, color]) => (
          <div key={label}>
            <i style={{ background: color }} />
            {label}
            <b>{count}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

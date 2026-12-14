import { sparkPoints } from "../../lib/spark";

export function Sparkline({ label, color }: { label: string; color: string }) {
  const pts = sparkPoints(label);
  const d = pts.map((y, i) => `${i === 0 ? "M" : "L"}${(i * 11.4).toFixed(1)},${28 - y}`).join(" ");
  return (
    <svg className="spark" viewBox="0 0 80 30" fill="none" aria-hidden="true">
      <path d={`${d} L80,30 L0,30Z`} fill={color} opacity={0.1} />
      <path d={d} stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

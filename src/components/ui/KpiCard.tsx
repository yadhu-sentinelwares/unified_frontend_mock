import type { IconName, KpiTuple } from "../../types/nav";
import { Icon } from "./Icon";
import { Sparkline } from "./Sparkline";

const ICONS: IconName[] = ["alert", "activity", "check", "coin"];

function noteTone(note: string): "red" | "grn" | "" {
  if (/critical|expiring/i.test(note)) return "red";
  if (/^\+|fixed|ready/i.test(note)) return "grn";
  return "";
}

export function KpiRow({ items }: { items: KpiTuple[] }) {
  return (
    <div className="kpis">
      {items.map(([label, value, note], i) => (
        <div key={label} className="kpi">
          <div className="kt">
            <span>{label}</span>
            <Icon name={ICONS[i % 4]} size={16} />
          </div>
          <b>{value}</b>
          <div className="kb">
            <i className={`dl ${noteTone(note)}`}>{note}</i>
            <Sparkline label={label} color={noteTone(note) === "red" ? "var(--crit)" : "var(--accent)"} />
          </div>
        </div>
      ))}
    </div>
  );
}

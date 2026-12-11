import type { IconName, KpiTuple } from "../../types/nav";
import { Icon } from "./Icon";
import { Sparkline } from "./Sparkline";

const ICONS: IconName[] = ["alert", "activity", "check", "coin"];
const COLORS = ["#ef5350", "#3b6cf6", "#12b3a8", "#8e5cf6"];

function noteTone(note: string): "red" | "grn" | "" {
  if (/critical|expiring/i.test(note)) return "red";
  if (/^\+|fixed|ready/i.test(note)) return "grn";
  return "";
}

export function KpiRow({ items }: { items: KpiTuple[] }) {
  return (
    <div className="row">
      {items.map(([label, value, note], i) => (
        <div key={label} className={`kpi k${i % 4}`}>
          <div className="kt">
            <span>{label}</span>
            <div className="ki">
              <Icon name={ICONS[i % 4]} />
            </div>
          </div>
          <b>{value}</b>
          <i className={`dl ${noteTone(note)}`}>{note}</i>
          <Sparkline label={label} color={COLORS[i % 4]} />
        </div>
      ))}
    </div>
  );
}

import { Link } from "react-router-dom";
import { kpiDestination } from "../../lib/nav";
import type { IconName, KpiTuple, Product } from "../../types/nav";
import { Icon } from "./Icon";
import { Sparkline } from "./Sparkline";

const ICONS: IconName[] = ["alert", "activity", "check", "coin"];

function noteTone(note: string): "red" | "grn" | "" {
  if (/critical|expiring/i.test(note)) return "red";
  if (/^\+|fixed|ready/i.test(note)) return "grn";
  return "";
}

/** KPI tiles. A tile is a link when the page that holds its detail exists, and a plain tile otherwise. */
export function KpiRow({ items, product, plain }: { items: KpiTuple[]; product?: Product; plain?: boolean }) {
  return (
    <div className="kpis">
      {items.map(([label, value, note], i) => {
        const to = product && kpiDestination(product, label);
        const body = (
          <>
            <div className="kt">
              <span>{label}</span>
              <Icon name={ICONS[i % 4]} size={16} />
            </div>
            <b>{value}</b>
            <div className="kb">
              <i className={`dl ${noteTone(note)}`}>{note}</i>
              {!plain && <Sparkline label={label} color={noteTone(note) === "red" ? "var(--crit)" : "var(--accent)"} />}
            </div>
          </>
        );
        return to ? (
          <Link key={label} to={to} className="kpi link" title={`Open ${label.toLowerCase()}`}>
            {body}
          </Link>
        ) : (
          <div key={label} className="kpi">{body}</div>
        );
      })}
    </div>
  );
}

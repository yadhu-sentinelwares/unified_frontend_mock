import type { Priority } from "../../types/nav";

const SEVERITIES = ["Critical", "High", "Medium", "Low", "Info"];

export function PriorityBadge({ p }: { p: Priority }) {
  return <span className={`pb p${p}`}>P{p}</span>;
}

export function SeverityPill({ level }: { level: string }) {
  return <span className={`sev sev-${level}`}>{level}</span>;
}

type Tone = "good" | "warn" | "bad" | "live";

const GOOD = ["Fixed", "Done", "Verified", "Yes", "Active", "Ready", "Up", "OK", "Connected", "Always on", "On", "Private", "Completed"];
const WARN = ["In progress", "Queued", "Pending", "Paused", "Potential", "Partial", "Opened", "Waiting", "Requested", "To do", "Resume", "Needs attention", "Stopped"];
const BAD = ["Open", "Failed, retry", "Public", "Not filed", "Not connected", "No", "Vulnerable", "Closed", "Risk up", "New this week", "Failed"];

function toneOf(value: string): Tone | undefined {
  if (value === "Running") return "live";
  if (GOOD.some((g) => value === g || value.startsWith(g + " "))) return "good";
  if (WARN.includes(value)) return "warn";
  if (BAD.includes(value)) return "bad";
  return undefined;
}

/** Renders a table cell: severity and status words become pills, anything else stays text. */
export function Cell({ value }: { value: string }) {
  if (SEVERITIES.includes(value)) return <SeverityPill level={value} />;
  const tone = toneOf(value);
  return tone ? <span className={`st ${tone}`}>{value}</span> : <>{value}</>;
}

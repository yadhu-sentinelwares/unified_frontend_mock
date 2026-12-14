/** Icon names available in components/ui/Icon.tsx. */
export type IconName =
  | "home" | "findings" | "scans" | "reports" | "assets" | "integrations"
  | "settings" | "exposure" | "setup" | "profile" | "bolt" | "alert"
  | "activity" | "check" | "coin" | "bell" | "moon" | "sun" | "search"
  | "chat" | "map" | "arrow-left" | "chevron" | "menu" | "close" | "sort" | "panel";

/** 1 = every visit, 2 = weekly, 3 = setup or occasional. */
export type Priority = 1 | 2 | 3;

export type ProductId = "sentiness" | "surfacia";

/** A label, a value and a short change note, shown as one KPI card. */
export type KpiTuple = [label: string, value: string, note: string];

export interface TableData {
  cols: string[];
  rows: string[][];
}

export type GraphKind = "domain" | "host" | "service" | "finding" | "data";

export interface GraphNode {
  id: string;
  label: string;
  kind: GraphKind;
  /** Column, left to right: 0 is where the surface starts. */
  layer: number;
  risk?: "Critical" | "High" | "Medium" | "Low";
  /** Context shown when the node is hovered or selected. */
  note: string;
}

/** Connected map of the same assets and findings the tables list. `path` is the attack path to highlight, in order. */
export interface GraphData {
  nodes: GraphNode[];
  edges: [from: string, to: string][];
  path?: { name: string; steps: string[] };
}

/** One sidebar entry. `ep` are existing CLIENT-scoped endpoints, shown as labels only. */
export interface NavItem {
  id: string;
  label: string;
  p: Priority;
  desc: string;
  ep: string[];
  kpi?: KpiTuple[];
  chart?: number[];
  chartTitle?: string;
  progress?: [label: string, percent: number][];
  table?: TableData;
  filters?: string[];
  form?: [label: string, value: string][];
  graph?: GraphData;
  /** For a detail page: the table row (by its Finding column) its content describes. */
  about?: string;
}

/** One section in the section bar. Its id doubles as its icon name. */
export interface NavSection {
  id: IconName;
  label: string;
  why: string;
  items: NavItem[];
}

export type SeverityPart = [label: string, count: number, color: string];

export interface Product {
  id: ProductId;
  name: string;
  tag: string;
  icon: IconName;
  severity: SeverityPart[];
  sections: NavSection[];
}

import type { NavItem } from "../types/nav";

/** What a loaded page contributes: the same fields the sample data holds, filled from the backend. */
export interface LiveFormSpec {
  fields: { label: string; value: string; readOnly?: boolean; optional?: boolean }[];
  submit: (values: Record<string, string>) => Promise<string>;
  button?: string;
}
export type Live = Partial<Pick<NavItem, "kpi" | "table" | "chart" | "chartTitle" | "progress" | "filters">> & {
  form?: LiveFormSpec;
  /** One line shown above the page content, e.g. why a list is shorter than it could be. */
  note?: string;
};
export type Loader = (signal?: AbortSignal) => Promise<Live>;

const TTL = 20_000;
const cache = new Map<string, { at: number; value: Promise<unknown> }>();

/** Share one request between pages that need the same data for a few seconds. Failures are never kept. */
export function memo<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.value as Promise<T>;
  const value = fn();
  cache.set(key, { at: Date.now(), value });
  value.catch(() => cache.delete(key));
  return value;
}

/** Call after a write so the next page load asks the backend again. */
export const forget = () => cache.clear();

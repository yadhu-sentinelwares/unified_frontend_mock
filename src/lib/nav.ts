import { productById, products } from "../data";
import type { NavItem, NavSection, Product, ProductId } from "../types/nav";

export function getProduct(id: string | undefined): Product | undefined {
  return id && id in productById ? productById[id as ProductId] : undefined;
}

export function getSection(product: Product, sectionId: string | undefined): NavSection | undefined {
  return product.sections.find((s) => s.id === sectionId);
}

export function getItem(section: NavSection, itemId: string | undefined): NavItem | undefined {
  return section.items.find((i) => i.id === itemId);
}

/** Path of a page: /sentiness/findings/all */
export const pagePath = (p: string, s?: string, i?: string) =>
  ["", p, s, i].filter((x) => x !== undefined).join("/");

/** Where /:product and /:product/:section lead: the first item of the (first) section. */
export function firstPagePath(productId: string | undefined, sectionId?: string): string {
  const product = getProduct(productId);
  if (!product) return pagePath(defaultProductId());
  const section = getSection(product, sectionId) ?? product.sections[0];
  return pagePath(product.id, section.id, section.items[0].id);
}

const defaultProductId = () => products[0].id;

export const mapPath = (p: string) => `/map/${p}`;

export const defaultProduct = products[0];

export function countItems(product: Product): number {
  return product.sections.reduce((n, s) => n + s.items.length, 0);
}

export function countEndpoints(product: Product): number {
  return product.sections.reduce((n, s) => n + s.items.reduce((m, i) => m + i.ep.length, 0), 0);
}

export function countP1(product: Product): number {
  return product.sections.reduce((n, s) => n + s.items.filter((i) => i.p === 1).length, 0);
}

/**
 * Where a chart mark or card should lead, or undefined when there is nothing to show there.
 * The page must exist, and when `needle` or filter values are given, at least one row of that
 * page's table must match, so a click never lands on an empty list.
 */
export function destination(
  product: Product,
  section: string,
  item: string,
  opts: { filters?: Record<string, string>; needle?: string } = {},
): string | undefined {
  const page = getSection(product, section) && getItem(getSection(product, section)!, item);
  if (!page) return undefined;
  const { filters = {}, needle } = opts;
  if (needle || Object.keys(filters).length) {
    const t = page.table;
    if (!t) return undefined;
    const has = t.rows.some(
      (r) =>
        (!needle || r.some((c) => c.toLowerCase().includes(needle.toLowerCase()))) &&
        Object.entries(filters).every(([col, v]) => r[t.cols.indexOf(col)] === v),
    );
    if (!has) return undefined;
  }
  const q = new URLSearchParams(filters);
  if (needle) q.set("q", needle);
  const qs = q.toString();
  return pagePath(product.id, section, item) + (qs ? `?${qs}` : "");
}

/** The detail page for a KPI card, chosen by what its label measures. */
export function kpiDestination(product: Product, label: string): string | undefined {
  const d = (s: string, i: string, filters?: Record<string, string>) => destination(product, s, i, { filters });
  if (/limit/i.test(label)) return undefined;
  if (/credit|spent|held/i.test(label)) return d("settings", "billing") ?? d("setup", "plan");
  if (/fixed/i.test(label)) return d("findings", "all", { Status: "Fixed" });
  if (/critical/i.test(label) && /finding|open/i.test(label)) return d("findings", "all", { Severity: "Critical" });
  if (/finding/i.test(label)) return d("findings", "all");
  if (/scan/i.test(label)) return d("scans", "all");
  if (/cert/i.test(label)) return d("home", "certs");
  if (/risk score/i.test(label)) return d("home", "risk");
  if (/^assets$/i.test(label)) return d("assets", "hosts");
  return undefined;
}

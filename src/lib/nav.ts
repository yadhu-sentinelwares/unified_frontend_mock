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

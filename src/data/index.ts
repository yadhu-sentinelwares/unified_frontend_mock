import type { Product, ProductId } from "../types/nav";
import { sentiness } from "./sentiness";
import { surfacia } from "./surfacia";

/**
 * Sidebar order of each product's sections. The data files keep their own order; this
 * is the one place that says what the client sees first. Section ids (and so routes)
 * never change.
 *  - Sentiness: posture, then findings, then the assets they sit on, then the scans
 *    that produce them, then reporting, then integrations, then administration.
 *  - Surfacia: how attack surface management flows: what to watch (targets), discover
 *    it (scans), manage it (assets), act on risk (findings), watch it change (exposure),
 *    then reports, integrations and the profile.
 */
const ORDER: Record<ProductId, string[]> = {
  sentiness: ["home", "findings", "assets", "scans", "reports", "integrations", "settings"],
  surfacia: ["home", "setup", "scans", "assets", "findings", "exposure", "reports", "integrations", "profile"],
};

function ordered(product: Product): Product {
  const rank = (id: string) => ORDER[product.id].indexOf(id);
  return { ...product, sections: [...product.sections].sort((a, b) => rank(a.id) - rank(b.id)) };
}

/** Products in top-bar order. */
export const products: Product[] = [ordered(sentiness), ordered(surfacia)];

export const productById: Record<ProductId, Product> = {
  sentiness: products[0],
  surfacia: products[1],
};

/** Sections that hold account or administrative settings; the sidebar puts them at the bottom. */
export const adminSectionIds = ["settings", "profile"];

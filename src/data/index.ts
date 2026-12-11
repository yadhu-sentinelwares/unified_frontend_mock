import type { Product, ProductId } from "../types/nav";
import { sentiness } from "./sentiness";
import { surfacia } from "./surfacia";

/** Products in top-bar order. */
export const products: Product[] = [sentiness, surfacia];

export const productById: Record<ProductId, Product> = { sentiness, surfacia };

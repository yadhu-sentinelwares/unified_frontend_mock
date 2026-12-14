import { useEffect, useState } from "react";
import type { NavItem, Product } from "../types/nav";
import type { Live } from "./live";
import { loaders } from "./surfacia";

export type LiveState =
  | { status: "loading" }
  | { status: "error"; error: unknown }
  | { status: "ready"; product: Product; item: NavItem; live: Live };

/**
 * The sample product with every page's content swapped for what the backend returned.
 * Pages that were not loaded keep their title but lose their sample rows, so nothing invented can leak
 * into a chart or link. The page being viewed must load; the ones the dashboard also reads may fail quietly.
 */
function overlay(product: Product, results: Map<string, Live>): Product {
  return {
    ...product,
    sections: product.sections.map((s) => ({
      ...s,
      items: s.items.map((i) => {
        const live = results.get(`${s.id}/${i.id}`);
        const blank: NavItem = { ...i, kpi: undefined, chart: undefined, progress: undefined, graph: undefined, form: undefined, about: undefined, table: i.table && { cols: i.table.cols, rows: [] } };
        return live ? { ...blank, ...live, form: undefined, table: live.table ?? blank.table } : blank;
      }),
    })),
  };
}

/** Load a page's data. `also` are pages whose data the same screen reads (the dashboard reads findings). */
export function useLiveItem(product: Product, sectionId: string, itemId: string, also: string[] = []): LiveState {
  const key = `${sectionId}/${itemId}`;
  const [state, setState] = useState<LiveState>({ status: "loading" });
  const extra = also.join("|");

  useEffect(() => {
    let live = true;
    setState({ status: "loading" });
    const keys = [key, ...extra.split("|").filter(Boolean)];
    const run = async () => {
      const main = loaders[key];
      if (!main) return { results: new Map<string, Live>(), live: {} as Live };
      const settled = await Promise.allSettled(keys.map((k) => (loaders[k] ? loaders[k]() : Promise.reject(new Error("none")))));
      if (settled[0].status === "rejected") throw settled[0].reason;
      const results = new Map<string, Live>();
      settled.forEach((r, i) => r.status === "fulfilled" && results.set(keys[i], r.value));
      return { results, live: results.get(key)! };
    };
    run().then(
      ({ results, live: me }) => {
        if (!live) return;
        const p = overlay(product, results);
        const item = p.sections.find((s) => s.id === sectionId)!.items.find((i) => i.id === itemId)!;
        setState({ status: "ready", product: p, item, live: me });
      },
      (error) => live && setState({ status: "error", error }),
    );
    return () => {
      live = false;
    };
  }, [product, sectionId, itemId, key, extra]);

  return state;
}

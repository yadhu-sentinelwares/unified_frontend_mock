import { describe, expect, it } from "vitest";
import { isClientApi } from "../config/clientApi";
import { destination, kpiDestination } from "../lib/nav";
import { products } from "./index";
import { surfacia } from "./surfacia";

const items = products.flatMap((p) => p.sections.flatMap((s) => s.items.map((i) => ({ p, s, i }))));

describe("client console navigation", () => {
  it("lists only client-scoped endpoints (no staff, admin or platform routes)", () => {
    const bad = items.flatMap(({ p, i }) => i.ep.filter((e) => !isClientApi(e)).map((e) => `${p.id}/${i.id}: ${e}`));
    expect(bad).toEqual([]);
  });

  it("flags staff endpoints when they do appear", () => {
    for (const e of ["GET /v1/staff/orgs", "POST /api/e2e/scan", "PUT /api/orgs/{org}/limits", "GET /admin/config", "POST /mcp"]) {
      expect(isClientApi(e), e).toBe(false);
    }
  });

  it("keeps sidebar items in priority order (P1 before P2 before P3)", () => {
    for (const p of products) {
      for (const s of p.sections) {
        const ps = s.items.map((i) => i.p);
        expect(ps, `${p.id}/${s.id}`).toEqual([...ps].sort());
      }
    }
  });

  it("has unique section and item ids, and every item lists at least one endpoint", () => {
    for (const p of products) {
      const secIds = p.sections.map((s) => s.id);
      expect(new Set(secIds).size).toBe(secIds.length);
      for (const s of p.sections) {
        const ids = s.items.map((i) => i.id);
        expect(new Set(ids).size, `${p.id}/${s.id}`).toBe(ids.length);
        for (const i of s.items) expect(i.ep.length, `${p.id}/${s.id}/${i.id}`).toBeGreaterThan(0);
      }
    }
  });

  it("makes network calls only from the one API client file", () => {
    const files = import.meta.glob(["/src/**/*.ts", "/src/**/*.tsx", "!/src/**/*.test.ts"], {
      query: "?raw",
      import: "default",
      eager: true,
    }) as Record<string, string>;
    const offenders = Object.entries(files)
      .filter(([, code]) => /\bfetch\(|XMLHttpRequest|new WebSocket\(|EventSource|sendBeacon/.test(code))
      .map(([file]) => file)
      .filter((file) => file !== "/src/api/client.ts");
    expect(Object.keys(files).length).toBeGreaterThan(20);
    expect(offenders).toEqual([]);
  });

  it("links chart marks and cards only when the target page has matching rows", () => {
    const [sentiness, surfacia] = products;
    // Pages and rows that exist
    expect(destination(sentiness, "findings", "all", { filters: { Severity: "Critical" } })).toBe("/sentiness/findings/all?Severity=Critical");
    expect(destination(surfacia, "findings", "all", { needle: "dev.example.com" })).toBe("/surfacia/findings/all?q=dev.example.com");
    expect(kpiDestination(sentiness, "Scans this month")).toBe("/sentiness/scans/all");
    // Nothing to open: unknown page, no matching row, or a KPI with no detail page
    expect(destination(sentiness, "nope", "all")).toBeUndefined();
    expect(destination(surfacia, "assets", "hosts", { needle: "shop.example.com" })).toBeUndefined();
    expect(kpiDestination(sentiness, "Per-scan limit")).toBeUndefined();
  });

  it("ties each finding detail page to a row that exists in that product's findings table", () => {
    for (const p of products) {
      const findings = p.sections.find((s) => s.id === "findings");
      const table = findings?.items.find((i) => i.id === "all")?.table;
      for (const detail of findings?.items.filter((i) => i.about) ?? []) {
        const col = table!.cols.indexOf("Finding");
        expect(table!.rows.some((r) => r[col] === detail.about), `${p.id}: ${detail.about}`).toBe(true);
      }
    }
  });

  it("keeps Sentiness off the API layer", () => {
    const files = import.meta.glob(["/src/data/sentiness.ts", "/src/data/index.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    for (const [file, code] of Object.entries(files)) expect(code, file).not.toMatch(/from\s+["'][^"']*\/api\//);
  });

  it("has a backend loader only for pages that exist in Surfacia", async () => {
    const { loaders } = await import("../api/surfacia");
    const keys = new Set(surfacia.sections.flatMap((s) => s.items.map((i) => `${s.id}/${i.id}`)));
    for (const k of Object.keys(loaders)) expect(keys.has(k), k).toBe(true);
  });
});

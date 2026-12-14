import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Responses copied from what the backend code returns (asm-tool/backend/api/v2).
const routes: Record<string, unknown> = {
  "/api/v2/targets": { items: [{ id: "t1", domain: "acme.com", kind: "domain", verification_status: "verified", counts: { subdomains: 12, live_hosts: 5, last_scan: { created_at: "2026-12-10T02:00:00" } } }], page: { limit: 200, next_cursor: null } },
  "/api/v2/dashboard/summary": { subdomains: 12, live_hosts: 5, certificates: { expiring_30d: 2 } },
  "/api/v2/findings/summary": { total: 7, by_severity: { Critical: 1, High: 2 } },
  "/api/v2/risk/overview": { average_score: 50.4, tier_distribution: {}, riskiest_assets: [] },
  "/api/v2/risk/trend": { series: [{ points: [{ score: 60 }, { score: 55 }, { score: 50 }] }] },
  "/api/v2/findings": {
    items: [
      { severity: "High", title: "CORS misconfiguration", asset: "api.acme.com", target_domain: "acme.com", status: "Resolved", verification: "potential" },
      { severity: "Low", title: "Missing HSTS", asset: null, target_domain: "acme.com", status: "In review", verification: "verified" },
    ],
    page: { limit: 200, next_cursor: null },
  },
};

beforeEach(() => {
  vi.stubEnv("VITE_API_URL", "http://localhost:8000");
  vi.stubGlobal("window", { location: { origin: "http://localhost:5173" } });
  vi.stubGlobal("sessionStorage", { getItem: () => "tok", setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    const path = new URL(url).pathname;
    const body = routes[path];
    return body === undefined
      ? new Response(JSON.stringify({ error: { code: "not_found", message: "no" } }), { status: 404 })
      : new Response(JSON.stringify(body), { status: 200 });
  }));
  vi.resetModules();
});
afterEach(() => vi.unstubAllEnvs());

describe("Surfacia loaders", () => {
  it("sends the bearer token to /api/v2 on the configured address", async () => {
    const { loaders } = await import("./surfacia");
    await loaders["findings/all"]();
    const [url, init] = (fetch as any).mock.calls[0];
    expect(url).toMatch(/^http:\/\/localhost:8000\/api\/v2\/findings\?/);
    expect(init.headers.Authorization).toBe("Bearer tok");
  });

  it("shows findings in the console's words", async () => {
    const { loaders } = await import("./surfacia");
    const t = (await loaders["findings/all"]()).table!;
    expect(t.cols).toEqual(["Severity", "Finding", "Asset", "Status", "Verified"]);
    expect(t.rows[0]).toEqual(["High", "CORS misconfiguration", "api.acme.com", "Fixed", "Potential"]);
    expect(t.rows[1]).toEqual(["Low", "Missing HSTS", "acme.com", "In progress", "Verified"]);
  });

  it("builds the dashboard figures from real counts", async () => {
    const { loaders } = await import("./surfacia");
    const d = await loaders["home/dash"]();
    expect(d.kpi).toEqual([
      ["Assets", "12", "5 live"],
      ["Open findings", "7", "1 critical"],
      ["Risk score", "50 / 100", "Tier: High"],
      ["Certificates expiring", "2", "within 30 days"],
    ]);
    expect(d.chart).toEqual([60, 55, 50]);
  });

  it("surfaces a backend error instead of falling back to sample data", async () => {
    const { loaders } = await import("./surfacia");
    await expect(loaders["assets/hosts"]()).rejects.toMatchObject({ status: 404, code: "not_found" });
  });
});

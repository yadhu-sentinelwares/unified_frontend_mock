import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { products } from "./data";
import { firstPagePath, pagePath } from "./lib/nav";

const render = (path: string) =>
  renderToString(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

describe("pages render", () => {
  it("renders every sidebar page with its title and a client API panel", () => {
    let count = 0;
    for (const p of products) {
      for (const s of p.sections) {
        for (const i of s.items) {
          const html = render(pagePath(p.id, s.id, i.id));
          expect(html, `${p.id}/${s.id}/${i.id}`).toContain(i.label.replace(/&/g, "&amp;"));
          expect(html).toContain("Client APIs this page would use");
          expect(html).not.toContain("NOT CLIENT");
          count++;
        }
      }
    }
    expect(count).toBe(products.reduce((n, p) => n + p.sections.reduce((m, s) => m + s.items.length, 0), 0));
  });

  it("renders the priority map for each product", () => {
    for (const p of products) {
      const html = render(`/map/${p.id}`);
      expect(html).toContain("Priority map");
      expect(html).toContain("Deliberately left out");
    }
  });

  it("lists each product's sections in its own priority order in the sidebar", () => {
    const order = {
      sentiness: ["Home", "Findings", "Assets", "Scans", "Reports", "Integrations", "Administration"],
      surfacia: ["Home", "Targets and scope", "Scans", "Assets", "Findings", "Exposure monitoring", "Reports", "Integrations", "My profile"],
    };
    for (const [id, names] of Object.entries(order)) {
      const html = render(`/${id}/home/${id === "sentiness" ? "overview" : "dash"}`);
      let last = -1;
      for (const name of names) {
        const at = html.indexOf(`<span class="gl">${name}</span>`);
        expect(at, `${id}: ${name}`).toBeGreaterThan(last);
        last = at;
      }
    }
  });

  it("shows only the current product's navigation", () => {
    expect(render("/sentiness/home/overview")).not.toContain("Exposure monitoring");
    expect(render("/surfacia/home/dash")).not.toContain("Administration");
  });

  it("draws the connected map with its attack path on the graph pages", () => {
    for (const path of ["/surfacia/assets/graph", "/sentiness/home/surface"]) {
      const html = render(path);
      expect(html, path).toContain("Connected map");
      expect(html).toContain("Attack path");
    }
  });

  it("renders the assistant as its own page at /chatbot, without a product sidebar", () => {
    const html = render("/chatbot");
    expect(html).toContain("Ask Surfacia");
    expect(html).toContain("Which findings should I fix first?");
    expect(html).not.toContain("Page not found");
    expect(html).not.toContain('class="side');
  });

  it("shows progress for management and the fix list for developers, with no severity charts or invented score", () => {
    for (const path of ["/sentiness/home/overview", "/surfacia/home/dash"]) {
      const html = render(path);
      expect(html, path).toContain("Remediation progress");
      expect(html).toContain("Fix first");
      expect(html).not.toContain("<h4>Open findings by severity</h4>");
      expect(html).not.toContain("<h3>Open findings by severity</h3>");
      expect(html).not.toContain("Security posture");
    }
  });

  it("labels the figures that are illustrative rather than measured", () => {
    const html = render("/sentiness/home/overview");
    expect(html).toContain("illustrative");
  });

  it("sends a product root or a section to its first page", () => {
    expect(firstPagePath("sentiness")).toBe("/sentiness/home/overview");
    expect(firstPagePath("surfacia", "findings")).toBe("/surfacia/findings/all");
    expect(firstPagePath("surfacia", "nope")).toBe("/surfacia/home/dash");
    expect(firstPagePath("unknown")).toBe("/sentiness");
  });

  it("renders the shell for an unknown address without crashing", () => {
    expect(render("/nothing/here/at/all/really")).toContain("Page not found");
  });
});

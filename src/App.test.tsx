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

  it("shows the section bar in priority order for the current product", () => {
    const html = render("/surfacia/findings/all");
    const order = ["Home", "Findings", "Assets", "Exposure monitoring", "Scans", "Targets and scope", "Reports", "Integrations", "My profile"];
    let last = -1;
    for (const name of order) {
      const at = html.indexOf(`</svg>${name}<`);
      expect(at, name).toBeGreaterThan(last);
      last = at;
    }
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

# Sentinelwares unified console (design mock)

One client-facing console for all products. Top bar switches product (Sentiness,
Surfacia). Under it, **sections** in priority order; the sidebar lists the **items**
of the chosen section, also in priority order. The assistant (Ask Surfacia), the
account menu, credits and notifications are shared by every product.

**This is a design mock.** It uses sample data and makes **no API calls**. The
endpoint chips on each page are labels showing which existing, client-scoped
endpoints the real page would use. Staff, admin and platform endpoints are never
listed, and a test fails if one is added (see `src/config/clientApi.ts`).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # data rules and page rendering
npm run typecheck
npm run build      # output in dist/
```

## Routes

| Path | Page |
|---|---|
| `/` | first product, first page |
| `/:product` | first page of the product |
| `/:product/:section` | first page of the section |
| `/:product/:section/:item` | a sidebar page, e.g. `/surfacia/findings/chains` |
| `/map/:product` | priority map: all sections and items, what is shared, what is left out |

## Folder structure

```
unified_ui/
├── index.html
├── package.json, tsconfig.json, vite.config.ts
├── public/                      favicon
└── src/
    ├── main.tsx                 entry (router, styles)
    ├── App.tsx                  route table
    ├── types/nav.ts             Product, NavSection, NavItem, Priority, IconName
    ├── data/
    │   ├── sentiness.ts         sections and items in priority order, with their client endpoints
    │   ├── surfacia.ts          same for Surfacia
    │   ├── shell.ts             shared: account menu, chat sample, "shared" and "left out" tables
    │   ├── index.ts             product list
    │   └── nav.test.ts          client-only guard, priority order, unique ids, no network calls
    ├── config/clientApi.ts      STAFF_ONLY deny-list and isClientApi()
    ├── lib/                     nav helpers (lookups, paths, counts), sparkline points
    ├── hooks/                   useTheme (light/dark), useCurrent (product/section/item from URL)
    ├── components/
    │   ├── layout/              AppShell, TopBar, SectionBar, Sidebar
    │   ├── account/             AccountMenu (shared by every product)
    │   ├── chat/                ChatWidget (shared assistant)
    │   └── ui/                  Icon, Badges, Hero, KpiCard, Charts, DataTable, Progress, FormMock, ApiPanel, Sparkline
    ├── pages/                   ItemPage (+ redirects), PriorityMapPage, NotFound
    ├── styles/                  tokens (light/dark), base, topbar, secbar, sidebar, content, components, chat, map
    └── App.test.tsx             every page renders; section order; redirects
```

## Changing the navigation

Edit `src/data/<product>.ts`. Array order is display order: sections left to right,
items top to bottom. `p` is the priority badge (1 every visit, 2 weekly, 3 setup or
occasional); items must stay P1, then P2, then P3 within a section (tested).
`ep` lists endpoints as `"METHOD /path"`; keep them client-scoped.

## Wiring real data later

Add a `src/api/` folder with one client per product and replace the sample
`table`, `kpi`, `chart` fields per item with calls to the endpoints in `ep`.
Keep the rule: only client-scoped endpoints, with the signed-in person's own token
from the accounts service.

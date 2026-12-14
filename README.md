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

## Deploy to Cloudflare

The app is a static single-page site. `wrangler.jsonc` serves `dist/` as Cloudflare
Workers static assets with `not_found_handling: single-page-application`, so a reload
on any route (for example `/surfacia/findings/chains`) returns the app.

```bash
npx wrangler login          # once
npm run cf:check            # build and validate the config (no upload)
npm run cf:preview          # build and run it locally the way Cloudflare serves it
npm run deploy              # build and publish to your Cloudflare account
```

`wrangler.jsonc` also has a `build` step (`npm run build`), so the deploy works even if
the dashboard build command is only `npm install`.

Or connect the Git repository in the Cloudflare dashboard (Workers Builds):
build command `npm run build`, deploy command `npx wrangler deploy`, Node 22
(`.node-version`).

`public/_headers` ships with the build: security headers (CSP, frame denial, nosniff,
referrer and permissions policy), one-year caching for hashed `/assets/*`, and no
caching for `index.html`. `public/robots.txt` and the headers also tell search engines
not to index the console.

When real API calls are added, widen `connect-src` in `public/_headers` to the API
origins (accounts, Sentiness, Surfacia) and nothing more.

Cloudflare Pages instead of Workers: set the output directory to `dist`, and add a
`public/_redirects` file containing `/* /index.html 200`. Do not use both that file and
`not_found_handling`.

## Routes

| Path | Page |
|---|---|
| `/` | first product, first page |
| `/:product` | first page of the product |
| `/:product/:section` | first page of the section |
| `/:product/:section/:item` | a sidebar page, e.g. `/surfacia/findings/chains` |
| `/map/:product` | priority map: all sections and items, what is shared, what is left out |
| `/chatbot` | the assistant (Ask Surfacia) as a full page, shared by every product |

## Folder structure

```
unified_ui/
├── index.html
├── package.json, tsconfig.json, vite.config.ts
├── wrangler.jsonc               Cloudflare config (static assets, SPA fallback)
├── public/                      favicon, _headers (security + cache), robots.txt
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
    ├── styles/                  tokens (light/dark), base, topbar, sidebar, content, components, chat, map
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

## Connecting Surfacia to its backend

Surfacia (only) can read from the asm-tool backend. Sentiness always shows its sample data.

1. Copy `.env.example` to `.env.local` and set `VITE_API_URL` (e.g. `http://localhost:8000`). Unset = sample data, no network.
2. Sign in on the Sentinelwares site, which opens this app with `#sw_token=…`; the token is kept for the tab only. For a local backend with `DEV_AUTH_BYPASS=true` no token is needed.
3. The backend must allow this app's origin (`CORS_ALLOW_ORIGINS`; development allows all). A deployed build also needs the API address in the CSP `connect-src` in `public/_headers`.

All requests go through `src/api/client.ts`; `src/api/surfacia.ts` maps each page to its endpoints.





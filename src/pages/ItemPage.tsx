import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { goToLogin } from "../api/auth";
import { LIVE, LOGIN_URL } from "../api/config";
import { ApiError } from "../api/client";
import type { Live } from "../api/live";
import { useLiveItem } from "../api/useLive";
import { hasLoader } from "../api/surfacia";
import { LiveForm } from "../components/ui/LiveForm";
import type { NavItem, NavSection, Product } from "../types/nav";
import { AssetGraph } from "../components/ui/AssetGraph";
import { ApiPanel } from "../components/ui/ApiPanel";
import { DashboardOverview, RiskByTarget } from "../components/ui/DashboardCharts";
import { DataTable } from "../components/ui/DataTable";
import { FormMock } from "../components/ui/FormMock";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiRow } from "../components/ui/KpiCard";
import { NeedsAttention } from "../components/ui/NeedsAttention";
import { ProgressList } from "../components/ui/Progress";
import { firstPagePath, getItem, getProduct, getSection, pagePath } from "../lib/nav";

/** One sidebar page. Surfacia reads the backend when one is configured; everything else shows its sample data. */
export function ItemPage() {
  const { productId, sectionId, itemId } = useParams();
  const product = getProduct(productId);
  const section = product && getSection(product, sectionId);
  const item = section && getItem(section, itemId);
  if (!product || !section || !item) return <Navigate to="/" replace />;
  if (LIVE && product.id === "surfacia") return <LiveItem product={product} section={section} item={item} />;
  return <ItemView product={product} section={section} item={item} />;
}

/** Loads one Surfacia page from the backend and shows loading, error or the page. */
function LiveItem({ product, section, item }: { product: Product; section: NavSection; item: NavItem }) {
  const { search } = useLocation();
  // The dashboard also draws from the findings and attack chains, so those load with it.
  const also = item.chart || item.kpi ? ["findings/all", "findings/chains"] : [];
  const state = useLiveItem(product, section.id, item.id, also);
  if (!hasLoader(`${section.id}/${item.id}`)) return <ItemView product={product} section={section} item={item} blank />;
  if (state.status === "loading") return <p className="none" role="status">Loading…</p>;
  if (state.status === "error") return <LiveError error={state.error} />;
  return <ItemView key={search} product={state.product} section={section} item={state.item} live={state.live} />;
}

function LiveError({ error }: { error: unknown }) {
  const e = error instanceof ApiError ? error : undefined;
  const msg = e?.unauthorized
    ? "Your session has ended. Sign in again."
    : e?.status === 403
      ? "Your account cannot open this page."
      : e?.status === 404
        ? "Nothing was found for this page."
        : error instanceof TypeError
          ? "The server could not be reached."
          : e?.message ?? "This page could not be loaded.";
  return (
    <div className="card" role="alert">
      <h4>{msg}</h4>
      {e?.unauthorized && LOGIN_URL && <button className="btn" type="button" onClick={goToLogin}>Sign in</button>}
      {e?.requestId && <p className="none">Reference: {e.requestId}</p>}
    </div>
  );
}

interface ViewProps { product: Product; section: NavSection; item: NavItem; live?: Live; blank?: boolean }

function ItemView({ product, section, item, live, blank }: ViewProps) {
  const { search } = useLocation();
  const connected = live !== undefined || blank;
  // A findings row opens its evidence and fix guidance when the sample data holds them for that finding.
  const guide = !connected && section.id === "findings" && item.id === "all" ? section.items.find((i) => i.about) : undefined;
  const findingExtra = guide
    ? (cols: string[], row: string[]) =>
        row[cols.indexOf("Finding")] === guide.about ? (
          <>
            {guide.table?.rows.map(([part, content]) => (
              <div key={part}>
                <h5>{part}</h5>
                <p>{content}</p>
              </div>
            ))}
            <Link className="cardlink more" to={pagePath(product.id, section.id, guide.id)}>Open full finding detail</Link>
          </>
        ) : (
          <p className="none">No evidence or fix guidance is recorded for this finding in the sample data.</p>
        )
    : undefined;
  const cta = !connected && /^(new|start|gen)/.test(item.id) ? "Start" : undefined;

  return (
    <>
      <PageHeader
        crumbs={[product.name, section.label, item.label]}
        title={item.label}
        desc={item.desc}
        priority={item.p}
        actions={
          cta ? (
            <button className="btn cta" type="button" disabled title="Not connected in this design mock">
              {cta}
            </button>
          ) : undefined
        }
      />
      {live?.note && <p className="kpinote">{live.note}</p>}
      {blank && <p className="none">This page is not connected to the backend yet.</p>}
      {item.kpi && (
        <>
          <KpiRow items={item.kpi} product={product} plain={connected} />
          {!connected && <p className="kpinote">Mini-graphs beside each figure are illustrative, not measured.</p>}
        </>
      )}
      {item.chart && !blank && <DashboardOverview product={product} item={item} />}
      {item.chart && !blank && <NeedsAttention product={product} />}
      {item.chart && !blank && <RiskByTarget product={product} />}
      {item.graph && <AssetGraph graph={item.graph} product={product} />}
      {item.progress && <ProgressList items={item.progress} />}
      {live?.form ? <LiveForm spec={live.form} /> : !connected && item.form && <FormMock fields={item.form} />}
      {item.table && <DataTable key={search} table={item.table} filters={item.filters} extra={findingExtra} />}
      {!connected && <ApiPanel endpoints={item.ep} p={item.p} />}
    </>
  );
}

/** /:product goes to its first page; /:product/:section goes to that section's first item. */
export function FirstPageRedirect() {
  const { productId, sectionId } = useParams();
  return <Navigate to={firstPagePath(productId, sectionId)} replace />;
}

import { Navigate, useLocation, useParams } from "react-router-dom";
import { AssetGraph } from "../components/ui/AssetGraph";
import { ApiPanel } from "../components/ui/ApiPanel";
import { DashboardCharts } from "../components/ui/DashboardCharts";
import { DataTable } from "../components/ui/DataTable";
import { FormMock } from "../components/ui/FormMock";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiRow } from "../components/ui/KpiCard";
import { NeedsAttention } from "../components/ui/NeedsAttention";
import { ProgressList } from "../components/ui/Progress";
import { firstPagePath, getItem, getProduct, getSection } from "../lib/nav";

/** One sidebar page: header, sample content for its type, and its client endpoint labels. */
export function ItemPage() {
  const { search } = useLocation();
  const { productId, sectionId, itemId } = useParams();
  const product = getProduct(productId);
  const section = product && getSection(product, sectionId);
  const item = section && getItem(section, itemId);
  if (!product || !section || !item) return <Navigate to="/" replace />;

  const cta = /^(new|start|gen)/.test(item.id) ? "Start" : undefined;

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
      {item.kpi && <KpiRow items={item.kpi} product={product} />}
      {item.chart && <DashboardCharts product={product} item={item} />}
      {item.chart && <NeedsAttention product={product} />}
      {item.graph && <AssetGraph graph={item.graph} product={product} />}
      {item.progress && <ProgressList items={item.progress} />}
      {item.form && <FormMock fields={item.form} />}
      {item.table && <DataTable key={search} table={item.table} filters={item.filters} />}
      <ApiPanel endpoints={item.ep} p={item.p} />
    </>
  );
}

/** /:product goes to its first page; /:product/:section goes to that section's first item. */
export function FirstPageRedirect() {
  const { productId, sectionId } = useParams();
  return <Navigate to={firstPagePath(productId, sectionId)} replace />;
}

import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { AssetGraph } from "../components/ui/AssetGraph";
import { ApiPanel } from "../components/ui/ApiPanel";
import { DashboardCharts } from "../components/ui/DashboardCharts";
import { DataTable } from "../components/ui/DataTable";
import { FormMock } from "../components/ui/FormMock";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiRow } from "../components/ui/KpiCard";
import { NeedsAttention } from "../components/ui/NeedsAttention";
import { ProgressList } from "../components/ui/Progress";
import { firstPagePath, getItem, getProduct, getSection, pagePath } from "../lib/nav";

/** One sidebar page: header, sample content for its type, and its client endpoint labels. */
export function ItemPage() {
  const { search } = useLocation();
  const { productId, sectionId, itemId } = useParams();
  const product = getProduct(productId);
  const section = product && getSection(product, sectionId);
  const item = section && getItem(section, itemId);
  if (!product || !section || !item) return <Navigate to="/" replace />;

  // A findings row opens its evidence and fix guidance when the sample data holds them for that finding.
  const guide = section.id === "findings" && item.id === "all" ? section.items.find((i) => i.about) : undefined;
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
      {item.kpi && (
        <>
          <KpiRow items={item.kpi} product={product} />
          <p className="kpinote">Mini-graphs beside each figure are illustrative, not measured.</p>
        </>
      )}
      {item.chart && <DashboardCharts product={product} item={item} />}
      {item.chart && <NeedsAttention product={product} />}
      {item.graph && <AssetGraph graph={item.graph} product={product} />}
      {item.progress && <ProgressList items={item.progress} />}
      {item.form && <FormMock fields={item.form} />}
      {item.table && <DataTable key={search} table={item.table} filters={item.filters} extra={findingExtra} />}
      <ApiPanel endpoints={item.ep} p={item.p} />
    </>
  );
}

/** /:product goes to its first page; /:product/:section goes to that section's first item. */
export function FirstPageRedirect() {
  const { productId, sectionId } = useParams();
  return <Navigate to={firstPagePath(productId, sectionId)} replace />;
}

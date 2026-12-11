import { Navigate, useParams } from "react-router-dom";
import { ApiPanel } from "../components/ui/ApiPanel";
import { BarChart, Donut } from "../components/ui/Charts";
import { DataTable } from "../components/ui/DataTable";
import { FormMock } from "../components/ui/FormMock";
import { Hero } from "../components/ui/Hero";
import { KpiRow } from "../components/ui/KpiCard";
import { ProgressList } from "../components/ui/Progress";
import { firstPagePath, getItem, getProduct, getSection } from "../lib/nav";

/** One sidebar page: header, sample content for its type, and its client endpoint labels. */
export function ItemPage() {
  const { productId, sectionId, itemId } = useParams();
  const product = getProduct(productId);
  const section = product && getSection(product, sectionId);
  const item = section && getItem(section, itemId);
  if (!product || !section || !item) return <Navigate to="/" replace />;

  const cta = /^(new|start|gen)/.test(item.id) ? "Start" : item.form ? "Save changes" : "Refresh";

  return (
    <>
      <Hero
        product={product.id}
        icon={section.id}
        crumbs={[product.name, section.label, item.label]}
        title={item.label}
        desc={item.desc}
        priority={item.p}
        actions={
          <>
            <button className="btn sec" type="button">
              Export
            </button>
            <button className="btn" type="button">
              {cta}
            </button>
          </>
        }
      />
      {item.kpi && <KpiRow items={item.kpi} />}
      {item.chart && (
        <div className="grid2">
          <div className="card">
            <h4>{item.chartTitle}</h4>
            <BarChart values={item.chart} />
          </div>
          <div className="card">
            <h4>Open findings by severity</h4>
            <Donut parts={product.severity} />
          </div>
        </div>
      )}
      {item.progress && <ProgressList items={item.progress} />}
      {item.form && <FormMock fields={item.form} />}
      {item.table && <DataTable table={item.table} filters={item.filters} />}
      <ApiPanel endpoints={item.ep} p={item.p} />
    </>
  );
}

/** /:product goes to its first page; /:product/:section goes to that section's first item. */
export function FirstPageRedirect() {
  const { productId, sectionId } = useParams();
  return <Navigate to={firstPagePath(productId, sectionId)} replace />;
}

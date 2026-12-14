import { Link, Navigate, useParams } from "react-router-dom";
import { PageHeader } from "../components/ui/PageHeader";
import { PriorityLegend } from "../components/layout/Sidebar";
import { PriorityBadge } from "../components/ui/Badges";
import { leftOut, sharedByEveryProduct } from "../data/shell";
import { countEndpoints, countItems, countP1, getProduct, pagePath } from "../lib/nav";

/** Every section and item of a product in display order, plus what is shared and what is left out. */
export function PriorityMapPage() {
  const { productId } = useParams();
  const product = getProduct(productId);
  if (!product) return <Navigate to="/" replace />;

  return (
    <>
      <PageHeader
        crumbs={[product.name, "Priority map"]}
        title={`${product.name}: sections and sidebar items in priority order`}
        desc="Section number is its order in the sidebar. Item number is its order inside the section. The client sees only these pages; staff-only and platform endpoints are not used."
      />
      <PriorityLegend />

      <div className="stats">
        <div><b>{product.sections.length}</b><span>sections</span></div>
        <div><b>{countItems(product)}</b><span>sidebar items</span></div>
        <div><b>{countP1(product)}</b><span>P1 items</span></div>
        <div><b>{countEndpoints(product)}</b><span>client endpoint links</span></div>
      </div>

      <div className="mapgrid">
        {product.sections.map((s, i) => (
          <div key={s.id} className="mcard">
            <h4>
              <span className="rank">{i + 1}</span>
              <Link to={pagePath(product.id, s.id)} title={`Open ${s.label}`}>{s.label}</Link>
            </h4>
            <p>{s.why}</p>
            <ol>
              {s.items.map((it, j) => (
                <li key={it.id}>
                  <span className="no">{j + 1}</span>
                  <PriorityBadge p={it.p} />
                  <Link to={pagePath(product.id, s.id, it.id)}>{it.label}</Link>
                  <span className="c">{it.ep.length} ep</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>

      <div className="card spaced">
        <h4>Shared by every product (not repeated per product)</h4>
        <table>
          <thead>
            <tr><th>Where</th><th>What the client sees</th><th>Comes from</th></tr>
          </thead>
          <tbody>
            {sharedByEveryProduct.map((r) => (
              <tr key={r.where}><td>{r.where}</td><td>{r.what}</td><td>{r.from}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h4>Deliberately left out: staff and platform endpoints (never called from the client console)</h4>
        <table>
          <thead>
            <tr><th>Product</th><th>Not in the client console</th><th>Belongs to</th></tr>
          </thead>
          <tbody>
            {leftOut.map((r) => (
              <tr key={r.product}><td>{r.product}</td><td>{r.items}</td><td>{r.belongsTo}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="note">
          Built-in check: any endpoint chip that matches this list turns red and says NOT CLIENT, and a test fails the build. None do.
        </div>
      </div>
    </>
  );
}

import { NavLink } from "react-router-dom";
import { Icon } from "../ui/Icon";
import { PriorityBadge } from "../ui/Badges";
import { pagePath } from "../../lib/nav";
import type { NavSection, Product } from "../../types/nav";

export function PriorityLegend() {
  return (
    <div className="legend">
      <b>Priority</b>
      <div>
        <span className="pb p1">P1</span> Every visit: shows risk or needs action
      </div>
      <div>
        <span className="pb p2">P2</span> Weekly: follow-up and control
      </div>
      <div>
        <span className="pb p3">P3</span> Setup or occasional
      </div>
    </div>
  );
}

interface Props {
  product: Product;
  section?: NavSection;
  /** True on the priority map, which has no section. */
  isMap: boolean;
}

/** Items of the current section, in priority order. */
export function Sidebar({ product, section, isMap }: Props) {
  if (!isMap && !section) return <aside className="side" />;
  if (isMap || !section) {
    return (
      <aside className="side">
        <div className="sh">
          <i>
            <Icon name="map" />
          </i>
          <h3>Priority map</h3>
        </div>
        <p className="why">Every section and sidebar item of {product.name}, in the order the client sees them.</p>
        <PriorityLegend />
      </aside>
    );
  }
  return (
    <aside className="side">
      <div className="sh">
        <i>
          <Icon name={section.id} />
        </i>
        <h3>{section.label}</h3>
      </div>
      <p className="why">{section.why}</p>
      {section.items.map((it, i) => (
        <NavLink
          key={it.id}
          to={pagePath(product.id, section.id, it.id)}
          className={({ isActive }) => `item${isActive ? " on" : ""}`}
        >
          <span className="no">{i + 1}</span>
          <span className="lbl">{it.label}</span>
          <PriorityBadge p={it.p} />
        </NavLink>
      ))}
      <PriorityLegend />
    </aside>
  );
}

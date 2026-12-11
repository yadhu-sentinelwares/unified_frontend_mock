import { NavLink, useNavigate } from "react-router-dom";
import { Icon } from "../ui/Icon";
import { mapPath, pagePath } from "../../lib/nav";
import type { Product } from "../../types/nav";

interface Props {
  product: Product;
  activeSection?: string;
  isMap: boolean;
}

/** Sections of the current product, in priority order. */
export function SectionBar({ product, activeSection, isMap }: Props) {
  const navigate = useNavigate();
  return (
    <nav className="secbar" aria-label="Sections">
      <div className="seclabel">Sections by priority</div>
      {product.sections.map((s, i) => (
        <NavLink
          key={s.id}
          to={pagePath(product.id, s.id)}
          className={`stab${!isMap && s.id === activeSection ? " on" : ""}`}
        >
          <span className="rank">{i + 1}</span>
          <Icon name={s.id} size={17} />
          {s.label}
          <span className="n">{s.items.length}</span>
        </NavLink>
      ))}
      <div className="spacer" />
      <button
        className="viewbtn"
        type="button"
        onClick={() => navigate(isMap ? pagePath(product.id) : mapPath(product.id))}
      >
        <Icon name={isMap ? "arrow-left" : "map"} size={16} />
        {isMap ? "Back to console" : "Priority map"}
      </button>
    </nav>
  );
}

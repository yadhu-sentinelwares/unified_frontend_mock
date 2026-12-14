import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Icon } from "../ui/Icon";
import { adminSectionIds } from "../../data";
import { mapPath, pagePath } from "../../lib/nav";
import type { NavSection, Product } from "../../types/nav";

interface Props {
  product: Product;
  section?: NavSection;
  /** True on the priority map, which has no section. */
  isMap: boolean;
  /** Mobile drawer is open. */
  open: boolean;
  /** Desktop icon rail. */
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

/** One product's sections as expandable groups, each with its pages nested inside. */
export function Sidebar({ product, section, isMap, open, collapsed, onToggleCollapsed }: Props) {
  const navigate = useNavigate();
  // Expanded groups. The group of the current page is always opened; others stay as the user left them.
  const [expanded, setExpanded] = useState<string[]>(section ? [section.id] : []);
  useEffect(() => {
    if (section) setExpanded((e) => (e.includes(section.id) ? e : [...e, section.id]));
  }, [section?.id, product.id]);

  const toggle = (id: string) => setExpanded((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));
  const main = product.sections.filter((s) => !adminSectionIds.includes(s.id));
  const admin = product.sections.filter((s) => adminSectionIds.includes(s.id));

  const group = (s: NavSection) => {
    const active = !isMap && s.id === section?.id;
    const isOpen = expanded.includes(s.id) && !collapsed;
    return (
      <div key={s.id} className={`grp${active ? " cur" : ""}`}>
        <button
          className="gh"
          type="button"
          aria-expanded={isOpen}
          aria-controls={`grp-${s.id}`}
          title={collapsed ? s.label : undefined}
          onClick={() => (collapsed ? navigate(pagePath(product.id, s.id)) : toggle(s.id))}
        >
          <Icon name={s.id} size={17} />
          <span className="gl">{s.label}</span>
          <span className="gn">{s.items.length}</span>
          <Icon name="chevron" size={14} className="chev" />
        </button>
        {isOpen && (
          <div className="gi" id={`grp-${s.id}`}>
            {s.items.map((it) => (
              <NavLink
                key={it.id}
                to={pagePath(product.id, s.id, it.id)}
                className={({ isActive }) => `item${isActive ? " on" : ""}`}
              >
                <span className="lbl">{it.label}</span>
                {it.p === 1 && <i className="p1dot" title="Priority 1: check on every visit" />}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className={`side${open ? " open" : ""}`} aria-label={`${product.name} navigation`}>
      <div className="sh">
        <i><Icon name={product.icon} size={16} /></i>
        <div className="shx">
          <h3>{product.name}</h3>
          <small>{product.tag}</small>
        </div>
      </div>

      <nav className="gwrap">
        {main.map(group)}
        {admin.length > 0 && <div className="gsep" role="separator" />}
        {admin.map(group)}
      </nav>

      <div className="sfoot">
        <NavLink to={mapPath(product.id)} className={({ isActive }) => `item mapl${isActive ? " on" : ""}`} title="Priority map">
          <Icon name="map" size={16} />
          <span className="lbl">Priority map</span>
        </NavLink>
        <button className="item collapse" type="button" onClick={onToggleCollapsed} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-pressed={collapsed}>
          <Icon name="panel" size={16} />
          <span className="lbl">{collapsed ? "Expand" : "Collapse"}</span>
        </button>
      </div>
    </aside>
  );
}

export function PriorityLegend() {
  return (
    <div className="legend">
      <b>Priority</b>
      <div><span className="pb p1">P1</span> Every visit: shows risk or needs action</div>
      <div><span className="pb p2">P2</span> Weekly: follow-up and control</div>
      <div><span className="pb p3">P3</span> Setup or occasional</div>
    </div>
  );
}

import type { ReactNode } from "react";
import { PriorityBadge } from "./Badges";
import type { Priority } from "../../types/nav";

interface Props {
  crumbs: string[];
  title: string;
  desc: string;
  priority?: Priority;
  actions?: ReactNode;
}

/** Breadcrumb, title, one-line description and page actions. Flat: no banner. */
export function PageHeader({ crumbs, title, desc, priority, actions }: Props) {
  const last = crumbs.length - 1;
  return (
    <header className="phead">
      <div className="ptx">
        <nav className="crumb" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <span key={c + i} aria-current={i === last ? "page" : undefined}>
              {c}
            </span>
          ))}
        </nav>
        <h1>
          {title}
          {priority && <PriorityBadge p={priority} />}
        </h1>
        <p className="desc">{desc}</p>
      </div>
      {actions && <div className="acts">{actions}</div>}
    </header>
  );
}

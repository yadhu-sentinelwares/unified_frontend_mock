import type { ReactNode } from "react";
import type { IconName, Priority, ProductId } from "../../types/nav";
import { Icon } from "./Icon";

interface Props {
  product: ProductId;
  icon: IconName;
  crumbs: string[];
  title: string;
  desc: string;
  priority?: Priority;
  actions?: ReactNode;
}

export function Hero({ product, icon, crumbs, title, desc, priority, actions }: Props) {
  const last = crumbs.length - 1;
  return (
    <div className={`hero ${product}`}>
      <div className="ico">
        <Icon name={icon} size={28} />
      </div>
      <div className="tx">
        <div className="crumb">
          {crumbs.map((c, i) => (
            <span key={c + i}>
              {i > 0 && " / "}
              {i === last ? <b>{c}</b> : c}
            </span>
          ))}
        </div>
        <h1>{title}</h1>
        <p className="desc">{desc}</p>
      </div>
      <div className="acts">
        {priority && <span className="pbig">P{priority}</span>}
        {actions}
      </div>
    </div>
  );
}

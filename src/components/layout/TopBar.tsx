import { NavLink } from "react-router-dom";
import { AccountMenu } from "../account/AccountMenu";
import { Icon } from "../ui/Icon";
import { products } from "../../data";
import { sampleUser } from "../../data/shell";
import { pagePath } from "../../lib/nav";
import type { Theme } from "../../hooks/useTheme";

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
}

export function TopBar({ theme, onToggleTheme }: Props) {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="logo">S</div>
        <span>Sentinelwares</span>
      </div>

      <nav className="products" aria-label="Products">
        {products.map((p) => (
          <NavLink key={p.id} to={pagePath(p.id)} className={({ isActive }) => `ptab${isActive ? " on" : ""}`}>
            <Icon name={p.icon} />
            <span className="pt">
              <b>{p.name}</b>
              <small>{p.tag}</small>
            </span>
          </NavLink>
        ))}
      </nav>

      <label className="tsearch">
        <Icon name="search" size={16} />
        <input placeholder="Search findings, assets, scans" />
      </label>

      <button className="chip" type="button" title="Credits (from the accounts wallet)">
        <span className="dot" />
        {sampleUser.credits}
      </button>
      <button className="chip" type="button" onClick={onToggleTheme} title="Switch light and dark">
        <Icon name={theme === "dark" ? "sun" : "moon"} size={16} />
      </button>
      <button className="chip bell" type="button" title="Notifications">
        <Icon name="bell" size={16} />
        <b>{sampleUser.unread}</b>
      </button>
      <AccountMenu />
    </header>
  );
}

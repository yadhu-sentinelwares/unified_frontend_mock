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
  onMenu: () => void;
  menuOpen: boolean;
  onSearch: () => void;
}

export function TopBar({ theme, onToggleTheme, onMenu, menuOpen, onSearch }: Props) {
  return (
    <header className="topbar">
      <button className="iconbtn menubtn" type="button" onClick={onMenu} aria-label="Toggle navigation" aria-expanded={menuOpen}>
        <Icon name={menuOpen ? "close" : "menu"} size={18} />
      </button>
      <div className="brand">
        <div className="logo" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
            <path d="M14 3L23 7.5V14C23 19 19 23.2 14 25C9 23.2 5 19 5 14V7.5L14 3Z" stroke="currentColor" strokeWidth="1.8" />
            <path d="M10 14.2L12.8 17L18.2 11.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span>Sentinelwares</span>
      </div>

      <nav className="products" aria-label="Products">
        {products.map((p) => (
          <NavLink
            key={p.id}
            to={pagePath(p.id)}
            data-product={p.id}
            className={({ isActive }) => `ptab${isActive ? " on" : ""}`}
          >
            <Icon name={p.icon} size={16} />
            <span className="pt">
              <b>{p.name}</b>
              <small>{p.tag}</small>
            </span>
          </NavLink>
        ))}
      </nav>

      <button className="tsearch" type="button" onClick={onSearch} aria-label="Search pages (Ctrl K)" aria-haspopup="dialog">
        <Icon name="search" size={15} />
        <span>Search pages</span>
        <kbd>Ctrl K</kbd>
      </button>

      <div className="tools">
        <button className="chip credits" type="button" title="Credits (from the accounts wallet)">
          <span className="dot" />
          {sampleUser.credits}
        </button>
        <button className="iconbtn" type="button" onClick={onToggleTheme} title="Switch light and dark" aria-label="Switch light and dark">
          <Icon name={theme === "dark" ? "sun" : "moon"} size={17} />
        </button>
        <button className="iconbtn bell" type="button" title="Notifications" aria-label={`${sampleUser.unread} notifications`}>
          <Icon name="bell" size={17} />
          <b>{sampleUser.unread}</b>
        </button>
        <AccountMenu />
      </div>
    </header>
  );
}

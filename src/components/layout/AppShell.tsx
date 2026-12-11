import { Outlet, useLocation } from "react-router-dom";
import { ChatWidget } from "../chat/ChatWidget";
import { SectionBar } from "./SectionBar";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { useCurrent } from "../../hooks/useCurrent";
import { useTheme } from "../../hooks/useTheme";
import { defaultProduct } from "../../lib/nav";

/** Top bar (products), section bar, sidebar (items), page area and the shared chat. */
export function AppShell() {
  const { theme, toggle } = useTheme();
  const { isMap, product, section } = useCurrent();
  const { pathname } = useLocation();
  const shown = product ?? defaultProduct;

  return (
    <div className="app">
      <TopBar theme={theme} onToggleTheme={toggle} />
      <SectionBar product={shown} activeSection={section?.id} isMap={isMap} />
      <div className="shell">
        <Sidebar product={shown} section={section} isMap={isMap} />
        <main key={pathname}>
          <Outlet />
        </main>
      </div>
      <ChatWidget />
    </div>
  );
}

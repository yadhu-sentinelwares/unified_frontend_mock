import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { ChatWidget } from "../chat/ChatWidget";
import { CommandPalette } from "./CommandPalette";
import { ErrorBoundary } from "./ErrorBoundary";
import { ToastProvider } from "../ui/Toast";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { useCurrent } from "../../hooks/useCurrent";
import { useTheme } from "../../hooks/useTheme";
import { defaultProduct } from "../../lib/nav";

/** Top bar (product switch), one sidebar per product (sections with nested pages), page area, shared chat. */
export function AppShell() {
  const { theme, toggle } = useTheme();
  const { isMap, product, section } = useCurrent();
  const { pathname } = useLocation();
  const shown = product ?? defaultProduct;
  const isChat = pathname === "/chatbot";
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [palette, setPalette] = useState(false);

  // Ctrl or Cmd K opens page search from anywhere; "/" does too when no field has focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /^(INPUT|SELECT|TEXTAREA)$/.test((e.target as HTMLElement)?.tagName);
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close the mobile drawer after every navigation, and on Escape.
  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer]);

  return (
    <ToastProvider>
    <div className="app" data-product={shown.id}>
      <a className="skip" href="#content">Skip to content</a>
      <TopBar theme={theme} onToggleTheme={toggle} onMenu={() => setDrawer((d) => !d)} menuOpen={drawer} onSearch={() => setPalette(true)} />
      <div className={`shell${collapsed ? " rail" : ""}`}>
        {!isChat && (
        <Sidebar
          product={shown}
          section={section}
          isMap={isMap}
          open={drawer}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((c) => !c)}
        />
        )}
        {drawer && <div className="scrim" onClick={() => setDrawer(false)} aria-hidden="true" />}
        <main id="content" key={pathname} className={isChat ? "full" : undefined}>
          <ErrorBoundary resetKey={pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
      <ChatWidget />
      {palette && <CommandPalette onClose={() => setPalette(false)} />}
    </div>
    </ToastProvider>
  );
}

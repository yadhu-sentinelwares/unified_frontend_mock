import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { FirstPageRedirect, ItemPage } from "./pages/ItemPage";
import { ChatPage } from "./pages/ChatPage";
import { NotFound } from "./pages/NotFound";
import { PriorityMapPage } from "./pages/PriorityMapPage";
import { defaultProduct, pagePath } from "./lib/nav";

/**
 * Routes:
 *   /                                  first product
 *   /:product                          first page of the product
 *   /:product/:section                 first page of the section
 *   /:product/:section/:item           a sidebar page
 *   /map/:product                      priority map
 *   /chatbot                           the assistant, full page
 */
export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to={pagePath(defaultProduct.id)} replace />} />
        <Route path="chatbot" element={<ChatPage />} />
        <Route path="map/:productId" element={<PriorityMapPage />} />
        <Route path=":productId" element={<FirstPageRedirect />} />
        <Route path=":productId/:sectionId" element={<FirstPageRedirect />} />
        <Route path=":productId/:sectionId/:itemId" element={<ItemPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

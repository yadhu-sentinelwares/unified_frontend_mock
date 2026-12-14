import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { takeTokenFromUrl } from "./api/auth";
import { LIVE } from "./api/config";
import { initialTheme } from "./hooks/useTheme";
import "./styles/index.css";

// Apply the theme before the first paint so a dark console never flashes light.
document.documentElement.dataset.theme = initialTheme();

// Sign-in hands the access token over in the address fragment; keep it for this tab and clear the address bar.
if (LIVE) takeTokenFromUrl();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);

import { LOGIN_URL } from "./config";

/**
 * Sign-in lives on the Sentinelwares site. It opens this app with the access token in the address fragment
 * (#sw_token=...), which never reaches a server or a log. We keep it in sessionStorage for the tab only,
 * and take it out of the address bar at once.
 */
const KEY = "sw_token";

/** Read the hand-off token from the address, store it, and remove it from the URL. Call once before render. */
export function takeTokenFromUrl(): void {
  const hash = window.location.hash.replace(/^#/, "");
  if (!hash) return;
  const params = new URLSearchParams(hash);
  const token = params.get("sw_token");
  if (!token) return;
  sessionStorage.setItem(KEY, token);
  params.delete("sw_token");
  const rest = params.toString();
  window.history.replaceState(null, "", window.location.pathname + window.location.search + (rest ? `#${rest}` : ""));
}

export const getToken = (): string | null => sessionStorage.getItem(KEY);
export const clearToken = (): void => sessionStorage.removeItem(KEY);

/** Send the person to sign in again. Does nothing without a configured sign-in address. */
export function goToLogin(): void {
  clearToken();
  if (LOGIN_URL) window.location.assign(LOGIN_URL);
}

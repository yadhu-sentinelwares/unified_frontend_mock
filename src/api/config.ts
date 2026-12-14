/**
 * Where the Surfacia backend is. Both values come from Vite env files and are public by design (addresses only).
 * With no VITE_API_URL the console runs on its sample data exactly as before and makes no network call.
 * Only Surfacia is ever connected: Sentiness never reads this.
 */
const clean = (v: string | undefined) => (v ?? "").trim().replace(/\/+$/, "");

export const API_URL = clean(import.meta.env.VITE_API_URL);
export const LOGIN_URL = clean(import.meta.env.VITE_LOGIN_URL);

/** True when the Surfacia pages should read from the backend instead of sample data. */
export const LIVE = API_URL !== "";

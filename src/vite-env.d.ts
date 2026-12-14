/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Surfacia backend address, e.g. http://localhost:8000. Unset = sample data, no network. */
  readonly VITE_API_URL?: string;
  /** Sentinelwares sign-in page. */
  readonly VITE_LOGIN_URL?: string;
}

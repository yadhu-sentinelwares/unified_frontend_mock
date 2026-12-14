import { clearToken, getToken } from "./auth";
import { API_URL } from "./config";

/** The backend's error envelope: {"error": {"code", "message", "details?", "request_id"}}. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public requestId?: string,
  ) {
    super(message);
  }
  get unauthorized() {
    return this.status === 401;
  }
}

type Query = Record<string, string | number | boolean | undefined | null | (string | number)[]>;

function url(path: string, query?: Query): string {
  const u = new URL(`${API_URL}/api/v2${path}`, window.location.origin);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v === undefined || v === null || v === "") continue;
    u.searchParams.set(k, Array.isArray(v) ? v.join(",") : String(v));
  }
  return u.toString();
}

async function parseError(res: Response): Promise<ApiError> {
  let body: any;
  try {
    body = await res.json();
  } catch {
    /* not JSON */
  }
  const e = body?.error ?? body?.detail ?? {};
  const msg = typeof e === "string" ? e : e.message ?? res.statusText ?? "Request failed";
  return new ApiError(res.status, e.code ?? String(res.status), msg, e.request_id ?? res.headers.get("X-Request-ID") ?? undefined);
}

/** Authenticated request to /api/v2. Throws ApiError on any non-2xx; a 401 also drops the stale token. */
export async function api<T>(
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
  path: string,
  opts: { query?: Query; body?: unknown; signal?: AbortSignal; idempotencyKey?: string } = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (opts.idempotencyKey) headers["Idempotency-Key"] = opts.idempotencyKey;
  const res = await fetch(url(path, opts.query), {
    method,
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    signal: opts.signal,
  });
  if (!res.ok) {
    const err = await parseError(res);
    if (err.unauthorized) clearToken();
    throw err;
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export const get = <T>(path: string, query?: Query, signal?: AbortSignal) => api<T>("GET", path, { query, signal });

/** {"items": [...], "page": {"limit", "next_cursor", "total"}} */
export interface Page<T> {
  items: T[];
  page: { limit: number; next_cursor: string | null; total?: number };
}

/** Fetch up to `max` rows by following the cursor; the console tables page on the client. */
export async function getAll<T>(path: string, query: Query = {}, max = 200, signal?: AbortSignal): Promise<T[]> {
  const out: T[] = [];
  let cursor: string | null | undefined;
  do {
    const r: Page<T> = await get<Page<T>>(path, { ...query, limit: Math.min(200, max - out.length), cursor }, signal);
    out.push(...r.items);
    cursor = r.page.next_cursor;
  } while (cursor && out.length < max);
  return out;
}

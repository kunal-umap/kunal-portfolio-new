const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8080").replace(/\/+$/, "");
const TIMEOUT_MS = 12_000;

export type ApiError =
  | { kind: "validation"; fields: Record<string, string> }
  | { kind: "rate-limited"; retryAfterSeconds: number | null }
  | { kind: "unauthorized" }
  | { kind: "unavailable"; detail: string }
  | { kind: "network" };

export class ApiRequestError extends Error {
  constructor(public readonly error: ApiError) {
    super(error.kind);
  }
}

/** Shared fetch wrapper: timeout, no cookies, and HTTP errors mapped to typed {@link ApiError}s. */
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: controller.signal,
      // Never send cookies to the API; admin auth uses an explicit header instead.
      credentials: "omit",
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiRequestError({ kind: "network" });
  } finally {
    window.clearTimeout(timer);
  }

  if (res.ok) {
    return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
  }

  const body = await res.json().catch(() => ({}) as Record<string, unknown>);
  switch (res.status) {
    case 400:
      throw new ApiRequestError({
        kind: "validation",
        fields: (body.errors as Record<string, string> | undefined) ?? {},
      });
    case 401:
      throw new ApiRequestError({ kind: "unauthorized" });
    case 429: {
      const retry = Number(res.headers.get("Retry-After"));
      throw new ApiRequestError({ kind: "rate-limited", retryAfterSeconds: Number.isFinite(retry) && retry > 0 ? retry : null });
    }
    default:
      throw new ApiRequestError({
        kind: "unavailable",
        detail: typeof body.detail === "string" ? body.detail : "Something went wrong.",
      });
  }
}

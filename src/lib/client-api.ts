"use client";

/** Browser → Next proxy → backend. Returns parsed JSON or an error message. */
export async function call<T = unknown>(
  path: string,
  method: "POST" | "PATCH" | "DELETE" | "GET" = "POST",
  body?: unknown
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const res = await fetch(`/api/proxy/${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error ?? `Error ${res.status}` };
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, error: "Network error" };
  }
}

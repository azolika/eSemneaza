// Tiny client-side fetch helper for our own BFF routes.
// All calls go to /api/* (same origin) — the API key stays on the server.

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      ...(init?.body && !(init.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...init?.headers,
    },
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message = (data && data.error) || `Eroare ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

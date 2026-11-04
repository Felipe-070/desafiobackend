// Tiny fetch wrapper. Base URL is relative: works with the Vite proxy (dev) and when Express serves the build.
const BASE = import.meta.env.VITE_API_URL ?? "/api";

export type Row = Record<string, any>;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details = data.details?.map((d: any) => `${d.field}: ${d.message}`).join("; ");
    throw new Error([data.error ?? `HTTP ${res.status}`, details].filter(Boolean).join(" — "));
  }
  return data as T;
}

export const api = {
  list: (resource: string) => request<Row[]>(`/${resource}`),
  create: (resource: string, body: Row) => request<Row>(`/${resource}`, { method: "POST", body: JSON.stringify(body) }),
  update: (resource: string, id: number, body: Row) =>
    request<Row>(`/${resource}/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  remove: (resource: string, id: number) => request<void>(`/${resource}/${id}`, { method: "DELETE" }),
  get: <T = Row[]>(path: string) => request<T>(path),
  post: (path: string, body: Row) => request<Row>(path, { method: "POST", body: JSON.stringify(body) }),
};

import { claveAdminGuardada } from "@/lib/storage";

export async function rutaFetch(path: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  headers.set("x-admin-key", claveAdminGuardada());
  return fetch(path, { ...init, headers, cache: "no-store" });
}

export function loginRuta(pathname: string): string {
  return `/admin/login?next=${encodeURIComponent(pathname)}`;
}

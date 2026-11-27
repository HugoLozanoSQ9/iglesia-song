import { claveAdminGuardada, logoutAdmin } from "@/lib/storage";

const AVISO_SESION = "iglesia-auth-rejected";

export async function rutaFetch(path: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  headers.set("x-admin-key", claveAdminGuardada());
  const res = await fetch(path, { ...init, headers, cache: "no-store" });
  if (res.status === 401) {
    logoutAdmin();
    sessionStorage.setItem(AVISO_SESION, "1");
  }
  return res;
}

export function hayAvisoSesion(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(AVISO_SESION) === "1";
}

export function limpiarAvisoSesion(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(AVISO_SESION);
}

export function loginRuta(pathname: string): string {
  return `/admin/login?next=${encodeURIComponent(pathname)}`;
}

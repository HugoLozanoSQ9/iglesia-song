"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { loginRuta } from "@/lib/ruta-cliente";
import { isAdminAutenticado, logoutAdmin } from "@/lib/storage";
import { useSyncExternalStore } from "react";

function suscribirAdmin() {
  return () => {};
}

function adminEnServidor() {
  return false;
}

export default function Header() {
  const pathname = usePathname();
  const isAdmin = useSyncExternalStore(suscribirAdmin, isAdminAutenticado, adminEnServidor);

  const handleLogout = () => {
    logoutAdmin();
    window.location.href = "/";
  };

  const enAdmin = pathname.startsWith("/admin");

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-bold text-xl text-slate-800 group-hover:text-sky-700 transition-colors">
            San Juan Bosco
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
          <Link
            href="/"
            className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${pathname === "/" ? "bg-sky-100 text-sky-800" : "text-slate-600 hover:bg-slate-100"}`}
          >
            Inicio
          </Link>
          <Link
            href="/cantos"
            className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${pathname === "/cantos" || pathname.startsWith("/cancion") || pathname.startsWith("/categoria") ? "bg-sky-100 text-sky-800" : "text-slate-600 hover:bg-slate-100"}`}
          >
            Cantos
          </Link>
          <Link
            href={isAdmin ? "/ruta-2028" : loginRuta("/ruta-2028")}
            className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${pathname.startsWith("/ruta-2028") ? "bg-sky-100 text-sky-800" : "text-slate-600 hover:bg-slate-100"}`}
          >
            Ruta 2028
          </Link>
          <Link
            href="/misa"
            className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${pathname.startsWith("/misa") ? "bg-sky-100 text-sky-800" : "text-slate-600 hover:bg-slate-100"}`}
          >
            Libritos
          </Link>

          {isAdmin && enAdmin && (
            <Link
              href="/admin"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-sky-100 text-sky-800"
            >
              Panel
            </Link>
          )}
          {isAdmin && (
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Salir
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

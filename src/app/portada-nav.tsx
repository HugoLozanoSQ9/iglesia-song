"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { isAdminAutenticado, logoutAdmin } from "@/lib/storage";

function suscribir() {
  return () => {};
}

function enServidor() {
  return false;
}

export default function PortadaNav() {
  const esAdmin = useSyncExternalStore(suscribir, isAdminAutenticado, enServidor);

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3">
      <Link href="/" className="font-semibold text-slate-800">
        Ruta 2028
      </Link>
      <div className="flex gap-2">
        <Link href="/cantos" className="rounded-lg px-3 py-2 text-slate-600">
          Cantos
        </Link>
        {esAdmin && (
          <button
            type="button"
            onClick={() => {
              logoutAdmin();
              window.location.href = "/";
            }}
            className="rounded-lg px-3 py-2 font-medium text-red-600"
          >
            Salir
          </button>
        )}
      </div>
    </nav>
  );
}

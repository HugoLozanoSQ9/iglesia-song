"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { isAdminAutenticado } from "@/lib/storage";
import { loginRuta } from "@/lib/ruta-cliente";

function suscribir() {
  return () => {};
}

function enCliente() {
  return true;
}

function enServidor() {
  return false;
}

export default function RutaShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const enNavegador = useSyncExternalStore(suscribir, enCliente, enServidor);
  const esAdmin = useSyncExternalStore(suscribir, isAdminAutenticado, enServidor);
  const enCalendario = pathname === "/ruta-2028" || pathname.startsWith("/ruta-2028/sesion");
  const secciones = [
    { href: "/ruta-2028", texto: "Calendario", activo: enCalendario },
    { href: "/ruta-2028/jovenes", texto: "Jóvenes", activo: pathname.startsWith("/ruta-2028/jovenes") },
    { href: "/ruta-2028/asistencia", texto: "Asistencia", activo: pathname.startsWith("/ruta-2028/asistencia") },
    { href: "/ruta-2028/cargos", texto: "Cargos", activo: pathname.startsWith("/ruta-2028/cargos") },
    { href: "/ruta-2028/compromisos", texto: "Compromisos", activo: pathname.startsWith("/ruta-2028/compromisos") },
  ];

  if (!enNavegador) {
    return <p className="max-w-6xl mx-auto px-4 py-8 text-slate-600">Cargando la ruta…</p>;
  }

  if (!esAdmin) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800">Ruta 2028</h1>
        <p className="mt-2 max-w-xl text-slate-600">La ruta es solo para quien coordina el grupo.</p>
        <Link
          href={loginRuta(pathname || "/ruta-2028")}
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-sky-700 px-4 font-medium text-white"
        >
          Entrar
        </Link>
      </div>
    );
  }

  return (
    <div>
      <nav className="max-w-6xl mx-auto flex flex-wrap gap-2 px-4 pt-4">
        {secciones.map((seccion) => (
          <Link
            key={seccion.href}
            href={seccion.href}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              seccion.activo ? "bg-sky-100 text-sky-800" : "text-slate-600"
            }`}
          >
            {seccion.texto}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { loginRuta, rutaFetch } from "@/lib/ruta-cliente";
import {
  ESTADOS_RUTA,
  SesionRuta,
  TIPOS_RUTA,
  etiquetaEstado,
  etiquetaTipo,
  fechaLegible,
} from "@/lib/ruta-tipos";

const AVISO =
  "Las actividades son orientativas. Pueden recorrerse, ajustarse o no llevarse a cabo según el calendario de la Iglesia.";

export default function Calendario() {
  const router = useRouter();
  const params = useSearchParams();
  const tipo = params.get("tipo") || "";
  const estado = params.get("estado") || "";
  const [sesiones, setSesiones] = useState<SesionRuta[]>([]);
  const [origen, setOrigen] = useState<"supabase" | "archivo" | "">("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vivo = true;
    rutaFetch("/api/ruta/sesiones")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace(loginRuta("/ruta-2028"));
          return;
        }
        const body = await res.json();
        if (!vivo) return;
        if (!res.ok) {
          setError(body.error || "No se pudo cargar el calendario.");
          setCargando(false);
          return;
        }
        setSesiones(body.sesiones || []);
        setOrigen(body.origen || "");
        setError("");
        setCargando(false);
      })
      .catch(() => {
        if (!vivo) return;
        setError("No se pudo cargar el calendario.");
        setCargando(false);
      });
    return () => {
      vivo = false;
    };
  }, [router, intento]);

  function ponerFiltro(clave: string, valor: string) {
    const siguientes = new URLSearchParams(params.toString());
    if (valor) siguientes.set(clave, valor);
    else siguientes.delete(clave);
    const consulta = siguientes.toString();
    router.replace(consulta ? `/ruta-2028?${consulta}` : "/ruta-2028");
  }

  const visibles = sesiones.filter((sesion) => {
    if (tipo && sesion.tipo !== tipo) return false;
    if (estado && sesion.estado !== estado) return false;
    return true;
  });

  const meses: string[] = [];
  for (const sesion of visibles) {
    if (!meses.includes(sesion.mes)) meses.push(sesion.mes);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-slate-800">Calendario</h1>
      <p className="mt-3 max-w-3xl text-slate-600">{AVISO}</p>
      {origen === "archivo" && (
        <p className="mt-3 max-w-3xl text-sm text-slate-600">
          Este plan sale del archivo local. Las fechas y los estados se guardan cuando la base está conectada con la llave de servicio.
        </p>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <label className="text-sm text-slate-700">
          Tipo
          <select
            value={tipo}
            onChange={(event) => ponerFiltro("tipo", event.target.value)}
            className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
          >
            <option value="">Todos</option>
            {TIPOS_RUTA.map((item) => (
              <option key={item} value={item}>
                {etiquetaTipo(item)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-700">
          Estado
          <select
            value={estado}
            onChange={(event) => ponerFiltro("estado", event.target.value)}
            className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3"
          >
            <option value="">Todos</option>
            {ESTADOS_RUTA.map((item) => (
              <option key={item} value={item}>
                {etiquetaEstado(item)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {cargando && (
        <div className="mt-8 space-y-3">
          <p className="text-slate-600">Cargando el calendario…</p>
          <div className="h-16 rounded-lg bg-slate-200" />
          <div className="h-16 rounded-lg bg-slate-200" />
          <div className="h-16 rounded-lg bg-slate-200" />
        </div>
      )}

      {!cargando && error && (
        <div className="mt-8">
          <p className="text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => {
              setError("");
              setCargando(true);
              setIntento((n) => n + 1);
            }}
            className="mt-3 rounded-lg bg-sky-700 px-4 font-medium text-white active:bg-sky-800 disabled:bg-slate-300"
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && visibles.length === 0 && (
        <div className="mt-8">
          <p className="text-slate-600">Ninguna actividad con ese filtro.</p>
          <button
            type="button"
            onClick={() => router.replace("/ruta-2028")}
            className="mt-3 rounded-lg border border-slate-300 bg-white px-4 font-medium text-slate-800 active:bg-slate-100 disabled:bg-slate-100"
          >
            Quitar filtros
          </button>
        </div>
      )}

      {!cargando && !error && meses.map((mes) => {
        const delMes = visibles.filter((sesion) => sesion.mes === mes);
        let fasePrevia = "";
        return (
          <section key={mes} className="mt-8">
            <h2 className="text-xl font-bold text-slate-800">{mes}</h2>
            <ul className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
              {delMes.map((sesion) => {
                const nuevaFase = Boolean(sesion.fase && sesion.fase !== fasePrevia);
                if (sesion.fase) fasePrevia = sesion.fase;
                return (
                  <li key={sesion.id} className="border-t border-slate-200 first:border-t-0">
                    <Link href={`/ruta-2028/sesion/${sesion.id}`} className="block px-4 py-3">
                      {nuevaFase && <span className="block text-sm text-slate-500">{sesion.fase}</span>}
                      <span className="block font-medium text-slate-800">
                        {sesion.numero ? `Sesión ${sesion.numero}. ` : ""}
                        {sesion.tema}
                      </span>
                      <span className="mt-1 flex flex-wrap gap-x-3 text-sm text-slate-600">
                        <span>{etiquetaTipo(sesion.tipo)}</span>
                        <span>{etiquetaEstado(sesion.estado)}</span>
                        {sesion.fecha ? <span>{fechaLegible(sesion.fecha)}</span> : null}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

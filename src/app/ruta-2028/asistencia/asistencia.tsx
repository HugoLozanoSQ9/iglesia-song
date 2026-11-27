"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { loginRuta, rutaFetch } from "@/lib/ruta-cliente";
import { JovenRuta, MarcaAsistencia, SesionRuta, textoPorcentaje, tituloSesion } from "@/lib/ruta-tipos";

const CAMPO = "mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3";
const BOTON = "rounded-lg bg-sky-700 px-4 font-medium text-white active:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-600";

export default function Asistencia() {
  const router = useRouter();
  const params = useSearchParams();
  const sesionId = params.get("sesion") || "";
  const jovenId = params.get("joven") || "";
  const [sesiones, setSesiones] = useState<SesionRuta[]>([]);
  const [origen, setOrigen] = useState("");
  const [jovenes, setJovenes] = useState<JovenRuta[]>([]);
  const [presentes, setPresentes] = useState<Record<string, boolean>>({});
  const [sesionCargada, setSesionCargada] = useState("");
  const [historial, setHistorial] = useState<MarcaAsistencia[]>([]);
  const [historialJoven, setHistorialJoven] = useState("");
  const [tomadas, setTomadas] = useState(0);
  const [cuentaPresentes, setCuentaPresentes] = useState(0);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vivo = true;
    Promise.all([rutaFetch("/api/ruta/sesiones"), rutaFetch("/api/ruta/jovenes")])
      .then(async ([resSesiones, resJovenes]) => {
        if (resSesiones.status === 401 || resJovenes.status === 401) {
          const regreso = new URLSearchParams();
          if (sesionId) regreso.set("sesion", sesionId);
          if (jovenId) regreso.set("joven", jovenId);
          const consulta = regreso.toString();
          router.replace(loginRuta(consulta ? `/ruta-2028/asistencia?${consulta}` : "/ruta-2028/asistencia"));
          return;
        }
        const cuerpoSesiones = await resSesiones.json();
        const cuerpoJovenes = await resJovenes.json();
        if (!vivo) return;
        if (!resJovenes.ok) {
          setError(cuerpoJovenes.error || "No se pudo cargar la asistencia.");
          setCargando(false);
          return;
        }
        if (!resSesiones.ok) {
          setError(cuerpoSesiones.error || "No se pudo cargar la asistencia.");
          setCargando(false);
          return;
        }
        setSesiones(cuerpoSesiones.sesiones || []);
        setOrigen(cuerpoSesiones.origen || "");
        setJovenes(cuerpoJovenes.jovenes || []);
        setError("");
        setCargando(false);
      })
      .catch(() => {
        if (!vivo) return;
        setError("No se pudo cargar la asistencia.");
        setCargando(false);
      });
    return () => {
      vivo = false;
    };
  }, [router, intento, sesionId, jovenId]);

  useEffect(() => {
    if (!sesionId) return;
    let vivo = true;
    rutaFetch(`/api/ruta/asistencia?sesion=${encodeURIComponent(sesionId)}`)
      .then(async (res) => {
        if (res.status === 401) {
          router.replace(loginRuta(`/ruta-2028/asistencia?sesion=${encodeURIComponent(sesionId)}`));
          return;
        }
        const body = await res.json();
        if (!vivo) return;
        if (!res.ok) {
          setError(body.error || "No se pudo cargar el pase.");
          setSesionCargada(sesionId);
          return;
        }
        const mapa: Record<string, boolean> = {};
        for (const marca of (body.marcas || []) as MarcaAsistencia[]) mapa[marca.joven_id] = Boolean(marca.presente);
        setPresentes(mapa);
        setSesionCargada(sesionId);
        setError("");
      })
      .catch(() => {
        if (!vivo) return;
        setError("No se pudo cargar el pase.");
        setSesionCargada(sesionId);
      });
    return () => {
      vivo = false;
    };
  }, [router, sesionId, intento]);

  useEffect(() => {
    if (!jovenId) return;
    let vivo = true;
    rutaFetch(`/api/ruta/asistencia?joven=${encodeURIComponent(jovenId)}`)
      .then(async (res) => {
        if (res.status === 401) {
          router.replace(loginRuta(`/ruta-2028/asistencia?joven=${encodeURIComponent(jovenId)}`));
          return;
        }
        const body = await res.json();
        if (!vivo) return;
        if (!res.ok) {
          setError(body.error || "No se pudo cargar el historial.");
          setHistorialJoven(jovenId);
          return;
        }
        setHistorial(body.marcas || []);
        setTomadas(body.tomadas || 0);
        setCuentaPresentes(body.presentes || 0);
        setHistorialJoven(jovenId);
      })
      .catch(() => {
        if (!vivo) return;
        setError("No se pudo cargar el historial.");
        setHistorialJoven(jovenId);
      });
    return () => {
      vivo = false;
    };
  }, [router, jovenId, intento]);

  function poner(clave: string, valor: string) {
    const siguientes = new URLSearchParams(params.toString());
    if (valor) siguientes.set(clave, valor);
    else siguientes.delete(clave);
    const consulta = siguientes.toString();
    router.replace(consulta ? `/ruta-2028/asistencia?${consulta}` : "/ruta-2028/asistencia");
  }

  const enPase = jovenes.filter((joven) => joven.activo || Object.prototype.hasOwnProperty.call(presentes, joven.id));
  const puedeGuardar = origen === "supabase" && sesionId !== "" && sesionCargada === sesionId && enPase.length > 0;

  async function guardar() {
    setOcupado(true);
    setAviso("");
    setError("");
    const res = await rutaFetch("/api/ruta/asistencia", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sesion_id: sesionId,
        marcas: enPase.map((joven) => ({ joven_id: joven.id, presente: Boolean(presentes[joven.id]) })),
      }),
    });
    if (res.status === 401) {
      router.replace(loginRuta(`/ruta-2028/asistencia?sesion=${encodeURIComponent(sesionId)}`));
      return;
    }
    const body = await res.json().catch(() => ({}));
    setOcupado(false);
    if (!res.ok) {
      setError(body.error || "No se pudo guardar el pase.");
      return;
    }
    setAviso("Pase guardado.");
    if (jovenId) setIntento((n) => n + 1);
  }

  const porId = new Map(sesiones.map((sesion) => [sesion.id, sesion]));

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-slate-800">Asistencia</h1>
      <p className="mt-3 max-w-3xl text-slate-600">
        El porcentaje cuenta los pases donde quedó registrado, no las actividades que aún no se pasan lista.
      </p>

      {cargando && (
        <div className="mt-8 space-y-3">
          <p className="text-slate-600">Cargando la asistencia…</p>
          <div className="h-16 rounded-lg bg-slate-200" />
          <div className="h-16 rounded-lg bg-slate-200" />
        </div>
      )}

      {!cargando && error && jovenes.length === 0 && (
        <div className="mt-8">
          <p className="text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => {
              setError("");
              setCargando(true);
              setIntento((n) => n + 1);
            }}
            className={`mt-3 ${BOTON}`}
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && jovenes.length >= 0 && !(error && jovenes.length === 0) && (
        <>
          {origen === "archivo" && (
            <p className="mt-3 max-w-3xl text-sm text-slate-600">
              El plan sale del archivo local. El pase se guarda cuando las actividades están en la base.
            </p>
          )}
          {error && <p className="mt-3 text-red-700">{error}</p>}
          {aviso && <p className="mt-3 text-slate-700">{aviso}</p>}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-slate-700">
              Actividad
              <select value={sesionId} onChange={(event) => poner("sesion", event.target.value)} className={CAMPO}>
                <option value="">Elige una actividad</option>
                {sesiones.map((sesion) => (
                  <option key={sesion.id} value={sesion.id}>
                    {tituloSesion(sesion)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm text-slate-700">
              Historial de
              <select value={jovenId} onChange={(event) => poner("joven", event.target.value)} className={CAMPO}>
                <option value="">Elige un joven</option>
                {jovenes.map((joven) => (
                  <option key={joven.id} value={joven.id}>
                    {joven.nombre}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {jovenes.length === 0 && <p className="mt-6 text-slate-600">Aún no hay jóvenes.</p>}

          {sesionId && sesionCargada !== sesionId && <p className="mt-6 text-slate-600">Cargando el pase…</p>}

          {sesionId && sesionCargada === sesionId && enPase.length === 0 && (
            <p className="mt-6 text-slate-600">Aún no hay jóvenes activos para este pase.</p>
          )}

          {sesionId && sesionCargada === sesionId && enPase.length > 0 && (
            <form
              className="mt-6"
              onSubmit={(event) => {
                event.preventDefault();
                void guardar();
              }}
            >
              <ul className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                {enPase.map((joven) => (
                  <li key={joven.id} className="border-t border-slate-200 first:border-t-0">
                    <label className="flex min-h-11 items-center gap-3 px-4 py-2 text-slate-800">
                      <input
                        type="checkbox"
                        checked={Boolean(presentes[joven.id])}
                        onChange={(event) =>
                          setPresentes((prev) => ({ ...prev, [joven.id]: event.target.checked }))
                        }
                      />
                      <span>
                        {joven.nombre}
                        {joven.activo ? "" : " (inactivo)"}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <button type="submit" disabled={!puedeGuardar || ocupado} className={`mt-4 ${BOTON}`}>
                Guardar pase
              </button>
            </form>
          )}

          {jovenId && historialJoven !== jovenId && <p className="mt-8 text-slate-600">Cargando el historial…</p>}

          {jovenId && historialJoven === jovenId && (
            <section className="mt-8">
              <h2 className="text-xl font-bold text-slate-800">Historial</h2>
              <p className="mt-2 text-slate-700">{textoPorcentaje(cuentaPresentes, tomadas)}</p>
              {historial.length > 0 && (
                <ul className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
                  {historial.map((marca) => {
                    const sesion = porId.get(marca.sesion_id);
                    return (
                      <li key={`${marca.sesion_id}-${marca.joven_id}`} className="border-t border-slate-200 px-4 py-3 first:border-t-0">
                        <p className="font-medium text-slate-800">{sesion ? tituloSesion(sesion) : marca.sesion_id}</p>
                        <p className="text-sm text-slate-600">{marca.presente ? "Presente" : "Ausente"}</p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}

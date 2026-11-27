"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { loginRuta, rutaFetch } from "@/lib/ruta-cliente";
import {
  CompromisoRuta,
  ESTADOS_COMPROMISO,
  EstadoCompromiso,
  JovenRuta,
  SeguimientoRuta,
  SesionRuta,
  esEstadoCompromiso,
  etiquetaCompromiso,
  fechaHoraMexico,
  tituloSesion,
} from "@/lib/ruta-tipos";

const CAMPO = "mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3";
const BOTON = "rounded-lg bg-sky-700 px-4 font-medium text-white active:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-600";
const BOTON_SEC = "rounded-lg border border-slate-300 bg-white px-4 font-medium text-slate-800 active:bg-slate-100 disabled:bg-slate-100";

export default function Compromisos() {
  const router = useRouter();
  const params = useSearchParams();
  const jovenId = params.get("joven") || "";
  const [jovenes, setJovenes] = useState<JovenRuta[]>([]);
  const [sesiones, setSesiones] = useState<SesionRuta[]>([]);
  const [origen, setOrigen] = useState("");
  const [compromisos, setCompromisos] = useState<CompromisoRuta[]>([]);
  const [notas, setNotas] = useState<SeguimientoRuta[]>([]);
  const [jovenCargado, setJovenCargado] = useState("");
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<EstadoCompromiso>("pendiente");
  const [sesionId, setSesionId] = useState("");
  const [nota, setNota] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vivo = true;
    Promise.all([rutaFetch("/api/ruta/jovenes"), rutaFetch("/api/ruta/sesiones")])
      .then(async ([resJovenes, resSesiones]) => {
        if (resJovenes.status === 401 || resSesiones.status === 401) {
          const destino = jovenId ? `/ruta-2028/compromisos?joven=${encodeURIComponent(jovenId)}` : "/ruta-2028/compromisos";
          router.replace(loginRuta(destino));
          return;
        }
        const cuerpoJovenes = await resJovenes.json();
        const cuerpoSesiones = await resSesiones.json();
        if (!vivo) return;
        if (!resJovenes.ok) {
          setError(cuerpoJovenes.error || "No se pudieron cargar los compromisos.");
          setCargando(false);
          return;
        }
        if (!resSesiones.ok) {
          setError(cuerpoSesiones.error || "No se pudieron cargar los compromisos.");
          setCargando(false);
          return;
        }
        setJovenes(cuerpoJovenes.jovenes || []);
        setSesiones(cuerpoSesiones.sesiones || []);
        setOrigen(cuerpoSesiones.origen || "");
        setError("");
        setCargando(false);
      })
      .catch(() => {
        if (!vivo) return;
        setError("No se pudieron cargar los compromisos.");
        setCargando(false);
      });
    return () => {
      vivo = false;
    };
  }, [router, intento, jovenId]);

  useEffect(() => {
    if (!jovenId) return;
    let vivo = true;
    Promise.all([
      rutaFetch(`/api/ruta/compromisos?joven=${encodeURIComponent(jovenId)}`),
      rutaFetch(`/api/ruta/seguimiento?joven=${encodeURIComponent(jovenId)}`),
    ])
      .then(async ([resComp, resNotas]) => {
        if (resComp.status === 401 || resNotas.status === 401) {
          router.replace(loginRuta(`/ruta-2028/compromisos?joven=${encodeURIComponent(jovenId)}`));
          return;
        }
        const cuerpoComp = await resComp.json();
        const cuerpoNotas = await resNotas.json();
        if (!vivo) return;
        if (!resComp.ok || !resNotas.ok) {
          setError(cuerpoComp.error || cuerpoNotas.error || "No se pudo cargar el seguimiento.");
          setJovenCargado(jovenId);
          return;
        }
        setCompromisos(cuerpoComp.compromisos || []);
        setNotas(cuerpoNotas.notas || []);
        setJovenCargado(jovenId);
        setError("");
      })
      .catch(() => {
        if (!vivo) return;
        setError("No se pudo cargar el seguimiento.");
        setJovenCargado(jovenId);
      });
    return () => {
      vivo = false;
    };
  }, [router, jovenId, intento]);

  function elegirJoven(valor: string) {
    const siguientes = new URLSearchParams(params.toString());
    if (valor) siguientes.set("joven", valor);
    else siguientes.delete("joven");
    const consulta = siguientes.toString();
    router.replace(consulta ? `/ruta-2028/compromisos?${consulta}` : "/ruta-2028/compromisos");
    setTexto("");
    setNota("");
    setEstado("pendiente");
    setSesionId("");
    setAviso("");
  }

  async function agregarCompromiso(event: React.FormEvent) {
    event.preventDefault();
    setOcupado(true);
    setError("");
    setAviso("");
    const res = await rutaFetch("/api/ruta/compromisos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        joven_id: jovenId,
        texto,
        estado,
        sesion_id: origen === "supabase" && sesionId ? sesionId : null,
      }),
    });
    if (res.status === 401) {
      router.replace(loginRuta(`/ruta-2028/compromisos?joven=${encodeURIComponent(jovenId)}`));
      return;
    }
    const body = await res.json().catch(() => ({}));
    setOcupado(false);
    if (!res.ok) {
      setError(body.error || "No se pudo guardar el compromiso.");
      return;
    }
    setCompromisos((prev) => [body.compromiso as CompromisoRuta, ...prev]);
    setTexto("");
    setEstado("pendiente");
    setSesionId("");
    setAviso("Compromiso guardado.");
  }

  async function cambiarEstado(compromiso: CompromisoRuta, valor: string) {
    if (!esEstadoCompromiso(valor)) return;
    setOcupado(true);
    setError("");
    const res = await rutaFetch(`/api/ruta/compromisos/${compromiso.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: valor }),
    });
    if (res.status === 401) {
      router.replace(loginRuta(`/ruta-2028/compromisos?joven=${encodeURIComponent(jovenId)}`));
      return;
    }
    const body = await res.json().catch(() => ({}));
    setOcupado(false);
    if (!res.ok) {
      setError(body.error || "No se pudo actualizar el compromiso.");
      return;
    }
    const guardado = body.compromiso as CompromisoRuta;
    setCompromisos((prev) => prev.map((item) => (item.id === guardado.id ? guardado : item)));
  }

  async function eliminarCompromiso(compromiso: CompromisoRuta) {
    if (!window.confirm("¿Eliminar este compromiso?")) return;
    setOcupado(true);
    setError("");
    const res = await rutaFetch(`/api/ruta/compromisos/${compromiso.id}`, { method: "DELETE" });
    if (res.status === 401) {
      router.replace(loginRuta(`/ruta-2028/compromisos?joven=${encodeURIComponent(jovenId)}`));
      return;
    }
    const body = await res.json().catch(() => ({}));
    setOcupado(false);
    if (!res.ok) {
      setError(body.error || "No se pudo eliminar el compromiso.");
      return;
    }
    setCompromisos((prev) => prev.filter((item) => item.id !== compromiso.id));
    setAviso("Compromiso eliminado.");
  }

  async function agregarNota(event: React.FormEvent) {
    event.preventDefault();
    setOcupado(true);
    setError("");
    setAviso("");
    const res = await rutaFetch("/api/ruta/seguimiento", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ joven_id: jovenId, nota }),
    });
    if (res.status === 401) {
      router.replace(loginRuta(`/ruta-2028/compromisos?joven=${encodeURIComponent(jovenId)}`));
      return;
    }
    const body = await res.json().catch(() => ({}));
    setOcupado(false);
    if (!res.ok) {
      setError(body.error || "No se pudo guardar la nota.");
      return;
    }
    setNotas((prev) => [body.nota as SeguimientoRuta, ...prev]);
    setNota("");
    setAviso("Nota guardada.");
  }

  async function eliminarNota(notaId: string) {
    if (!window.confirm("¿Eliminar esta nota?")) return;
    setOcupado(true);
    setError("");
    const res = await rutaFetch(`/api/ruta/seguimiento/${notaId}`, { method: "DELETE" });
    if (res.status === 401) {
      router.replace(loginRuta(`/ruta-2028/compromisos?joven=${encodeURIComponent(jovenId)}`));
      return;
    }
    const body = await res.json().catch(() => ({}));
    setOcupado(false);
    if (!res.ok) {
      setError(body.error || "No se pudo eliminar la nota.");
      return;
    }
    setNotas((prev) => prev.filter((item) => item.id !== notaId));
    setAviso("Nota eliminada.");
  }

  const porId = new Map(sesiones.map((sesion) => [sesion.id, sesion]));
  const listo = Boolean(jovenId) && jovenCargado === jovenId;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-slate-800">Compromisos</h1>
      <p className="mt-3 max-w-3xl text-slate-600">
        Compromisos de la semana y notas de seguimiento de cada joven.
      </p>

      {cargando && (
        <div className="mt-8 space-y-3">
          <p className="text-slate-600">Cargando los compromisos…</p>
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

      {!cargando && !(error && jovenes.length === 0) && (
        <>
          {error && <p className="mt-3 text-red-700">{error}</p>}
          {aviso && <p className="mt-3 text-slate-700">{aviso}</p>}
          <label className="mt-6 block max-w-xl text-sm text-slate-700">
            Joven
            <select value={jovenId} onChange={(event) => elegirJoven(event.target.value)} className={CAMPO}>
              <option value="">Elige un joven</option>
              {jovenes.map((joven) => (
                <option key={joven.id} value={joven.id}>
                  {joven.nombre}{joven.activo ? "" : " (inactivo)"}
                </option>
              ))}
            </select>
          </label>

          {jovenes.length === 0 && <p className="mt-6 text-slate-600">Aún no hay jóvenes.</p>}
          {jovenes.length > 0 && !jovenId && (
            <p className="mt-6 text-slate-600">Elige un joven para ver sus compromisos.</p>
          )}
          {jovenId && !listo && <p className="mt-6 text-slate-600">Cargando el seguimiento…</p>}

          {listo && (
            <>
              <form onSubmit={agregarCompromiso} className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4">
                <h2 className="text-xl font-bold text-slate-800">Nuevo compromiso</h2>
                <label className="text-sm text-slate-700">
                  Compromiso
                  <textarea required value={texto} onChange={(event) => setTexto(event.target.value)} className="mt-1 block min-h-24 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-sm text-slate-700">
                    Estado
                    <select value={estado} onChange={(event) => {
                      if (esEstadoCompromiso(event.target.value)) setEstado(event.target.value);
                    }} className={CAMPO}>
                      {ESTADOS_COMPROMISO.map((item) => (
                        <option key={item} value={item}>{etiquetaCompromiso(item)}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-sm text-slate-700">
                    Actividad
                    <select
                      value={origen === "supabase" ? sesionId : ""}
                      disabled={origen !== "supabase"}
                      onChange={(event) => setSesionId(event.target.value)}
                      className={CAMPO}
                    >
                      <option value="">Sin actividad</option>
                      {sesiones.map((sesion) => (
                        <option key={sesion.id} value={sesion.id}>{tituloSesion(sesion)}</option>
                      ))}
                    </select>
                  </label>
                </div>
                {origen === "archivo" && (
                  <p className="text-sm text-slate-600">
                    La actividad se vincula cuando el plan está en la base. El compromiso se guarda igual.
                  </p>
                )}
                <button type="submit" disabled={ocupado} className={BOTON}>Guardar</button>
              </form>

              {compromisos.length === 0 && <p className="mt-6 text-slate-600">Aún no hay compromisos.</p>}
              {compromisos.length > 0 && (
                <ul className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white">
                  {compromisos.map((compromiso) => {
                    const sesion = compromiso.sesion_id ? porId.get(compromiso.sesion_id) : undefined;
                    return (
                      <li key={compromiso.id} className="grid gap-2 border-t border-slate-200 px-4 py-3 first:border-t-0">
                        <p className="font-medium text-slate-800">{compromiso.texto}</p>
                        <p className="text-sm text-slate-600">
                          {fechaHoraMexico(compromiso.creado_en)}
                          {sesion ? ` ${tituloSesion(sesion)}` : ""}
                        </p>
                        <div className="flex flex-wrap items-end gap-2">
                          <label className="text-sm text-slate-700">
                            Estado
                            <select
                              value={compromiso.estado}
                              disabled={ocupado}
                              onChange={(event) => cambiarEstado(compromiso, event.target.value)}
                              className={CAMPO}
                            >
                              {ESTADOS_COMPROMISO.map((item) => (
                                <option key={item} value={item}>{etiquetaCompromiso(item)}</option>
                              ))}
                            </select>
                          </label>
                          <button type="button" disabled={ocupado} onClick={() => eliminarCompromiso(compromiso)} className={BOTON_SEC}>
                            Eliminar
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              <form onSubmit={agregarNota} className="mt-8 grid gap-3 rounded-lg border border-slate-200 bg-white p-4">
                <h2 className="text-xl font-bold text-slate-800">Seguimiento</h2>
                <label className="text-sm text-slate-700">
                  Nota
                  <textarea required value={nota} onChange={(event) => setNota(event.target.value)} className="mt-1 block min-h-24 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
                </label>
                <button type="submit" disabled={ocupado} className={BOTON}>Agregar nota</button>
              </form>

              {notas.length === 0 && <p className="mt-6 text-slate-600">Aún no hay notas de seguimiento.</p>}
              {notas.length > 0 && (
                <ul className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
                  {notas.map((item) => (
                    <li key={item.id} className="border-t border-slate-200 px-4 py-3 first:border-t-0">
                      <p className="text-slate-800">{item.nota}</p>
                      <p className="mt-1 text-sm text-slate-600">{fechaHoraMexico(item.creado_en)}</p>
                      <button type="button" disabled={ocupado} onClick={() => eliminarNota(item.id)} className={`mt-2 ${BOTON_SEC}`}>
                        Eliminar
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

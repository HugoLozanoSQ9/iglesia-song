"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loginRuta, rutaFetch } from "@/lib/ruta-cliente";
import { CARGOS_SUGERIDOS, JovenRuta, SesionRuta, tituloSesion } from "@/lib/ruta-tipos";

const CAMPO = "mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3";
const BOTON = "rounded-lg bg-sky-700 px-4 font-medium text-white active:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-600";

export default function Cargos() {
  const router = useRouter();
  const [jovenes, setJovenes] = useState<JovenRuta[]>([]);
  const [sesiones, setSesiones] = useState<SesionRuta[]>([]);
  const [origen, setOrigen] = useState("");
  const [cargos, setCargos] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vivo = true;
    Promise.all([rutaFetch("/api/ruta/jovenes"), rutaFetch("/api/ruta/sesiones")])
      .then(async ([resJovenes, resSesiones]) => {
        if (resJovenes.status === 401 || resSesiones.status === 401) {
          router.replace(loginRuta("/ruta-2028/cargos"));
          return;
        }
        const cuerpoJovenes = await resJovenes.json();
        const cuerpoSesiones = await resSesiones.json();
        if (!vivo) return;
        if (!resJovenes.ok) {
          setError(cuerpoJovenes.error || "No se pudieron cargar los cargos.");
          setCargando(false);
          return;
        }
        if (!resSesiones.ok) {
          setError(cuerpoSesiones.error || "No se pudieron cargar los cargos.");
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
        setError("No se pudieron cargar los cargos.");
        setCargando(false);
      });
    return () => {
      vivo = false;
    };
  }, [router, intento]);

  async function guardarCargo(joven: JovenRuta) {
    const cargo = (cargos[joven.id] ?? joven.cargo ?? "").trim();
    setOcupado(joven.id);
    setError("");
    setAviso("");
    const res = await rutaFetch(`/api/ruta/jovenes/${joven.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cargo: cargo || null }),
    });
    if (res.status === 401) {
      router.replace(loginRuta("/ruta-2028/cargos"));
      return;
    }
    const body = await res.json().catch(() => ({}));
    setOcupado("");
    if (!res.ok) {
      setError(body.error || "No se pudo guardar el cargo.");
      return;
    }
    const guardado = body.joven as JovenRuta;
    setJovenes((prev) => prev.map((item) => (item.id === guardado.id ? guardado : item)));
    setCargos((prev) => {
      const siguiente = { ...prev };
      delete siguiente[joven.id];
      return siguiente;
    });
    setAviso("Cargo guardado.");
  }

  async function guardarResponsable(sesionId: string, valor: string) {
    setOcupado(sesionId);
    setError("");
    setAviso("");
    const res = await rutaFetch(`/api/ruta/sesiones/${sesionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ responsable_id: valor || null }),
    });
    if (res.status === 401) {
      router.replace(loginRuta("/ruta-2028/cargos"));
      return;
    }
    const body = await res.json().catch(() => ({}));
    setOcupado("");
    if (!res.ok) {
      setError(body.error || "No se pudo guardar el responsable.");
      return;
    }
    setSesiones((prev) => prev.map((sesion) => (
      sesion.id === sesionId ? { ...sesion, responsable_id: valor || null } : sesion
    )));
    setAviso("Responsable guardado.");
  }

  const meses: string[] = [];
  for (const sesion of sesiones) {
    if (!meses.includes(sesion.mes)) meses.push(sesion.mes);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-slate-800">Cargos</h1>
      <p className="mt-3 max-w-3xl text-slate-600">
        Asigna un cargo a cada joven y un responsable a cada actividad.
      </p>

      {cargando && (
        <div className="mt-8 space-y-3">
          <p className="text-slate-600">Cargando los cargos…</p>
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
          {origen === "archivo" && (
            <p className="mt-3 max-w-3xl text-sm text-slate-600">
              El plan sale del archivo local. El responsable se guarda cuando las actividades están en la base.
            </p>
          )}
          {error && <p className="mt-3 text-red-700">{error}</p>}
          {aviso && <p className="mt-3 text-slate-700">{aviso}</p>}

          <section className="mt-8">
            <h2 className="text-xl font-bold text-slate-800">Cargo del joven</h2>
            {jovenes.length === 0 && <p className="mt-3 text-slate-600">Aún no hay jóvenes.</p>}
            {jovenes.length > 0 && (
              <ul className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
                {jovenes.map((joven) => {
                  const valor = cargos[joven.id] ?? joven.cargo ?? "";
                  const igual = valor.trim() === (joven.cargo || "");
                  return (
                    <li key={joven.id} className="grid gap-2 border-t border-slate-200 px-4 py-3 first:border-t-0 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                      <p className="font-medium text-slate-800">
                        {joven.nombre}
                        {joven.activo ? "" : " (inactivo)"}
                      </p>
                      <label className="text-sm text-slate-700">
                        Cargo
                        <input
                          list="cargos-sugeridos"
                          value={valor}
                          onChange={(event) => setCargos((prev) => ({ ...prev, [joven.id]: event.target.value }))}
                          className={CAMPO}
                        />
                      </label>
                      <button
                        type="button"
                        disabled={igual || ocupado === joven.id}
                        onClick={() => guardarCargo(joven)}
                        className={BOTON}
                      >
                        Guardar
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <datalist id="cargos-sugeridos">
              {CARGOS_SUGERIDOS.map((cargo) => (
                <option key={cargo} value={cargo} />
              ))}
            </datalist>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-slate-800">Responsable de la actividad</h2>
            {meses.map((mes) => (
              <div key={mes} className="mt-4">
                <h3 className="font-medium text-slate-800">{mes}</h3>
                <ul className="mt-2 overflow-hidden rounded-lg border border-slate-200 bg-white">
                  {sesiones.filter((sesion) => sesion.mes === mes).map((sesion) => (
                    <li key={sesion.id} className="border-t border-slate-200 px-4 py-3 first:border-t-0">
                      <label className="text-sm text-slate-700">
                        {tituloSesion(sesion)}
                        <select
                          value={sesion.responsable_id || ""}
                          disabled={origen !== "supabase" || ocupado === sesion.id}
                          onChange={(event) => guardarResponsable(sesion.id, event.target.value)}
                          className={CAMPO}
                        >
                          <option value="">Sin responsable</option>
                          {jovenes.map((joven) => (
                            <option key={joven.id} value={joven.id}>
                              {joven.nombre}{joven.activo ? "" : " (inactivo)"}
                            </option>
                          ))}
                        </select>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}

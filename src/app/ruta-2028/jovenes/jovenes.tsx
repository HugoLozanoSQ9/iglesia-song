"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { loginRuta, rutaFetch } from "@/lib/ruta-cliente";
import { CARGOS_SUGERIDOS, fechaLegible, JovenRuta } from "@/lib/ruta-tipos";

const CAMPO = "mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3";
const BOTON = "rounded-lg bg-sky-700 px-4 font-medium text-white active:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-600";
const BOTON_SEC = "rounded-lg border border-slate-300 bg-white px-4 font-medium text-slate-800 active:bg-slate-100 disabled:bg-slate-100";

type Borrador = {
  nombre: string;
  fecha_nacimiento: string;
  contacto: string;
  fecha_ingreso: string;
  activo: boolean;
  cargo: string;
  notas: string;
};

const VACIO: Borrador = {
  nombre: "",
  fecha_nacimiento: "",
  contacto: "",
  fecha_ingreso: "",
  activo: true,
  cargo: "",
  notas: "",
};

function desdeJoven(joven: JovenRuta): Borrador {
  return {
    nombre: joven.nombre,
    fecha_nacimiento: joven.fecha_nacimiento || "",
    contacto: joven.contacto || "",
    fecha_ingreso: joven.fecha_ingreso || "",
    activo: joven.activo,
    cargo: joven.cargo || "",
    notas: joven.notas || "",
  };
}

export default function Jovenes() {
  const router = useRouter();
  const params = useSearchParams();
  const lista = params.get("lista") || "activos";
  const [jovenes, setJovenes] = useState<JovenRuta[]>([]);
  const [borrador, setBorrador] = useState<Borrador>(VACIO);
  const [editando, setEditando] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vivo = true;
    rutaFetch("/api/ruta/jovenes")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace(loginRuta("/ruta-2028/jovenes"));
          return;
        }
        const body = await res.json();
        if (!vivo) return;
        if (!res.ok) {
          setError(body.error || "No se pudo cargar la lista.");
          setCargando(false);
          return;
        }
        setJovenes(body.jovenes || []);
        setError("");
        setCargando(false);
      })
      .catch(() => {
        if (!vivo) return;
        setError("No se pudo cargar la lista.");
        setCargando(false);
      });
    return () => {
      vivo = false;
    };
  }, [router, intento]);

  function ponerLista(valor: string) {
    const siguientes = new URLSearchParams(params.toString());
    if (valor && valor !== "activos") siguientes.set("lista", valor);
    else siguientes.delete("lista");
    const consulta = siguientes.toString();
    router.replace(consulta ? `/ruta-2028/jovenes?${consulta}` : "/ruta-2028/jovenes");
  }

  function campo<K extends keyof Borrador>(clave: K, valor: Borrador[K]) {
    setBorrador((prev) => ({ ...prev, [clave]: valor }));
  }

  async function guardar(event: React.FormEvent) {
    event.preventDefault();
    setOcupado(true);
    setAviso("");
    setError("");
    const cuerpo = {
      nombre: borrador.nombre,
      fecha_nacimiento: borrador.fecha_nacimiento || null,
      contacto: borrador.contacto || null,
      fecha_ingreso: borrador.fecha_ingreso || null,
      activo: borrador.activo,
      cargo: borrador.cargo || null,
      notas: borrador.notas || null,
    };
    const res = await rutaFetch(editando ? `/api/ruta/jovenes/${editando}` : "/api/ruta/jovenes", {
      method: editando ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo),
    });
    if (res.status === 401) {
      router.replace(loginRuta("/ruta-2028/jovenes"));
      return;
    }
    const body = await res.json().catch(() => ({}));
    setOcupado(false);
    if (!res.ok) {
      setError(body.error || "No se pudo guardar.");
      return;
    }
    const joven = body.joven as JovenRuta;
    setJovenes((prev) =>
      [...prev.filter((item) => item.id !== joven.id), joven].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
    );
    setBorrador(VACIO);
    setEditando("");
    setAviso(editando ? "Cambios guardados." : "Joven agregado.");
  }

  async function eliminar(joven: JovenRuta) {
    if (!window.confirm(`¿Eliminar a ${joven.nombre}? Se borran también su asistencia, sus compromisos y su seguimiento.`)) {
      return;
    }
    setOcupado(true);
    setError("");
    const res = await rutaFetch(`/api/ruta/jovenes/${joven.id}`, { method: "DELETE" });
    if (res.status === 401) {
      router.replace(loginRuta("/ruta-2028/jovenes"));
      return;
    }
    const body = await res.json().catch(() => ({}));
    setOcupado(false);
    if (!res.ok) {
      setError(body.error || "No se pudo eliminar.");
      return;
    }
    setJovenes((prev) => prev.filter((item) => item.id !== joven.id));
    if (editando === joven.id) {
      setEditando("");
      setBorrador(VACIO);
    }
    setAviso("Joven eliminado.");
  }

  const visibles = jovenes.filter((joven) => {
    if (lista === "inactivos") return !joven.activo;
    if (lista === "todos") return true;
    return joven.activo;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-slate-800">Jóvenes</h1>
      <p className="mt-3 max-w-3xl text-slate-600">
        Nombre, contacto, ingreso y cargo de quienes participan en la ruta.
      </p>

      {cargando && (
        <div className="mt-8 space-y-3">
          <p className="text-slate-600">Cargando los jóvenes…</p>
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

      {!cargando && (jovenes.length > 0 || !error) && (
        <>
          <form id="ficha" onSubmit={guardar} className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="text-xl font-bold text-slate-800">{editando ? "Editar joven" : "Nuevo joven"}</h2>
            {error && <p className="text-red-700">{error}</p>}
            {aviso && <p className="text-slate-700">{aviso}</p>}
            <label className="text-sm text-slate-700">
              Nombre
              <input required value={borrador.nombre} onChange={(event) => campo("nombre", event.target.value)} className={CAMPO} />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm text-slate-700">
                Fecha de nacimiento
                <input type="date" value={borrador.fecha_nacimiento} onChange={(event) => campo("fecha_nacimiento", event.target.value)} className={CAMPO} />
              </label>
              <label className="text-sm text-slate-700">
                Fecha de ingreso
                <input type="date" value={borrador.fecha_ingreso} onChange={(event) => campo("fecha_ingreso", event.target.value)} className={CAMPO} />
              </label>
            </div>
            <label className="text-sm text-slate-700">
              Contacto
              <input value={borrador.contacto} onChange={(event) => campo("contacto", event.target.value)} className={CAMPO} />
            </label>
            <label className="text-sm text-slate-700">
              Cargo
              <input list="cargos-sugeridos" value={borrador.cargo} onChange={(event) => campo("cargo", event.target.value)} className={CAMPO} />
            </label>
            <datalist id="cargos-sugeridos">
              {CARGOS_SUGERIDOS.map((cargo) => (
                <option key={cargo} value={cargo} />
              ))}
            </datalist>
            <label className="text-sm text-slate-700">
              Notas
              <textarea value={borrador.notas} onChange={(event) => campo("notas", event.target.value)} className="mt-1 block min-h-24 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
            </label>
            <label className="flex min-h-11 items-center gap-3 text-slate-800">
              <input type="checkbox" checked={borrador.activo} onChange={(event) => campo("activo", event.target.checked)} />
              Activo
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={ocupado} className={BOTON}>
                Guardar
              </button>
              {editando && (
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => {
                    setEditando("");
                    setBorrador(VACIO);
                  }}
                  className={BOTON_SEC}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <label className="mt-6 block max-w-xs text-sm text-slate-700">
            Lista
            <select value={lista} onChange={(event) => ponerLista(event.target.value)} className={CAMPO}>
              <option value="activos">Activos</option>
              <option value="inactivos">Inactivos</option>
              <option value="todos">Todos</option>
            </select>
          </label>

          {visibles.length === 0 && (
            <div className="mt-6">
              <p className="text-slate-600">
                {jovenes.length === 0 ? "Aún no hay jóvenes." : "Ningún joven con ese filtro."}
              </p>
              {jovenes.length > 0 && (
                <button type="button" onClick={() => ponerLista("todos")} className={`mt-3 ${BOTON_SEC}`}>
                  Ver todos
                </button>
              )}
            </div>
          )}

          {visibles.length > 0 && (
            <ul className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white">
              {visibles.map((joven) => (
                <li key={joven.id} className="border-t border-slate-200 px-4 py-3 first:border-t-0">
                  <p className="font-medium text-slate-800">{joven.nombre}</p>
                  <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-slate-600">
                    <span>{joven.activo ? "Activo" : "Inactivo"}</span>
                    {joven.cargo ? <span>{joven.cargo}</span> : null}
                    {joven.contacto ? <span>{joven.contacto}</span> : null}
                    {joven.fecha_ingreso ? <span>Ingreso {fechaLegible(joven.fecha_ingreso)}</span> : null}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={BOTON_SEC}
                      onClick={() => {
                        setEditando(joven.id);
                        setBorrador(desdeJoven(joven));
                        setAviso("");
                        document.getElementById("ficha")?.scrollIntoView();
                      }}
                    >
                      Editar
                    </button>
                    <Link href={`/ruta-2028/asistencia?joven=${joven.id}`} className={`${BOTON_SEC} inline-flex items-center`}>
                      Asistencia
                    </Link>
                    <Link href={`/ruta-2028/compromisos?joven=${joven.id}`} className={`${BOTON_SEC} inline-flex items-center`}>
                      Compromisos
                    </Link>
                    <button type="button" disabled={ocupado} onClick={() => eliminar(joven)} className={BOTON_SEC}>
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

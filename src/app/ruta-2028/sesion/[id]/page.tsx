"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import MdSimple from "@/components/MdSimple";
import { loginRuta, rutaFetch } from "@/lib/ruta-cliente";
import {
  ESTADOS_RUTA,
  EstadoRuta,
  SesionRuta,
  etiquetaEstado,
  etiquetaTipo,
  fechaLegible,
  urlHttp,
} from "@/lib/ruta-tipos";

type Detalle = {
  sesion: SesionRuta;
  origen: "supabase" | "archivo";
  temaTexto: string | null;
  materialTexto: string | null;
};

export default function SesionPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const [detalle, setDetalle] = useState<Detalle | null>(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [estado, setEstado] = useState<EstadoRuta>("pendiente");
  const [fecha, setFecha] = useState("");
  const [notas, setNotas] = useState("");

  useEffect(() => {
    let vivo = true;
    rutaFetch(`/api/ruta/sesiones/${id}`)
      .then(async (res) => {
        const aqui = `/ruta-2028/sesion/${id}`;
        if (res.status === 401) {
          router.replace(loginRuta(aqui));
          return;
        }
        const body = await res.json();
        if (!vivo) return;
        if (!res.ok) {
          setError(body.error || "No se pudo abrir la actividad.");
          setCargando(false);
          return;
        }
        setDetalle(body);
        setEstado(body.sesion.estado);
        setFecha(body.sesion.fecha || "");
        setNotas(body.sesion.notas || "");
        setCargando(false);
      })
      .catch(() => {
        if (!vivo) return;
        setError("No se pudo abrir la actividad.");
        setCargando(false);
      });
    return () => {
      vivo = false;
    };
  }, [id, router]);

  async function guardar(event: FormEvent) {
    event.preventDefault();
    setAviso("");
    setGuardando(true);
    try {
      const res = await rutaFetch(`/api/ruta/sesiones/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          estado,
          fecha: fecha || null,
          notas: notas.trim() ? notas.trim() : null,
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        setAviso(body.error || "No se pudo guardar.");
        return;
      }
      setDetalle((actual) => (actual ? { ...actual, sesion: { ...actual.sesion, ...body.sesion } } : actual));
      setAviso("Cambios guardados.");
    } catch {
      setAviso("No se pudo guardar.");
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return <p className="max-w-6xl mx-auto px-4 py-8 text-slate-600">Cargando la actividad…</p>;
  }
  if (error || !detalle) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <p className="text-red-700">{error || "No encontré esa actividad."}</p>
        <Link href="/ruta-2028" className="mt-4 inline-flex items-center text-sky-700 underline">
          Volver al calendario
        </Link>
      </div>
    );
  }

  const { sesion, origen, temaTexto, materialTexto } = detalle;
  const temaUrl = urlHttp(sesion.tema_url);
  const materialUrl = urlHttp(sesion.material_url);
  const puedeGuardar = origen === "supabase";

  return (
    <article className="max-w-6xl mx-auto px-4 py-6">
      <Link href="/ruta-2028" className="text-sm text-sky-700 underline">
        Volver al calendario
      </Link>
      <h1 className="mt-3 text-3xl font-bold text-slate-800">{sesion.tema}</h1>
      <p className="mt-2 text-slate-600">
        {sesion.mes}
        {sesion.numero ? `, sesión ${sesion.numero}` : ""}
        {sesion.fase ? `. ${sesion.fase}` : ""}
      </p>
      <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-slate-600">
        <span>{etiquetaTipo(sesion.tipo)}</span>
        <span>{etiquetaEstado(sesion.estado)}</span>
        <span>{sesion.fecha ? fechaLegible(sesion.fecha) : "Sin fecha"}</span>
      </p>
      <p className="mt-4 max-w-3xl text-sm text-slate-600">
        Las actividades son orientativas. Pueden recorrerse, ajustarse o no llevarse a cabo según el calendario de la Iglesia.
      </p>

      {sesion.objetivo && (
        <p className="mt-6 max-w-3xl text-slate-800">
          <span className="font-medium">Objetivo. </span>
          {sesion.objetivo}
        </p>
      )}
      {sesion.actividad && (
        <p className="mt-2 max-w-3xl text-slate-800">
          <span className="font-medium">Actividad. </span>
          {sesion.actividad}
        </p>
      )}
      {sesion.cita && (
        <p className="mt-2 max-w-3xl text-slate-800">
          <span className="font-medium">Cita. </span>
          {sesion.cita}
        </p>
      )}
      {sesion.responsable_texto && (
        <p className="mt-2 text-slate-800">
          <span className="font-medium">Responsable. </span>
          {sesion.responsable_texto}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        {temaUrl && (
          <a href={temaUrl} target="_blank" rel="noreferrer" className="text-sky-700 underline">
            Tema en Drive
          </a>
        )}
        {materialUrl && (
          <a href={materialUrl} target="_blank" rel="noreferrer" className="text-sky-700 underline">
            Material en Drive
          </a>
        )}
      </div>

      <form onSubmit={guardar} className="mt-8 grid max-w-xl gap-3">
        <h2 className="text-lg font-bold text-slate-800">Seguimiento de la actividad</h2>
        {!puedeGuardar && (
          <p className="text-sm text-slate-600">
            Sin la base conectada estos campos no se guardan. Aplica la migración, corre el seed y define la llave de servicio en el servidor.
          </p>
        )}
        <label className="text-sm text-slate-700">
          Estado
          <select
            value={estado}
            onChange={(event) => setEstado(event.target.value as EstadoRuta)}
            disabled={!puedeGuardar}
            className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 disabled:bg-slate-100"
          >
            {ESTADOS_RUTA.map((item) => (
              <option key={item} value={item}>
                {etiquetaEstado(item)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-700">
          Fecha, si ya está acordada
          <input
            type="date"
            value={fecha}
            onChange={(event) => setFecha(event.target.value)}
            disabled={!puedeGuardar}
            className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 disabled:bg-slate-100"
          />
        </label>
        <label className="text-sm text-slate-700">
          Notas
          <textarea
            value={notas}
            onChange={(event) => setNotas(event.target.value)}
            disabled={!puedeGuardar}
            rows={4}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 disabled:bg-slate-100"
          />
        </label>
        {puedeGuardar && (
          <button
            type="submit"
            disabled={guardando}
            className="rounded-lg bg-sky-700 px-4 font-medium text-white disabled:bg-slate-300"
          >
            {guardando ? "Guardando…" : "Guardar"}
          </button>
        )}
        {aviso && <p className="text-sm text-slate-700">{aviso}</p>}
      </form>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-bold text-slate-800">Plan de la sesión</h2>
        <div className="mt-3">
          {temaTexto ? <MdSimple texto={temaTexto} /> : <p className="text-slate-600">Esta actividad no tiene plan escrito.</p>}
        </div>
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-bold text-slate-800">Material de apoyo</h2>
        <div className="mt-3">
          {materialTexto ? (
            <MdSimple texto={materialTexto} />
          ) : (
            <p className="text-slate-600">Esta actividad no tiene material escrito.</p>
          )}
        </div>
      </section>
    </article>
  );
}

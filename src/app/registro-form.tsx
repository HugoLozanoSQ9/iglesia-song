"use client";

import { FormEvent, useState } from "react";
import { edadCumplida } from "@/lib/ruta-tipos";

const GRUPO = "https://chat.whatsapp.com/EZ25Kxa3haWIi32bqoA8l4?s=cl&p=a&iam=2";
const CAMPO = "mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-900";

function hoyLocal(): string {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}

export default function RegistroForm() {
  const [nombre, setNombre] = useState("");
  const [nacimiento, setNacimiento] = useState("");
  const [tema, setTema] = useState("");
  const [sitio, setSitio] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function enviar(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!sitio.trim()) {
      const edad = nacimiento ? edadCumplida(nacimiento, hoyLocal()) : null;
      if (edad === null || edad < 17 || edad > 29) {
        setError("El grupo es para jóvenes de 17 a 29 años.");
        return;
      }
      if (!tema.trim()) {
        setError("Escribe un tema que te guste.");
        return;
      }
    }
    setOcupado(true);
    const res = await fetch("/api/ruta/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre,
        fecha_nacimiento: nacimiento || null,
        tema,
        sitio,
      }),
    });
    const body = await res.json().catch(() => ({}));
    setOcupado(false);
    if (!res.ok) {
      setError(body.error || "No se pudo guardar. Intenta de nuevo.");
      return;
    }
    if (sitio.trim()) return;
    window.location.assign(GRUPO);
  }

  return (
    <form onSubmit={enviar} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" noValidate>
      <h2 className="text-2xl font-semibold text-slate-800">Apúntate</h2>
      <p className="mt-1 text-slate-600">De 17 a 29 años. Sin cuenta y sin contraseña.</p>

      <div className="h-0 overflow-hidden" aria-hidden="true">
        <label>
          Sitio web
          <input value={sitio} onChange={(e) => setSitio(e.target.value)} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="mt-5 block text-slate-800">
        Nombre
        <input
          required
          name="nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          autoComplete="name"
          className={CAMPO}
        />
      </label>
      <label className="mt-4 block text-slate-800">
        Fecha de nacimiento
        <input
          required
          name="nacimiento"
          type="date"
          value={nacimiento}
          onChange={(e) => setNacimiento(e.target.value)}
          autoComplete="bday"
          className={CAMPO}
        />
      </label>
      <label className="mt-4 block text-slate-800">
        Tema que te guste
        <input
          required
          name="tema"
          value={tema}
          onChange={(e) => setTema(e.target.value)}
          className={CAMPO}
        />
      </label>

      {error && (
        <p role="alert" className="mt-4 text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={ocupado}
        className="mt-6 w-full rounded-lg bg-sky-700 px-4 font-medium text-white disabled:bg-slate-300 disabled:text-slate-600"
      >
        {ocupado ? "Guardando…" : "Quiero entrar"}
      </button>
    </form>
  );
}

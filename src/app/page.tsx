/* Hallmark · shape: app screen · genre: editorial · theme: cancionero (locked) · v2.0.0
 * critique: puerta corta en el mismo slate y sky del cancionero
 * waive: los colores siguen en globals.css; el plan aprobado no abre otro tema
 */

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pastoral Juvenil, Ruta 2028",
  description: "Ruta 2028 en la Capilla de San Juan Bosco, para jóvenes de 17 a 29 años.",
};

export default function Portada() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <h1 className="text-3xl md:text-5xl font-bold text-slate-800">Pastoral Juvenil</h1>
      <p className="mt-3 max-w-2xl text-lg md:text-xl text-slate-600">
        Ruta 2028 en la Capilla de San Juan Bosco.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/ruta-2028"
          className="inline-flex items-center justify-center rounded-lg bg-sky-700 px-4 font-medium text-white"
        >
          Entrar a la ruta
        </Link>
        <Link
          href="/cantos"
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 font-medium text-slate-800"
        >
          Iglesia Song
        </Link>
      </div>
      <p className="mt-8 max-w-2xl text-sm text-slate-600">
        El nombre viene de Mateo 28,19-20. Sábados de 10:00 a 12:00 en la capilla.
      </p>
    </div>
  );
}

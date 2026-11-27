/* Hallmark · shape: letter · genre: editorial · theme: cancionero (locked) · v2.0.0
 * critique: puerta de la capilla, el sábado real como firma, dos salidas
 * waive: los colores siguen en Tailwind (slate, sky); el cancionero comparte esa hoja
 * waive: sin foto de la capilla; el horario ocupa el lugar de la imagen
 */

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pastoral Juvenil, Ruta 2028",
  description: "Ruta 2028 en la Capilla de San Juan Bosco, para jóvenes de 17 a 29 años. Sábados de 10:00 a 12:00.",
};

const SABADO = [
  ["10:00", "Bienvenida y oración"],
  ["10:10", "Rompehielos"],
  ["10:25", "Mesa de diálogo"],
  ["11:05", "Aporte formativo"],
  ["11:25", "Compromiso de la semana"],
  ["11:45", "Oración final y avisos"],
];

export default function Portada() {
  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col px-4 py-6 md:py-8">
      <nav className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="font-medium text-slate-800">
          Capilla de San Juan Bosco
        </Link>
        <div className="flex gap-2">
          <Link href="/cantos" className="rounded-lg px-3 py-2 text-slate-600">
            Cantos
          </Link>
          <Link href="/ruta-2028" className="rounded-lg px-3 py-2 text-slate-600">
            Ruta 2028
          </Link>
        </div>
      </nav>

      <header className="max-w-2xl pt-14 md:pt-20">
        <h1 className="text-4xl font-bold text-slate-800 md:text-5xl">Pastoral Juvenil</h1>
        <p className="mt-3 text-lg text-slate-600 md:text-xl">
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
      </header>

      <section className="mt-14 max-w-2xl">
        <h2 className="text-xl font-bold text-slate-800">El sábado</h2>
        <p className="mt-2 text-slate-600">
          Jóvenes de 17 a 29 años. El nombre viene de Mateo 28,19-20.
        </p>
        <table className="mt-6 w-full text-left">
          <caption className="sr-only">Horario de la sesión del sábado</caption>
          <thead>
            <tr className="border-b border-slate-200 text-slate-600">
              <th scope="col" className="py-2 pr-4 font-normal">
                Hora
              </th>
              <th scope="col" className="py-2 font-normal">
                Momento
              </th>
            </tr>
          </thead>
          <tbody>
            {SABADO.map(([hora, momento]) => (
              <tr key={hora} className="border-b border-slate-200">
                <td className="py-2 pr-4 text-slate-800">{hora}</td>
                <td className="py-2 text-slate-800">{momento}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-sm text-slate-600">
          Sábados de 10:00 a 12:00 en la capilla, salvo que la comunidad acuerde otra hora. Las actividades pueden recorrerse.
        </p>
      </section>

      <footer className="mt-16 border-t border-slate-200 py-6 text-sm text-slate-600">
        Capilla de San Juan Bosco
      </footer>
    </div>
  );
}

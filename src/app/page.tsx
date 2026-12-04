import type { Metadata } from "next";
import PortadaNav from "./portada-nav";
import RegistroForm from "./registro-form";

export const metadata: Metadata = {
  title: "Aprendamos a servir · Ruta 2028",
  description:
    "Pastoral Juvenil Ruta 2028 en la Capilla de San Juan Bosco. Jóvenes de 17 a 29 años. Apúntate sin cuenta.",
};

const VERSICULO =
  "El Hijo del hombre no ha venido a ser servido, sino a servir y a dar su vida como rescate por muchos.";

export default function Portada() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-5 md:px-8">
      <PortadaNav />

      <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:py-6">
        <header className="min-w-0 max-w-[40rem]">
          <h1 className="text-4xl font-bold leading-none text-balance text-slate-800 md:text-6xl">
            Aprendamos a servir
          </h1>
          <p className="mt-6 max-w-[38rem] text-xl leading-snug text-slate-600 md:text-2xl">{VERSICULO}</p>
          <p className="mt-3 text-slate-600">Mateo 20,28 · Capilla de San Juan Bosco</p>
        </header>
        <RegistroForm />
      </div>

      <footer className="flex flex-wrap justify-between gap-2 border-t border-slate-200 py-4 text-sm text-slate-600">
        <span>Sábados en la capilla</span>
        <span>Jóvenes de 17 a 29 años</span>
      </footer>
    </div>
  );
}

import { Suspense } from "react";
import Calendario from "./calendario";

export default function RutaPage() {
  return (
    <Suspense fallback={<p className="max-w-6xl mx-auto px-4 py-8 text-slate-600">Cargando el calendario…</p>}>
      <Calendario />
    </Suspense>
  );
}

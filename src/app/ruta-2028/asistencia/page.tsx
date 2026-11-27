import { Suspense } from "react";
import Asistencia from "./asistencia";

export default function Page() {
  return (
    <Suspense fallback={<p className="max-w-6xl mx-auto px-4 py-8 text-slate-600">Cargando la asistencia…</p>}>
      <Asistencia />
    </Suspense>
  );
}

import { Suspense } from "react";
import Cargos from "./cargos";

export default function Page() {
  return (
    <Suspense fallback={<p className="max-w-6xl mx-auto px-4 py-8 text-slate-600">Cargando los cargos…</p>}>
      <Cargos />
    </Suspense>
  );
}

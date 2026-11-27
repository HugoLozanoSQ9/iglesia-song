import { Suspense } from "react";
import Jovenes from "./jovenes";

export default function Page() {
  return (
    <Suspense fallback={<p className="max-w-6xl mx-auto px-4 py-8 text-slate-600">Cargando los jóvenes…</p>}>
      <Jovenes />
    </Suspense>
  );
}

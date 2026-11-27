import { Suspense } from "react";
import RutaShell from "./shell";

export default function RutaLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="max-w-6xl mx-auto px-4 py-8 text-slate-600">Cargando la ruta…</p>}>
      <RutaShell>{children}</RutaShell>
    </Suspense>
  );
}

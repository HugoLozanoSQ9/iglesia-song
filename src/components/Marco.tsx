"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";

export default function Marco({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const portada = pathname === "/";

  return (
    <>
      {portada ? null : (
        <Suspense fallback={<header className="h-14 border-b border-slate-200 bg-white" />}>
          <Header />
        </Suspense>
      )}
      <main className="flex-1">{children}</main>
      {portada ? null : (
        <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-400">
          Capilla de San Juan Bosco
        </footer>
      )}
    </>
  );
}

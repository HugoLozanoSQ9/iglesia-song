import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

function mismaClave(enviada: string, esperada: string): boolean {
  const a = Buffer.from(enviada);
  const b = Buffer.from(esperada);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function claveEsperada(): string {
  return process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "iglesia2026";
}

export function adminAutorizado(req: NextRequest): boolean {
  const enviada = req.headers.get("x-admin-key") || "";
  if (!enviada) return false;
  return mismaClave(enviada, claveEsperada());
}

export function respuestaNoAutorizado() {
  return NextResponse.json({ error: "Entra de nuevo para continuar." }, { status: 401 });
}

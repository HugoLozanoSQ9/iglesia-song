import { NextRequest, NextResponse } from "next/server";
import { adminAutorizado, respuestaNoAutorizado } from "@/lib/ruta-auth";
import { cargarSesiones } from "@/lib/ruta-plan";

export async function GET(req: NextRequest) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  try {
    const { sesiones, origen } = await cargarSesiones();
    return NextResponse.json({ sesiones, origen });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo leer el calendario";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

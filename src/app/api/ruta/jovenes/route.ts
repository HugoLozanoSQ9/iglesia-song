import { NextRequest, NextResponse } from "next/server";
import { adminAutorizado, respuestaNoAutorizado } from "@/lib/ruta-auth";
import { SIN_SERVICIO, getRutaDb } from "@/lib/ruta-db";
import { leerJoven, normalizarJoven } from "@/lib/ruta-joven";
import { JovenRuta } from "@/lib/ruta-tipos";

export async function GET(req: NextRequest) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const { data, error } = await db.from("ruta_jovenes").select("*");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const jovenes = ((data || []) as JovenRuta[])
    .map(normalizarJoven)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  return NextResponse.json({ jovenes });
}

export async function POST(req: NextRequest) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "El cuerpo no es válido." }, { status: 400 });
  const leido = leerJoven(body, false);
  if ("error" in leido) return NextResponse.json({ error: leido.error }, { status: 400 });
  const { data, error } = await db.from("ruta_jovenes").insert(leido.cambios).select("*").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ joven: normalizarJoven(data as JovenRuta) }, { status: 201 });
}

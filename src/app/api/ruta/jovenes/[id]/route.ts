import { NextRequest, NextResponse } from "next/server";
import { adminAutorizado, respuestaNoAutorizado } from "@/lib/ruta-auth";
import { SIN_SERVICIO, getRutaDb } from "@/lib/ruta-db";
import { leerJoven, normalizarJoven } from "@/lib/ruta-joven";
import { esUuid, JovenRuta } from "@/lib/ruta-tipos";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const { id } = await ctx.params;
  if (!esUuid(id)) return NextResponse.json({ error: "Ese joven no existe." }, { status: 404 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "El cuerpo no es válido." }, { status: 400 });
  const leido = leerJoven(body, true);
  if ("error" in leido) return NextResponse.json({ error: leido.error }, { status: 400 });
  const { data, error } = await db.from("ruta_jovenes").update(leido.cambios).eq("id", id).select("*").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Ese joven no está en la lista." }, { status: 404 });
  return NextResponse.json({ joven: normalizarJoven(data as JovenRuta) });
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const { id } = await ctx.params;
  if (!esUuid(id)) return NextResponse.json({ error: "Ese joven no existe." }, { status: 404 });
  const { data, error } = await db.from("ruta_jovenes").delete().eq("id", id).select("id").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Ese joven no está en la lista." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

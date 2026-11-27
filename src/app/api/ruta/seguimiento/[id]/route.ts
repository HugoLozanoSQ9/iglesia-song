import { NextRequest, NextResponse } from "next/server";
import { adminAutorizado, respuestaNoAutorizado } from "@/lib/ruta-auth";
import { SIN_SERVICIO, getRutaDb } from "@/lib/ruta-db";
import { esUuid } from "@/lib/ruta-tipos";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(req: NextRequest, ctx: Ctx) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const { id } = await ctx.params;
  if (!esUuid(id)) return NextResponse.json({ error: "Esa nota no existe." }, { status: 404 });
  const { data, error } = await db.from("ruta_seguimiento").delete().eq("id", id).select("id").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Esa nota no está en la lista." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

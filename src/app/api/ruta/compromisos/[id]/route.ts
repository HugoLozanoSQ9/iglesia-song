import { NextRequest, NextResponse } from "next/server";
import { adminAutorizado, respuestaNoAutorizado } from "@/lib/ruta-auth";
import { SIN_SERVICIO, getRutaDb } from "@/lib/ruta-db";
import { CompromisoRuta, esEstadoCompromiso, esIdSesion, esUuid, textoOVacio } from "@/lib/ruta-tipos";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const { id } = await ctx.params;
  if (!esUuid(id)) return NextResponse.json({ error: "Ese compromiso no existe." }, { status: 404 });
  const body = (await req.json().catch(() => null)) as {
    texto?: string;
    estado?: string;
    sesion_id?: string | null;
  } | null;
  if (!body) return NextResponse.json({ error: "El cuerpo no es válido." }, { status: 400 });

  const cambios: { texto?: string; estado?: string; sesion_id?: string | null } = {};
  if (body.texto !== undefined) {
    const texto = textoOVacio(body.texto, 500);
    if (!texto) return NextResponse.json({ error: "Escribe el compromiso." }, { status: 400 });
    cambios.texto = texto;
  }
  if (body.estado !== undefined) {
    if (!esEstadoCompromiso(body.estado)) {
      return NextResponse.json({ error: "Estado no reconocido." }, { status: 400 });
    }
    cambios.estado = body.estado;
  }
  if (body.sesion_id !== undefined) {
    if (body.sesion_id === null || body.sesion_id === "") cambios.sesion_id = null;
    else if (!esIdSesion(body.sesion_id)) {
      return NextResponse.json({ error: "Esa actividad no existe." }, { status: 400 });
    } else {
      const { data, error } = await db.from("ruta_sesiones").select("id").eq("id", body.sesion_id).maybeSingle();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      if (!data) {
        return NextResponse.json(
          { error: "Esa actividad no está en la base. Aplica la migración y corre el seed." },
          { status: 400 }
        );
      }
      cambios.sesion_id = body.sesion_id;
    }
  }
  if (!Object.keys(cambios).length) return NextResponse.json({ error: "Nada que guardar." }, { status: 400 });

  const { data, error } = await db.from("ruta_compromisos").update(cambios).eq("id", id).select("*").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Ese compromiso no está en la lista." }, { status: 404 });
  return NextResponse.json({ compromiso: data as CompromisoRuta });
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const { id } = await ctx.params;
  if (!esUuid(id)) return NextResponse.json({ error: "Ese compromiso no existe." }, { status: 404 });
  const { data, error } = await db.from("ruta_compromisos").delete().eq("id", id).select("id").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Ese compromiso no está en la lista." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

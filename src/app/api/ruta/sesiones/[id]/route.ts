import { NextRequest, NextResponse } from "next/server";
import { adminAutorizado, respuestaNoAutorizado } from "@/lib/ruta-auth";
import { SIN_SERVICIO, getRutaDb } from "@/lib/ruta-db";
import { cargarSesiones, leerMarkdown } from "@/lib/ruta-plan";
import { esEstadoRuta, SesionRuta } from "@/lib/ruta-tipos";

type Ctx = { params: Promise<{ id: string }> };

async function buscar(id: string): Promise<{ sesion: SesionRuta; origen: "supabase" | "archivo" } | null> {
  const { sesiones, origen } = await cargarSesiones();
  const sesion = sesiones.find((fila) => fila.id === id);
  if (!sesion) return null;
  return { sesion, origen };
}

export async function GET(req: NextRequest, ctx: Ctx) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const { id } = await ctx.params;
  try {
    const hallada = await buscar(id);
    if (!hallada) return NextResponse.json({ error: "No encontré esa actividad." }, { status: 404 });
    const [temaTexto, materialTexto] = await Promise.all([
      leerMarkdown(hallada.sesion.tema_md),
      leerMarkdown(hallada.sesion.material_md),
    ]);
    return NextResponse.json({ ...hallada, temaTexto, materialTexto });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo abrir la actividad";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const { id } = await ctx.params;
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });

  const body = (await req.json().catch(() => null)) as {
    estado?: string;
    fecha?: string | null;
    notas?: string | null;
  } | null;
  if (!body) return NextResponse.json({ error: "El cuerpo no es válido." }, { status: 400 });

  const cambios: { estado?: string; fecha?: string | null; notas?: string | null } = {};
  if (body.estado !== undefined) {
    if (!esEstadoRuta(body.estado)) {
      return NextResponse.json({ error: "Estado no reconocido." }, { status: 400 });
    }
    cambios.estado = body.estado;
  }
  if (body.fecha !== undefined) {
    if (body.fecha !== null && !/^\d{4}-\d{2}-\d{2}$/.test(body.fecha)) {
      return NextResponse.json({ error: "La fecha debe ser AAAA-MM-DD." }, { status: 400 });
    }
    cambios.fecha = body.fecha;
  }
  if (body.notas !== undefined) {
    if (body.notas !== null && typeof body.notas !== "string") {
      return NextResponse.json({ error: "Las notas no son válidas." }, { status: 400 });
    }
    cambios.notas = body.notas === null ? null : body.notas.slice(0, 4000);
  }
  if (!Object.keys(cambios).length) {
    return NextResponse.json({ error: "Nada que guardar." }, { status: 400 });
  }

  const { data, error } = await db
    .from("ruta_sesiones")
    .update(cambios)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) {
    return NextResponse.json(
      { error: "Esa actividad no está en la base. Aplica la migración y corre el seed." },
      { status: 404 }
    );
  }
  return NextResponse.json({ sesion: data });
}

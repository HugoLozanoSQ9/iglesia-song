import { NextRequest, NextResponse } from "next/server";
import { adminAutorizado, respuestaNoAutorizado } from "@/lib/ruta-auth";
import { SIN_SERVICIO, getRutaDb } from "@/lib/ruta-db";
import { CompromisoRuta, esEstadoCompromiso, esIdSesion, esUuid, textoOVacio } from "@/lib/ruta-tipos";

async function sesionExiste(db: NonNullable<ReturnType<typeof getRutaDb>>, sesionId: string) {
  const { data, error } = await db.from("ruta_sesiones").select("id").eq("id", sesionId).maybeSingle();
  if (error) return { error: error.message, ok: false, status: 500 };
  if (!data) {
    return {
      error: "Esa actividad no está en la base. Aplica la migración y corre el seed.",
      ok: false,
      status: 400,
    };
  }
  return { error: "", ok: true, status: 200 };
}

export async function GET(req: NextRequest) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const joven = req.nextUrl.searchParams.get("joven") || "";
  if (joven && !esUuid(joven)) return NextResponse.json({ error: "Ese joven no existe." }, { status: 404 });
  let consulta = db.from("ruta_compromisos").select("*").order("creado_en", { ascending: false });
  if (joven) consulta = consulta.eq("joven_id", joven);
  const { data, error } = await consulta;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ compromisos: (data || []) as CompromisoRuta[] });
}

export async function POST(req: NextRequest) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const body = (await req.json().catch(() => null)) as {
    joven_id?: string;
    sesion_id?: string | null;
    texto?: string;
    estado?: string;
  } | null;
  if (!body || !body.joven_id || !esUuid(body.joven_id)) {
    return NextResponse.json({ error: "Elige un joven." }, { status: 400 });
  }
  const texto = textoOVacio(body.texto, 500);
  if (!texto) return NextResponse.json({ error: "Escribe el compromiso." }, { status: 400 });
  const estado = body.estado || "pendiente";
  if (!esEstadoCompromiso(estado)) return NextResponse.json({ error: "Estado no reconocido." }, { status: 400 });
  let sesionId: string | null = null;
  if (body.sesion_id) {
    if (!esIdSesion(body.sesion_id)) return NextResponse.json({ error: "Esa actividad no existe." }, { status: 400 });
    const hallada = await sesionExiste(db, body.sesion_id);
    if (!hallada.ok) return NextResponse.json({ error: hallada.error }, { status: hallada.status });
    sesionId = body.sesion_id;
  }
  const { data: joven, error: errorJoven } = await db
    .from("ruta_jovenes")
    .select("id")
    .eq("id", body.joven_id)
    .maybeSingle();
  if (errorJoven) return NextResponse.json({ error: errorJoven.message }, { status: 500 });
  if (!joven) return NextResponse.json({ error: "Ese joven no está en la lista." }, { status: 400 });

  const { data, error } = await db
    .from("ruta_compromisos")
    .insert({ joven_id: body.joven_id, sesion_id: sesionId, texto, estado })
    .select("*")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ compromiso: data as CompromisoRuta }, { status: 201 });
}

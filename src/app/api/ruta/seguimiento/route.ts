import { NextRequest, NextResponse } from "next/server";
import { adminAutorizado, respuestaNoAutorizado } from "@/lib/ruta-auth";
import { SIN_SERVICIO, getRutaDb } from "@/lib/ruta-db";
import { esUuid, SeguimientoRuta, textoOVacio } from "@/lib/ruta-tipos";

export async function GET(req: NextRequest) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const joven = req.nextUrl.searchParams.get("joven") || "";
  if (joven && !esUuid(joven)) return NextResponse.json({ error: "Ese joven no existe." }, { status: 404 });
  let consulta = db.from("ruta_seguimiento").select("*").order("creado_en", { ascending: false });
  if (joven) consulta = consulta.eq("joven_id", joven);
  const { data, error } = await consulta;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ notas: (data || []) as SeguimientoRuta[] });
}

export async function POST(req: NextRequest) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { joven_id?: string; nota?: string } | null;
  if (!body || !body.joven_id || !esUuid(body.joven_id)) {
    return NextResponse.json({ error: "Elige un joven." }, { status: 400 });
  }
  const nota = textoOVacio(body.nota, 2000);
  if (!nota) return NextResponse.json({ error: "Escribe la nota de seguimiento." }, { status: 400 });
  const { data: joven, error: errorJoven } = await db
    .from("ruta_jovenes")
    .select("id")
    .eq("id", body.joven_id)
    .maybeSingle();
  if (errorJoven) return NextResponse.json({ error: errorJoven.message }, { status: 500 });
  if (!joven) return NextResponse.json({ error: "Ese joven no está en la lista." }, { status: 400 });
  const { data, error } = await db
    .from("ruta_seguimiento")
    .insert({ joven_id: body.joven_id, nota })
    .select("*")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ nota: data as SeguimientoRuta }, { status: 201 });
}

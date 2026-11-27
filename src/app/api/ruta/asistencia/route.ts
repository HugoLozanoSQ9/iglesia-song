import { NextRequest, NextResponse } from "next/server";
import { adminAutorizado, respuestaNoAutorizado } from "@/lib/ruta-auth";
import { SIN_SERVICIO, getRutaDb } from "@/lib/ruta-db";
import { esIdSesion, esUuid, MarcaAsistencia } from "@/lib/ruta-tipos";

function conteo(marcas: MarcaAsistencia[]) {
  return {
    marcas,
    tomadas: marcas.length,
    presentes: marcas.filter((marca) => marca.presente).length,
  };
}

export async function GET(req: NextRequest) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const sesion = req.nextUrl.searchParams.get("sesion") || "";
  const joven = req.nextUrl.searchParams.get("joven") || "";
  if (!sesion && !joven) {
    return NextResponse.json({ error: "Elige una actividad o un joven." }, { status: 400 });
  }
  if (sesion && !esIdSesion(sesion)) {
    return NextResponse.json({ error: "Esa actividad no existe." }, { status: 404 });
  }
  if (joven && !esUuid(joven)) {
    return NextResponse.json({ error: "Ese joven no existe." }, { status: 404 });
  }

  let consulta = db.from("ruta_asistencia").select("*");
  if (sesion) consulta = consulta.eq("sesion_id", sesion);
  if (joven) consulta = consulta.eq("joven_id", joven);
  const { data, error } = await consulta;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(conteo((data || []) as MarcaAsistencia[]));
}

export async function PUT(req: NextRequest) {
  if (!adminAutorizado(req)) return respuestaNoAutorizado();
  const db = getRutaDb();
  if (!db) return NextResponse.json({ error: SIN_SERVICIO }, { status: 503 });
  const body = (await req.json().catch(() => null)) as {
    sesion_id?: string;
    marcas?: { joven_id?: string; presente?: boolean }[];
  } | null;
  if (!body || !body.sesion_id || !esIdSesion(body.sesion_id)) {
    return NextResponse.json({ error: "Elige una actividad de la ruta." }, { status: 400 });
  }
  if (!Array.isArray(body.marcas) || body.marcas.length === 0 || body.marcas.length > 500) {
    return NextResponse.json({ error: "El pase no trae jóvenes." }, { status: 400 });
  }

  const filas: MarcaAsistencia[] = [];
  const ids = new Set<string>();
  for (const marca of body.marcas) {
    if (!marca.joven_id || !esUuid(marca.joven_id) || typeof marca.presente !== "boolean") {
      return NextResponse.json({ error: "Hay una marca de asistencia inválida." }, { status: 400 });
    }
    if (ids.has(marca.joven_id)) {
      return NextResponse.json({ error: "Hay un joven repetido en el pase." }, { status: 400 });
    }
    ids.add(marca.joven_id);
    filas.push({ joven_id: marca.joven_id, sesion_id: body.sesion_id, presente: marca.presente });
  }

  const { data: sesion, error: errorSesion } = await db
    .from("ruta_sesiones")
    .select("id")
    .eq("id", body.sesion_id)
    .maybeSingle();
  if (errorSesion) return NextResponse.json({ error: errorSesion.message }, { status: 500 });
  if (!sesion) {
    return NextResponse.json(
      { error: "Esa actividad no está en la base. Aplica la migración y corre el seed." },
      { status: 404 }
    );
  }

  const { data: jovenes, error: errorJovenes } = await db
    .from("ruta_jovenes")
    .select("id")
    .in("id", [...ids]);
  if (errorJovenes) return NextResponse.json({ error: errorJovenes.message }, { status: 500 });
  if ((jovenes || []).length !== ids.size) {
    return NextResponse.json({ error: "Hay un joven que no está en la lista." }, { status: 400 });
  }

  const { error } = await db.from("ruta_asistencia").upsert(filas, { onConflict: "joven_id,sesion_id" });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(conteo(filas));
}

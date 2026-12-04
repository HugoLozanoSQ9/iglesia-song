import { NextRequest, NextResponse } from "next/server";
import { getRutaDb } from "@/lib/ruta-db";
import { leerJoven } from "@/lib/ruta-joven";
import { edadCumplida } from "@/lib/ruta-tipos";

function hoyMexico(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "El cuerpo no es válido." }, { status: 400 });
  if (typeof body.sitio === "string" && body.sitio.trim()) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const leido = leerJoven(
    {
      nombre: body.nombre,
      fecha_nacimiento: body.fecha_nacimiento,
      fecha_ingreso: hoyMexico(),
      activo: true,
      notas: body.tema,
    },
    false
  );
  if ("error" in leido) return NextResponse.json({ error: leido.error }, { status: 400 });
  if (!leido.cambios.notas) {
    return NextResponse.json({ error: "Escribe un tema que te guste." }, { status: 400 });
  }
  const nacimiento = leido.cambios.fecha_nacimiento;
  const edad = typeof nacimiento === "string" ? edadCumplida(nacimiento, hoyMexico()) : null;
  if (edad === null || edad < 17 || edad > 29) {
    return NextResponse.json({ error: "El grupo es para jóvenes de 17 a 29 años." }, { status: 400 });
  }

  const db = getRutaDb();
  if (!db) {
    return NextResponse.json(
      { error: "El registro todavía no está conectado. Avisa a quien coordina el grupo." },
      { status: 503 }
    );
  }

  const { error } = await db.from("ruta_jovenes").insert(leido.cambios);
  if (error) return NextResponse.json({ error: "No se pudo guardar. Intenta de nuevo." }, { status: 500 });
  return NextResponse.json({ ok: true, nombre: leido.cambios.nombre }, { status: 201 });
}

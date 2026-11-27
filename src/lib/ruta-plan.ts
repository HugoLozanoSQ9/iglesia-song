import { readFile } from "node:fs/promises";
import path from "node:path";
import { getRutaDb } from "@/lib/ruta-db";
import {
  SesionRuta,
  TIPOS_RUTA,
  idSesionHoja,
  mapEstadoHoja,
} from "@/lib/ruta-tipos";

const DOCS = path.join(process.cwd(), "docs", "ruta-2028");

type FilaHoja = {
  mes: string;
  fase?: string;
  sesion?: number | null;
  tipo: string;
  tema: string;
  tema_url?: string | null;
  tema_md?: string | null;
  objetivo?: string;
  actividad?: string;
  cita_biblica?: string;
  material?: string;
  material_url?: string | null;
  material_md?: string | null;
  responsable?: string;
  estado: string;
  notas?: string;
};

function texto(valor: string | null | undefined): string | null {
  const limpio = (valor || "").trim();
  return limpio ? limpio : null;
}

export async function sesionesDesdeArchivo(): Promise<SesionRuta[]> {
  const raw = await readFile(
    path.join(DOCS, "Plan detallado de actividades", "roadmap.json"),
    "utf8"
  );
  const data = JSON.parse(raw) as { sesiones?: FilaHoja[] };
  if (!Array.isArray(data.sesiones)) throw new Error("roadmap.json sin sesiones");
  return data.sesiones.map((fila, indice) => {
    if (!(TIPOS_RUTA as readonly string[]).includes(fila.tipo)) {
      throw new Error(`Tipo no reconocido: ${fila.tipo}`);
    }
    return {
      id: idSesionHoja(fila),
      orden: indice + 1,
      mes: fila.mes,
      fase: texto(fila.fase),
      numero: Number.isInteger(fila.sesion) ? (fila.sesion as number) : null,
      tipo: fila.tipo,
      tema: fila.tema,
      objetivo: texto(fila.objetivo),
      actividad: texto(fila.actividad),
      cita: texto(fila.cita_biblica),
      material: texto(fila.material),
      responsable_texto: texto(fila.responsable),
      responsable_id: null,
      estado: mapEstadoHoja(fila.estado),
      notas: texto(fila.notas),
      fecha: null,
      tema_md: texto(fila.tema_md),
      material_md: texto(fila.material_md),
      tema_url: texto(fila.tema_url),
      material_url: texto(fila.material_url),
    };
  });
}

export type OrigenPlan = "supabase" | "archivo";

function normalizar(row: SesionRuta): SesionRuta {
  return { ...row, fecha: row.fecha ? String(row.fecha).slice(0, 10) : null };
}

export async function cargarSesiones(): Promise<{ sesiones: SesionRuta[]; origen: OrigenPlan }> {
  const db = getRutaDb();
  if (db) {
    const { data, error } = await db.from("ruta_sesiones").select("*").order("orden");
    if (!error && data && data.length > 0) {
      return { sesiones: (data as SesionRuta[]).map(normalizar), origen: "supabase" };
    }
  }
  return { sesiones: await sesionesDesdeArchivo(), origen: "archivo" };
}

export async function leerMarkdown(relativo: string | null): Promise<string | null> {
  if (!relativo) return null;
  if (relativo.includes("\0")) return null;
  const full = path.resolve(DOCS, relativo);
  const dentro = path.relative(DOCS, full);
  if (dentro.startsWith("..") || path.isAbsolute(dentro)) return null;
  if (!full.endsWith(".md")) return null;
  try {
    return await readFile(full, "utf8");
  } catch {
    return null;
  }
}

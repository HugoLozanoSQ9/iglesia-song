// Carga el roadmap en ruta_sesiones.
// No toca .env.local. Pasa la llave solo en la sesión de la terminal:
//   $env:SUPABASE_URL="https://<proyecto>.supabase.co"
//   $env:SUPABASE_SERVICE_ROLE_KEY="<service_role>"
//   node scripts/seed-ruta-2028.mjs
// Comprobar el mapeo sin base de datos:
//   node scripts/seed-ruta-2028.mjs --check

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const ESTADOS = {
  "Por realizar": "pendiente",
  "Por definir": "pendiente",
};

const TIPOS = new Set([
  "Espiritual",
  "Construcción personal",
  "Formación",
  "Espacio reservado",
  "Organización",
  "Servicio",
]);

function mapEstado(estado) {
  const mapped = ESTADOS[estado];
  if (!mapped) throw new Error(`Estado no reconocido: ${estado}`);
  return mapped;
}

function slugMes(mes) {
  const slug = String(mes)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!slug) throw new Error(`Mes sin id: ${mes}`);
  return slug;
}

function sufijo(raw) {
  if (Number.isInteger(raw.sesion)) return String(raw.sesion);
  if (raw.tipo === "Espacio reservado") return "reservado";
  if (typeof raw.tema === "string" && raw.tema.startsWith("Hora santa")) return "hora-santa";
  throw new Error(`Sesión sin id estable: ${raw.mes} ${raw.tema}`);
}

function sesionId(raw) {
  return `${slugMes(raw.mes)}-${sufijo(raw)}`;
}

function fila(raw, orden) {
  if (!raw || typeof raw.tema !== "string" || !raw.tema.trim()) {
    throw new Error(`Sesión ${orden} sin tema`);
  }
  if (!TIPOS.has(raw.tipo)) throw new Error(`Tipo no reconocido: ${raw.tipo}`);
  mapEstado(raw.estado);
  return {
    id: sesionId(raw),
    orden,
    mes: raw.mes,
    fase: raw.fase || null,
    numero: Number.isInteger(raw.sesion) ? raw.sesion : null,
    tipo: raw.tipo,
    tema: raw.tema,
    objetivo: raw.objetivo || null,
    actividad: raw.actividad || null,
    cita: raw.cita_biblica || null,
    material: raw.material || null,
    responsable_texto: raw.responsable || null,
    notas: raw.notas || null,
    tema_md: raw.tema_md || null,
    material_md: raw.material_md || null,
    tema_url: raw.tema_url || null,
    material_url: raw.material_url || null,
  };
}

function cargar() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const path = resolve(root, "docs/ruta-2028/Plan detallado de actividades/roadmap.json");
  const data = JSON.parse(readFileSync(path, "utf8"));
  if (!Array.isArray(data.sesiones)) throw new Error("roadmap.json sin sesiones");
  const filas = data.sesiones.map((sesion, i) => fila(sesion, i + 1));
  const ids = new Set(filas.map((f) => f.id));
  if (ids.size !== filas.length) throw new Error("Hay ids de sesión repetidos");
  return filas;
}

function check() {
  if (mapEstado("Por realizar") !== "pendiente") throw new Error("Por realizar");
  if (mapEstado("Por definir") !== "pendiente") throw new Error("Por definir");
  let rechazo = false;
  try {
    mapEstado("Hecha");
  } catch {
    rechazo = true;
  }
  if (!rechazo) throw new Error("Un estado raro no debe pasar");
  if (sesionId({ mes: "Etapa previa", sesion: 1, tema: "x" }) !== "etapa-previa-1") {
    throw new Error("id etapa previa");
  }
  if (sesionId({ mes: "Enero", sesion: null, tipo: "Espacio reservado", tema: "x" }) !== "enero-reservado") {
    throw new Error("id reservado");
  }

  const filas = cargar();
  if (filas.length !== 74) {
    throw new Error(`Se esperaban 74 sesiones y hay ${filas.length}`);
  }
  if (filas[0].id !== "etapa-previa-1") throw new Error(filas[0].id);
  if (!filas.some((f) => f.id === "enero-1")) throw new Error("Falta enero-1");
  const sinNumero = filas.filter((f) => f.numero === null);
  if (sinNumero.length !== 24) throw new Error(`Sin número: ${sinNumero.length}`);
  if (!filas.some((f) => f.id === "enero-reservado")) throw new Error("Falta enero-reservado");
  if (!filas.some((f) => f.id === "enero-hora-santa")) throw new Error("Falta enero-hora-santa");
  console.log(`ok: ${filas.length} sesiones, ids únicos, estados a pendiente`);
}

async function seed() {
  const filas = cargar();
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error(
      "Faltan SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en el entorno. No las escribas en .env.local."
    );
    process.exit(1);
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data: existing, error: readError } = await supabase.from("ruta_sesiones").select("id");
  if (readError) throw readError;
  const ya = new Set((existing || []).map((r) => r.id));
  const nuevas = filas.filter((f) => !ya.has(f.id));
  const viejas = filas
    .filter((f) => ya.has(f.id))
    .map((filaActual) => {
      const copia = { ...filaActual };
      delete copia.notas;
      return copia;
    });
  if (nuevas.length) {
    const { error } = await supabase.from("ruta_sesiones").insert(nuevas);
    if (error) throw error;
  }
  if (viejas.length) {
    const { error } = await supabase.from("ruta_sesiones").upsert(viejas, { onConflict: "id" });
    if (error) throw error;
  }
  console.log(
    `listo: ${nuevas.length} nuevas, ${viejas.length} actualizadas (sin tocar estado, fecha, notas ni responsable)`
  );
}

if (process.argv.includes("--check")) {
  check();
} else {
  seed().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}

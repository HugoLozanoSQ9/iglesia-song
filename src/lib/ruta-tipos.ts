export const ESTADOS_RUTA = ["pendiente", "realizada", "recorrida", "cancelada"] as const;
export type EstadoRuta = (typeof ESTADOS_RUTA)[number];

export const TIPOS_RUTA = [
  "Espiritual",
  "Construcción personal",
  "Formación",
  "Espacio reservado",
  "Organización",
  "Servicio",
] as const;

const ESTADOS_HOJA: Record<string, EstadoRuta> = {
  "Por realizar": "pendiente",
  "Por definir": "pendiente",
};

export type SesionRuta = {
  id: string;
  orden: number;
  mes: string;
  fase: string | null;
  numero: number | null;
  tipo: string;
  tema: string;
  objetivo: string | null;
  actividad: string | null;
  cita: string | null;
  material: string | null;
  responsable_texto: string | null;
  responsable_id: string | null;
  estado: EstadoRuta;
  notas: string | null;
  fecha: string | null;
  tema_md: string | null;
  material_md: string | null;
  tema_url: string | null;
  material_url: string | null;
};

export function etiquetaTipo(tipo: string): string {
  if (tipo === "Espacio reservado") return "Espacios reservados (por definir)";
  return tipo;
}

export function etiquetaEstado(estado: string): string {
  if (estado === "pendiente") return "Pendiente";
  if (estado === "realizada") return "Realizada";
  if (estado === "recorrida") return "Recorrida";
  if (estado === "cancelada") return "Cancelada";
  return estado;
}

export function fechaLegible(iso: string): string {
  const [anio, mes, dia] = iso.split("-");
  const meses = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
  ];
  const n = Number(mes);
  if (!anio || !dia || n < 1 || n > 12) return iso;
  return `${Number(dia)} de ${meses[n - 1]} de ${anio}`;
}

export function urlHttp(url: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function esEstadoRuta(valor: string): valor is EstadoRuta {
  return (ESTADOS_RUTA as readonly string[]).includes(valor);
}

export function mapEstadoHoja(estado: string): EstadoRuta {
  const mapped = ESTADOS_HOJA[estado];
  if (!mapped) throw new Error(`Estado no reconocido: ${estado}`);
  return mapped;
}

function slugMes(mes: string): string {
  const slug = mes
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!slug) throw new Error(`Mes sin id: ${mes}`);
  return slug;
}

type FilaHoja = {
  mes?: string;
  sesion?: number | null;
  tipo?: string;
  tema?: string;
};

export function idSesionHoja(raw: FilaHoja): string {
  const mes = slugMes(String(raw.mes || ""));
  if (Number.isInteger(raw.sesion)) return `${mes}-${raw.sesion}`;
  if (raw.tipo === "Espacio reservado") return `${mes}-reservado`;
  if (typeof raw.tema === "string" && raw.tema.startsWith("Hora santa")) return `${mes}-hora-santa`;
  throw new Error(`Sesión sin id estable: ${raw.mes} ${raw.tema}`);
}

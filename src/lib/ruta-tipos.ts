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

export const CARGOS_SUGERIDOS = ["Secretario", "Tesorero", "Encargado de espiritualidad"] as const;

export const ESTADOS_COMPROMISO = ["pendiente", "cumplido", "no cumplido"] as const;
export type EstadoCompromiso = (typeof ESTADOS_COMPROMISO)[number];

export type JovenRuta = {
  id: string;
  nombre: string;
  fecha_nacimiento: string | null;
  contacto: string | null;
  fecha_ingreso: string | null;
  activo: boolean;
  cargo: string | null;
  notas: string | null;
  creado_en: string;
};

export type MarcaAsistencia = {
  joven_id: string;
  sesion_id: string;
  presente: boolean;
};

export type CompromisoRuta = {
  id: string;
  joven_id: string;
  sesion_id: string | null;
  texto: string;
  estado: EstadoCompromiso;
  creado_en: string;
};

export type SeguimientoRuta = {
  id: string;
  joven_id: string;
  nota: string;
  creado_en: string;
};

export function esUuid(valor: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);
}

export function esIdSesion(valor: string): boolean {
  return /^[a-z0-9-]{1,80}$/.test(valor);
}

export function esEstadoCompromiso(valor: string): valor is EstadoCompromiso {
  return (ESTADOS_COMPROMISO as readonly string[]).includes(valor);
}

export function etiquetaCompromiso(estado: string): string {
  if (estado === "pendiente") return "Pendiente";
  if (estado === "cumplido") return "Cumplido";
  if (estado === "no cumplido") return "No cumplido";
  return estado;
}

export function fechaOVacia(valor: unknown): string | null | undefined {
  if (valor === null || valor === undefined || valor === "") return null;
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return undefined;
  return valor;
}

export function edadCumplida(nacimiento: string, hoy: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nacimiento) || !/^\d{4}-\d{2}-\d{2}$/.test(hoy)) return null;
  const nacio = new Date(`${nacimiento}T00:00:00Z`);
  if (Number.isNaN(nacio.getTime()) || nacio.toISOString().slice(0, 10) !== nacimiento) return null;
  const [anio, mes, dia] = nacimiento.split("-").map(Number);
  const [hoyAnio, hoyMes, hoyDia] = hoy.split("-").map(Number);
  let edad = hoyAnio - anio;
  if (hoyMes < mes || (hoyMes === mes && hoyDia < dia)) edad -= 1;
  return edad;
}

export function textoOVacio(valor: unknown, max: number): string | null | undefined {
  if (valor === null || valor === undefined || valor === "") return null;
  if (typeof valor !== "string") return undefined;
  const limpio = valor.trim().slice(0, max);
  return limpio || null;
}

export function fechaHoraMexico(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: "America/Mexico_City",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(fecha);
}

export function textoPorcentaje(presentes: number, tomadas: number): string {
  if (tomadas <= 0) return "Aún no hay pase de lista.";
  const pct = Math.round((presentes * 100) / tomadas);
  return `${presentes} de ${tomadas} pases. ${pct}%.`;
}

export function tituloSesion(sesion: Pick<SesionRuta, "mes" | "numero" | "tema">): string {
  const numero = sesion.numero ? `Sesión ${sesion.numero}. ` : "";
  return `${sesion.mes}: ${numero}${sesion.tema}`;
}

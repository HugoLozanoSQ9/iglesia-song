import { fechaOVacia, JovenRuta, textoOVacio } from "@/lib/ruta-tipos";

export function normalizarJoven(row: JovenRuta): JovenRuta {
  return {
    ...row,
    fecha_nacimiento: row.fecha_nacimiento ? String(row.fecha_nacimiento).slice(0, 10) : null,
    fecha_ingreso: row.fecha_ingreso ? String(row.fecha_ingreso).slice(0, 10) : null,
    contacto: row.contacto || null,
    cargo: row.cargo || null,
    notas: row.notas || null,
  };
}

export function leerJoven(
  body: Record<string, unknown>,
  parcial: boolean
): { error: string } | { cambios: Record<string, string | boolean | null> } {
  const cambios: Record<string, string | boolean | null> = {};
  const pide = (campo: string) => !parcial || body[campo] !== undefined;

  if (pide("nombre")) {
    const nombre = textoOVacio(body.nombre, 200);
    if (!nombre) return { error: "El nombre es obligatorio." };
    cambios.nombre = nombre;
  }
  if (pide("fecha_nacimiento")) {
    const fecha = fechaOVacia(body.fecha_nacimiento);
    if (fecha === undefined) return { error: "La fecha de nacimiento debe ser AAAA-MM-DD." };
    cambios.fecha_nacimiento = fecha;
  }
  if (pide("contacto")) {
    const contacto = textoOVacio(body.contacto, 200);
    if (contacto === undefined) return { error: "El contacto no es válido." };
    cambios.contacto = contacto;
  }
  if (pide("fecha_ingreso")) {
    const fecha = fechaOVacia(body.fecha_ingreso);
    if (fecha === undefined) return { error: "La fecha de ingreso debe ser AAAA-MM-DD." };
    cambios.fecha_ingreso = fecha;
  }
  if (pide("activo")) {
    if (body.activo === undefined && !parcial) cambios.activo = true;
    else if (typeof body.activo !== "boolean") return { error: "Indica si está activo." };
    else cambios.activo = body.activo;
  }
  if (pide("cargo")) {
    const cargo = textoOVacio(body.cargo, 80);
    if (cargo === undefined) return { error: "El cargo no es válido." };
    cambios.cargo = cargo;
  }
  if (pide("notas")) {
    const notas = textoOVacio(body.notas, 4000);
    if (notas === undefined) return { error: "Las notas no son válidas." };
    cambios.notas = notas;
  }
  if (!Object.keys(cambios).length) return { error: "Nada que guardar." };
  return { cambios };
}

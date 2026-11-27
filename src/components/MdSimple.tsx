import { ReactNode } from "react";
import { urlHttp } from "@/lib/ruta-tipos";

function inline(texto: string): ReactNode[] {
  const limpio = texto.replace(/<\/?u>/gi, "");
  const nodos: ReactNode[] = [];
  const patron = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = patron.exec(limpio))) {
    if (match.index > cursor) nodos.push(limpio.slice(cursor, match.index));
    if (match[1] && match[2]) {
      const href = urlHttp(match[2]);
      nodos.push(
        href ? (
          <a key={match.index} href={href} target="_blank" rel="noreferrer" className="text-sky-700 underline">
            {match[1]}
          </a>
        ) : (
          match[1]
        )
      );
    } else if (match[3]) {
      nodos.push(<strong key={match.index}>{match[3]}</strong>);
    } else if (match[4]) {
      nodos.push(<em key={match.index}>{match[4]}</em>);
    }
    cursor = match.index + match[0].length;
  }
  if (cursor < limpio.length) nodos.push(limpio.slice(cursor));
  return nodos;
}

function celdas(linea: string): string[] {
  return linea
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((celda) => celda.trim());
}

export default function MdSimple({ texto }: { texto: string }) {
  const lineas = texto.replace(/\r\n/g, "\n").split("\n");
  const bloques: ReactNode[] = [];
  let i = 0;
  let clave = 0;

  while (i < lineas.length) {
    const linea = lineas[i];
    if (!linea.trim()) {
      i += 1;
      continue;
    }
    if (linea.startsWith("|")) {
      const filas: string[][] = [];
      while (i < lineas.length && lineas[i].startsWith("|")) {
        if (!/^\|\s*-+/.test(lineas[i])) filas.push(celdas(lineas[i]));
        i += 1;
      }
      const [cabeza, ...cuerpo] = filas;
      bloques.push(
        <div key={clave++} className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            {cabeza && (
              <thead>
                <tr>
                  {cabeza.map((celda, idx) => (
                    <th key={idx} className="border border-slate-200 bg-slate-50 px-2 py-2 text-left font-medium text-slate-700">
                      {inline(celda)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {(cabeza ? cuerpo : filas).map((fila, idx) => (
                <tr key={idx}>
                  {fila.map((celda, j) => (
                    <td key={j} className="border border-slate-200 px-2 py-2 align-top text-slate-700">
                      {inline(celda)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }
    if (linea.startsWith("## ")) {
      bloques.push(
        <h3 key={clave++} className="text-lg font-bold text-slate-800">
          {inline(linea.slice(3))}
        </h3>
      );
      i += 1;
      continue;
    }
    if (linea.startsWith("# ")) {
      bloques.push(
        <h2 key={clave++} className="text-xl font-bold text-slate-800">
          {inline(linea.slice(2))}
        </h2>
      );
      i += 1;
      continue;
    }
    if (linea.startsWith(">")) {
      const citas: string[] = [];
      while (i < lineas.length && lineas[i].startsWith(">")) {
        citas.push(lineas[i].replace(/^>\s?/, ""));
        i += 1;
      }
      bloques.push(
        <blockquote key={clave++} className="border-l-4 border-sky-200 pl-3 text-slate-700">
          {inline(citas.filter(Boolean).join(" "))}
        </blockquote>
      );
      continue;
    }
    const parrafo: string[] = [];
    while (
      i < lineas.length &&
      lineas[i].trim() &&
      !lineas[i].startsWith("#") &&
      !lineas[i].startsWith("|") &&
      !lineas[i].startsWith(">")
    ) {
      parrafo.push(lineas[i]);
      i += 1;
    }
    bloques.push(
      <p key={clave++} className="text-slate-700">
        {inline(parrafo.join(" "))}
      </p>
    );
  }

  return <div className="space-y-3">{bloques}</div>;
}

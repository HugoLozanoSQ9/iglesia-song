# Ruta 2028 — exportación para Iglesia Song / Grok CLI

Material de **Pastoral Juvenil Ruta 2028** de la Capilla de San Juan Bosco, exportado desde Google Drive para trabajarlo en local (por ejemplo con Grok CLI) e integrarlo en la app **Iglesia Song**.

El nombre **Ruta 2028** viene de **Mateo 28,19-20** («Vayan, pues, y hagan discípulos a todas las gentes…»), el envío misionero de Jesús.

Esta carpeta **no modifica el código** de la app. Solo contiene el plan, las sesiones y el material de apoyo.

## Idea de la app

La app actual de Iglesia Song **ya funciona y debe quedarse igual**. El cambio previsto es solo este:

1. Sustituir el **Index (home)** actual por una portada de **Pastoral Juvenil (Ruta 2028)**.
2. Desde esa portada, un botón o enlace debe **redirigir a Iglesia Song** (la app de cantos que ya existe).
3. Iglesia Song no se reescribe: se reutiliza tal cual, solo se cambia de lugar la entrada.

Módulos sugeridos para la parte de Pastoral Juvenil:

- **Registro de jóvenes** (ficha de cada integrante del grupo).
- **Asistencia por sesión**.
- **Calendario / roadmap** del año (los datos están en `Plan detallado de actividades/roadmap.json` y `roadmap.csv`).
- **Materiales por sesión** (los `.md` y `.docx` de cada sesión).
- **Cargos y responsables**.
- **Compromisos y seguimiento**.

## Estructura de esta carpeta

```
ruta-2028/
  README.md                                          ← este archivo
  Plan de actividades Capilla de San Juan Bosco/     ← resumen y material inicial
    Ruta 2028 - Plan anual 2027 (resumen).docx|.md
    Ruta 2028 - Material didáctico - material de apoyo inicial.docx|.md
    Ruta 2028 - Plan anual (versión corta).docx|.md
  Plan detallado de actividades/
    Ruta 2028 - Roadmap de actividades.xlsx          ← hoja original
    roadmap.csv                                      ← mismo roadmap, listo para CLI/app
    roadmap.json                                     ← mismo roadmap + rutas locales
    00 Etapa previa/ … 12 Diciembre/
      Sesiones/              ← 2 a 4 sesiones por mes (.docx y .md)
      Material de apoyo/     ← material de cada sesión (.docx y .md)
```

Cada `.docx` tiene su versión `.md` (Markdown, generado con pandoc) al lado, con el mismo nombre. Conviene usar los `.md` en Grok CLI y en la app; los `.docx` sirven para abrirlos en Word o Google Docs.

Los dos puntos (`:`) de los títulos originales se sustituyeron por ` -` en los nombres de archivo, porque Windows no permite `:` en rutas. También se evitó `/` y `?`.

En `roadmap.json` / `roadmap.csv`, las columnas `tema_url` y `material_url` conservan los enlaces originales de Drive (extraídos de las fórmulas `HYPERLINK` de la hoja). Las columnas `tema_md` y `material_md` apuntan al archivo local correspondiente.

## Reglas del plan (importantes)

- **No hay un bloque de «fechas clave»** que haya que cumplir a rajatabla. El roadmap es orientativo.
- Cada mes deja un **espacio reservado (por definir)** para un retiro, una salida u otra actividad especial, **sin especificar todavía qué será**.
- Cada mes contempla también una **Hora santa** (horario a consideración de la capilla), igualmente por definir.
- **Las actividades pueden recorrerse, ajustarse o no llevarse a cabo** según los momentos del calendario y los tiempos de la Iglesia, o porque surjan actividades adicionales. No hay que tratar el roadmap como un calendario cerrado.
- Las reuniones ordinarias se piensan para **sábados de 10:00 a 12:00** en la capilla, salvo que la comunidad acuerde otra cosa.
- **Dios es la piedra angular** de cada tema (Ef 2,19-22). Las citas siguen la **Biblia católica**.

## Nota sobre Drive al momento de exportar

La carpeta de Drive *Plan de actividades Capilla de San Juan Bosco* (y sus dos documentos: el resumen 2027 y el material didáctico inicial) estaba **en la papelera**. Aun así se pudieron descargar y están aquí.

En la carpeta padre de Drive sigue activo el documento **Ruta 2028 - Plan anual (versión corta)**, que es el que se fue editando (hasta la Fase 3). También se incluyó en `Plan de actividades Capilla de San Juan Bosco/`.

No se exportó la subcarpeta antigua *Ruta 2028 - 1ra Revisión* ni los anexos anteriores, que ya no se iban a usar.

## Cómo empezar con Grok CLI

Desde el repo `iglesia-songs`, la ruta local de este material es:

`docs/ruta-2028/`

Puntos de partida útiles:

- Este `README.md`
- `Plan de actividades Capilla de San Juan Bosco/Ruta 2028 - Plan anual (versión corta).md` (visión general corta)
- `Plan de actividades Capilla de San Juan Bosco/Ruta 2028 - Plan anual 2027 (resumen).md`
- `Plan detallado de actividades/roadmap.json` (las 50 sesiones con ligas a cada `.md`)

No hace falta volver a bajar nada de Drive para construir la app a partir de este árbol.

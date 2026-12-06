import { abrirDescarga } from "./api";
import * as Api from "./cliente";
import type { RecursoExport } from "./tipos";

/** Pide la exportación a la API y abre la descarga si ya viene lista. */
export async function exportarRecurso(
  recurso: RecursoExport,
  filtros?: Record<string, unknown>,
  formato: "excel" | "csv" = "excel",
): Promise<string> {
  const res = await Api.exportaciones.crear({ recurso, filtros, formato });
  if (res.download_url) {
    abrirDescarga(res.download_url, res.filename);
    const extra = res.degradado_a_csv ? " (CSV por tamaño)" : "";
    const filas = res.filas != null ? ` · ${res.filas} filas` : "";
    return `Descarga lista${filas}${extra}`;
  }
  if (res.id) {
    return "Exportación encolada. Cuando esté lista la bajas en Reportes.";
  }
  throw new Error("La API no devolvió un archivo para descargar");
}

/** CSV local para catálogos que no tienen endpoint de exportación. */
export function exportarCsv(
  nombre: string,
  headers: string[],
  filas: (string | number | null | undefined)[][],
): string {
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers, ...filas].map((r) => r.map(esc).join(";")).join("\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const file = nombre.endsWith(".csv") ? nombre : `${nombre}.csv`;
  abrirDescarga(url, file);
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  return `CSV listo · ${filas.length} filas`;
}

export async function exportarVencimientos(): Promise<string> {
  await Api.reportes.crear({
    tipo: "vencimientos",
    formato: "excel",
    nombre: "Calendario de vencimientos",
  });
  return "Reporte encolado. Cuando esté listo lo bajas en Reportes.";
}

/**
 * Vistas (pestañas) de un contrato.
 *
 * Fuente única para el detalle `/contratos/[id]` y el menú hover de la lista.
 * Orden alineado a la demo oficial (acredittia.cl).
 * `id` viaja en `?tab=`; `label` es lo que ve el usuario.
 */
export const VISTAS_CONTRATO = [
  { id: "resumen", label: "Resumen" },
  { id: "chat", label: "Chat" },
  { id: "docs", label: "Documentos" },
  { id: "docsfaena", label: "Documentos Faena" },
  { id: "arranque", label: "Carpeta de Arranque" },
  { id: "empresa", label: "🏢 Empresa" },
  { id: "personal", label: "Personal" },
  { id: "equipos", label: "Vehículos / Equipos" },
  { id: "licencia", label: "🪪 Licencia Interna" },
  { id: "agentes", label: "Agentes" },
  { id: "alertas", label: "Alertas IA" },
  { id: "requisitos", label: "📐 Requisitos" },
  { id: "laboral", label: "📑 Laboral" },
  { id: "usuarios", label: "Usuarios" },
  { id: "historial", label: "Historial" },
] as const;

/** Enlaces viejos (`?tab=matriz`) siguen abriendo la vista nueva. */
const ALIAS_VISTA: Record<string, VistaContratoId> = {
  matriz: "requisitos",
  documentos: "docs",
  docsFaena: "docsfaena",
  "documentos-faena": "docsfaena",
  carpeta: "arranque",
  "carpeta-arranque": "arranque",
  licenciainterna: "licencia",
  alertasIA: "alertas",
  adc: "usuarios",
  accesos: "usuarios",
  laboral: "laboral",
  certificacion: "laboral",
};

export type VistaContratoId = (typeof VISTAS_CONTRATO)[number]["id"];
export type VistaContratoLabel = (typeof VISTAS_CONTRATO)[number]["label"];

export function labelDeVista(id: VistaContratoId): VistaContratoLabel {
  return VISTAS_CONTRATO.find((v) => v.id === id)!.label;
}

export function vistaDesdeParam(raw: string | null | undefined): VistaContratoId {
  if (raw && raw in ALIAS_VISTA) return ALIAS_VISTA[raw];
  const hit = VISTAS_CONTRATO.find((v) => v.id === raw || v.label === raw);
  return hit?.id ?? "resumen";
}

/** Ruta al detalle abriendo una vista concreta. */
export function hrefContratoVista(contratoId: string, vista: VistaContratoId = "resumen") {
  if (vista === "resumen") return `/contratos/${contratoId}`;
  return `/contratos/${contratoId}?tab=${vista}`;
}

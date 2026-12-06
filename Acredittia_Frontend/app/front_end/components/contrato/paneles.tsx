"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type {
  Alerta, Ambito, CargoVinculo, Documento, DocumentoFila, LicenciaInterna, Matriz,
  RequisitoContratoFila, RequisitoTerreno, Sujeto, VinculoContrato, VinculoTipo,
} from "@/lib/tipos";
import type { ActividadFila } from "@/lib/tipos";
import { mensajeError } from "@/lib/api";
import * as Api from "@/lib/cliente";
import { Chip, Donut, Modal, SEVERIDAD_LABEL } from "@/components/ui";
import { ModalSofia } from "@/components/contrato/ModalSofia";
import type { ReactNode } from "react";

function BarraFiltros({ children }: { children: ReactNode }) {
  return <div className="filtros">{children}</div>;
}

function PlatChip({ nombre }: { nombre: string | null }) {
  if (!nombre) return <span className="text-slate-300">—</span>;
  const n = nombre.toLowerCase();
  let estilo = "bg-slate-100 text-slate-600 font-bold";
  let label = nombre;
  if (n.includes("siga")) { estilo = "bg-emerald-50 text-emerald-800 italic font-black"; label = "siga"; }
  else if (n.includes("web") || n === "wc") { estilo = "bg-orange-50 text-orange-800 font-bold"; label = "WC"; }
  else if (n.includes("meta") || n === "mc") { estilo = "bg-violet-50 text-violet-800 font-bold"; label = "MC"; }
  else if (n.includes("work") || n === "wm") { estilo = "bg-blue-50 text-blue-800 font-bold"; label = "WM"; }
  else if (n.includes("emsipor")) { estilo = "bg-indigo-50 text-indigo-800 font-bold"; label = "EMSIPOR"; }
  return (
    <span className={`inline-grid min-w-[44px] place-items-center rounded-md px-1.5 py-0.5 text-[11px] ${estilo}`}>
      {label}
    </span>
  );
}

function IaChip({ estado }: { estado: string }) {
  if (estado === "ok") return <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-600">✓ Aprobado IA</span>;
  if (estado === "venc") return <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-rose-600">✕ Rechazado IA</span>;
  if (estado === "porvenc") return <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-amber-600">⚠ Observado</span>;
  return <span className="text-[12px] font-medium text-slate-400">Sin validar</span>;
}

function codigoDoc(id: string) {
  return `COD-${id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
}

function codigoInterno(id: string, i: number) {
  return `EQ-${String(i + 1).padStart(3, "0")}`;
}

function PieTabla({ n, total, unidad }: { n: number; total: number; unidad: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-2 text-xs text-slate-400">
      <span>Mostrando {n} de {total} {unidad}</span>
      <span className="font-semibold text-[#3D62F5]">10 por página ▾</span>
    </div>
  );
}

function AccionesCelda({ href, label = "Ver detalle" }: { href?: string; label?: string }) {
  return (
    <div className="flex items-center gap-2 whitespace-nowrap">
      {href ? (
        <Link className="text-xs font-semibold text-[#3D62F5] hover:underline" href={href}>{label}</Link>
      ) : (
        <span className="text-xs font-semibold text-[#3D62F5]">{label}</span>
      )}
      <span className="text-slate-300">⋮</span>
    </div>
  );
}

function proximoDoc(sujetoId: string, filas: DocumentoFila[]) {
  return filas
    .filter((d) => d.dueno?.id === sujetoId && d.vence)
    .sort((a, b) => (a.dias_para_vencer ?? 9999) - (b.dias_para_vencer ?? 9999))[0] ?? null;
}

function ChipsPlat({ nombres }: { nombres: string[] }) {
  if (nombres.length === 0) return <span className="text-slate-300">—</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {nombres.slice(0, 3).map((n) => <PlatChip key={n} nombre={n} />)}
    </div>
  );
}

const NIVEL: Record<string, { texto: string; clase: string }> = {
  critico: { texto: "Crítico", clase: "bg-red-50 text-red-700" },
  importante: { texto: "Importante", clase: "bg-amber-50 text-amber-800" },
  informativo: { texto: "Informativo", clase: "bg-blue-50 text-blue-700" },
};

export function RequisitosTerreno({ items }: { items: RequisitoTerreno[] }) {
  const conductores = items.filter((r) => r.ambito === "conductor");
  const equipos = items.filter((r) => r.ambito === "equipo");
  if (items.length === 0) return null;
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-amber-100 text-lg">🚧</div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-slate-800">Requisitos en terreno</h3>
          <p className="text-xs text-slate-500">
            Condiciones operativas del reglamento de tránsito. Aplican dentro de la faena y no se cargan como documento.
          </p>
        </div>
        <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-500">
          Solo lectura
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ColumnaTerreno titulo="Conductores" icono="👤" tono="bg-emerald-50 text-emerald-800" items={conductores} />
        <ColumnaTerreno titulo="Vehículos / Equipos" icono="🚛" tono="bg-blue-50 text-blue-800" items={equipos} />
      </div>
    </section>
  );
}

function ColumnaTerreno({ titulo, icono, tono, items }: {
  titulo: string; icono: string; tono: string; items: RequisitoTerreno[];
}) {
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span>{icono}</span>
        <h4 className="text-sm font-bold text-slate-800">{titulo}</h4>
        <span className={`ml-auto rounded-lg px-2 py-0.5 text-[11px] font-bold ${tono}`}>{items.length} requisitos</span>
      </div>
      <ul className="space-y-2">
        {items.map((r) => {
          const nv = NIVEL[r.nivel ?? ""] ?? { texto: r.nivel ?? "—", clase: "bg-slate-100 text-slate-600" };
          return (
            <li key={r.id} className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
              <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-base ${nv.clase}`}>{r.icono ?? "•"}</div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-800">{r.titulo}</span>
                  <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${nv.clase}`}>{nv.texto}</span>
                </div>
                {r.descripcion && <p className="mt-1 text-xs leading-relaxed text-slate-500">{r.descripcion}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ResumenMedio({
  empresa, personal, equipos, alertas, cumplimiento,
  requisitos, statsPersonal, statsEquipos,
  onDocs, onAlertas,
}: {
  empresa: { total: number; vencidos: number };
  personal: { total: number; vencidos: number };
  equipos: { total: number; vencidos: number };
  alertas: Alerta[];
  cumplimiento: number;
  requisitos?: { asociados: number; cumplidos: number; progreso: number; noCumplidos: number };
  statsPersonal?: { acreditados: number; total: number };
  statsEquipos?: { acreditados: number; total: number };
  onDocs: () => void;
  onAlertas: () => void;
}) {
  const docsTot = empresa.total + personal.total + equipos.total;
  const docsVenc = empresa.vencidos + personal.vencidos + equipos.vencidos;
  const asoc = requisitos?.asociados ?? docsTot;
  const ok = requisitos?.cumplidos ?? 0;
  const prog = requisitos?.progreso ?? 0;
  const no = requisitos?.noCumplidos ?? 0;
  const pctReq = (n: number) => (asoc ? Math.round((n / asoc) * 100) : 0);
  const persOk = statsPersonal?.acreditados ?? 0;
  const persTot = statsPersonal?.total ?? 0;
  const eqOk = statsEquipos?.acreditados ?? 0;
  const eqTot = statsEquipos?.total ?? 0;
  const estado = cumplimiento >= 80 ? "Cumplido" : cumplimiento >= 50 ? "En progreso" : "Incompleto";
  const filas: [string, string, string][] = [
    ["Estado general del contrato", estado, cumplimiento >= 80 ? "text-emerald-600" : cumplimiento >= 50 ? "text-amber-600" : "text-rose-600"],
    ["Requisitos asociados", String(asoc), "text-slate-800"],
    ["Requisitos cumplidos", `${ok} (${pctReq(ok)}%)`, "text-emerald-600"],
    ["Requisitos en progreso", `${prog} (${pctReq(prog)}%)`, "text-amber-600"],
    ["Requisitos no cumplidos", `${no} (${pctReq(no)}%)`, "text-rose-600"],
    ["Documentos totales", String(docsTot), "text-slate-800"],
    ["Documentos vencidos", String(docsVenc), docsVenc ? "text-rose-600" : "text-slate-800"],
    ["Personal acreditado", `${persOk} / ${persTot} (${persTot ? Math.round((persOk / persTot) * 100) : 0}%)`, "text-slate-800"],
    ["Equipos operativos", `${eqOk} / ${eqTot} (${eqTot ? Math.round((eqOk / eqTot) * 100) : 0}%)`, "text-slate-800"],
  ];
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <article className="rounded-xl border border-slate-200 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold">Documentos</h3>
          <button type="button" className="text-xs font-semibold text-[#3D62F5]" onClick={onDocs}>Ver todos →</button>
        </div>
        <FilaDoc icono="📁" label="Empresa" total={empresa.total} vencidos={empresa.vencidos} onVer={onDocs} />
        <FilaDoc icono="👤" label="Personal" total={personal.total} vencidos={personal.vencidos} onVer={onDocs} />
        <FilaDoc icono="🚛" label="Equipos / Vehículos" total={equipos.total} vencidos={equipos.vencidos} onVer={onDocs} />
      </article>
      <article className="rounded-xl border border-slate-200 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold">Alertas IA</h3>
          <span className="rounded-lg bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700">{alertas.length} activas</span>
        </div>
        {alertas.length === 0 && <p className="text-sm text-emerald-600">Sin alertas activas.</p>}
        <ul className="space-y-2">
          {alertas.slice(0, 4).map((a) => (
            <li key={a.id} className="flex items-start gap-2">
              <span className="mt-0.5">{a.severidad === "critica" || a.severidad === "alta" ? "🔴" : "⚠️"}</span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-slate-800">{a.titulo}</div>
                {a.descripcion && <div className="truncate text-xs text-slate-500">{a.descripcion}</div>}
              </div>
              <button type="button" className="shrink-0 text-xs font-semibold text-[#3D62F5]" onClick={onAlertas}>Ver</button>
            </li>
          ))}
        </ul>
      </article>
      <article className="rounded-xl border border-slate-200 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold">Resumen general</h3>
          <Chip estado={cumplimiento >= 80 ? "ok" : "porvenc"} texto={cumplimiento >= 80 ? "Cumplido" : "En progreso"} />
        </div>
        {filas.map(([k, v, cls]) => (
          <div key={k} className="flex justify-between border-b border-slate-100 py-1.5 text-sm last:border-0">
            <span className="text-slate-500">{k}</span>
            <span className={`font-semibold ${cls}`}>{v}</span>
          </div>
        ))}
      </article>
    </div>
  );
}

function FilaDoc({ icono, label, total, vencidos, onVer }: {
  icono: string; label: string; total: number; vencidos: number; onVer: () => void;
}) {
  return (
    <div className="mb-2 flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
      <span>{icono}</span>
      <span className="text-sm font-semibold">{label}</span>
      <span className="ml-auto text-right text-xs text-slate-500">
        {total} documentos
        {vencidos > 0 && <span className="block font-bold text-red-600">{vencidos} vencidos</span>}
      </span>
      <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={onVer}>Ver</button>
    </div>
  );
}

const BORDE: Record<string, string> = {
  ok: "border-l-emerald-500", porvenc: "border-l-amber-400", venc: "border-l-red-500", falta: "border-l-violet-400",
};

export function TablaDocumentos({ filas, faena }: { filas: DocumentoFila[]; faena: string }) {
  const [cat, setCat] = useState<"todos" | "empresa" | "personal" | "equipo">("todos");
  const [q, setQ] = useState("");
  const [tipoDoc, setTipoDoc] = useState("");
  const [plat, setPlat] = useState("");
  const [ia, setIa] = useState("");
  const cats = useMemo(() => ({
    todos: filas.length,
    empresa: filas.filter((d) => d.dueno?.tipo === "contrato" || !d.dueno).length,
    personal: filas.filter((d) => d.dueno?.tipo === "trabajador").length,
    equipo: filas.filter((d) => d.dueno?.tipo === "equipo").length,
  }), [filas]);
  const plataformas = useMemo(
    () => Array.from(new Set(filas.map((d) => d.plataforma).filter(Boolean))) as string[],
    [filas],
  );
  const visibles = filas.filter((d) => {
    const tipo = d.dueno?.tipo;
    if (cat === "empresa" && tipo && tipo !== "contrato") return false;
    if (cat === "personal" && tipo !== "trabajador") return false;
    if (cat === "equipo" && tipo !== "equipo") return false;
    if (tipoDoc === "obligatorio" && !d.obligatorio) return false;
    if (tipoDoc === "opcional" && d.obligatorio) return false;
    if (plat && d.plataforma !== plat) return false;
    if (ia && d.estado_calc !== ia) return false;
    const texto = `${d.titulo} ${d.dueno?.nombre ?? ""} ${codigoDoc(d.id)}`.toLowerCase();
    return texto.includes(q.trim().toLowerCase());
  });
  return (
    <div className="grid gap-4 lg:grid-cols-[200px_1fr]">
      <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-400">
          Categoría
        </div>
        {([
          ["todos", "Todos los documentos"],
          ["empresa", "Empresa"],
          ["personal", "Personal"],
          ["equipo", "Equipos / Vehículos"],
        ] as const).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setCat(id)}
            className={`flex w-full items-center justify-between border-b border-slate-100 px-3.5 py-2.5 text-left text-sm font-semibold ${cat === id ? "bg-indigo-50 text-[#3D62F5]" : "text-slate-600 hover:bg-slate-50"}`}>
            {label}
            <span className="rounded-lg bg-indigo-50 px-1.5 py-0.5 text-[11px] font-bold text-indigo-800">{cats[id]}</span>
          </button>
        ))}
        <div className="bg-emerald-50 p-3.5">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-emerald-800">Vigía IA</div>
          <p className="text-xs leading-relaxed text-emerald-700">
            Revisa cada archivo al instante, apenas se sube. Sin cola de validación manual.
          </p>
        </div>
      </aside>
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-800">Documentos del contrato</h3>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="?tab=empresa" className="btn-primary text-xs">↑ Subir documento</Link>
            <details className="relative">
              <summary className="btn-ghost cursor-pointer list-none text-xs">Acciones masivas ▾</summary>
              <div className="absolute right-0 z-10 mt-1 min-w-[180px] rounded-xl border border-slate-200 bg-white p-1 text-xs shadow-lg">
                <Link href="?tab=empresa" className="block rounded-lg px-3 py-2 hover:bg-slate-50">Subir a empresa</Link>
                <Link href="/personal" className="block rounded-lg px-3 py-2 hover:bg-slate-50">Asignar personal</Link>
                <Link href="/equipos" className="block rounded-lg px-3 py-2 hover:bg-slate-50">Asignar equipo</Link>
              </div>
            </details>
          </div>
        </div>
        <BarraFiltros>
          <input className="input min-w-[220px] flex-1" placeholder="Buscar por nombre, código…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" value={tipoDoc} onChange={(e) => setTipoDoc(e.target.value)}>
            <option value="">Tipo de documento: Todos</option>
            <option value="obligatorio">Obligatorios</option>
            <option value="opcional">Opcionales</option>
          </select>
          <select className="input" value={cat} onChange={(e) => setCat(e.target.value as typeof cat)}>
            <option value="todos">Categoría: Todas</option>
            <option value="empresa">Empresa</option>
            <option value="personal">Personal</option>
            <option value="equipo">Equipos</option>
          </select>
          <select className="input" value={plat} onChange={(e) => setPlat(e.target.value)}>
            <option value="">Plataforma: Todas</option>
            {plataformas.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="input" value={ia} onChange={(e) => setIa(e.target.value)}>
            <option value="">Validación IA: Todas</option>
            <option value="ok">Aprobado IA</option>
            <option value="porvenc">Observado</option>
            <option value="venc">Rechazado IA</option>
            <option value="falta">Sin validar</option>
          </select>
        </BarraFiltros>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="tabla">
            <thead>
              <tr>
                <th>Nombre del documento</th>
                <th>Código / N°</th>
                <th>Categoría</th>
                <th>Plataforma</th>
                <th>Validación IA</th>
                <th>Vencimiento</th>
                <th>Última actualización</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((d) => {
                const tipo = d.dueno?.tipo;
                const href = tipo === "trabajador" ? `/personal/${d.dueno?.id}`
                  : tipo === "equipo" ? `/equipos/${d.dueno?.id}` : "?tab=empresa";
                const ambito = tipo === "trabajador" ? "Personal" : tipo === "equipo" ? "Equipos" : "Empresa";
                const ultimo = d.archivos?.[0]?.created_at;
                return (
                  <tr key={d.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="text-base">📄</span>
                        <div>
                          <div className="font-semibold text-slate-800">{d.titulo}</div>
                          <div className="text-xs text-slate-400">{d.dueno?.nombre ?? "Empresa"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono text-xs text-slate-500">{codigoDoc(d.id)}</td>
                    <td>
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-800">{ambito}</span>
                    </td>
                    <td><PlatChip nombre={d.plataforma} /></td>
                    <td><IaChip estado={d.estado_calc} /></td>
                    <td className="text-xs">
                      {d.vence ? (
                        <div>
                          <div className="font-semibold text-slate-700">{d.vence}</div>
                          {d.dias_para_vencer != null && (
                            <div className={d.estado_calc === "venc" ? "text-rose-500" : "text-slate-400"}>
                              {d.estado_calc === "venc" ? "Vencido" : `en ${d.dias_para_vencer} días`}
                            </div>
                          )}
                        </div>
                      ) : "—"}
                    </td>
                    <td className="text-xs text-slate-500">
                      {ultimo ? new Date(ultimo).toLocaleDateString("es-CL") : "Hoy"}
                      <div className="text-[10px] text-slate-400">Sistema</div>
                    </td>
                    <td><AccionesCelda href={href} label="Ver" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {visibles.length === 0 && <p className="p-4 text-sm text-slate-500">No hay documentos en esta categoría.</p>}
          {visibles.length > 0 && <PieTabla n={visibles.length} total={filas.length} unidad="documentos" />}
        </div>
      </div>
    </div>
  );
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];

function fechaDoc(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${Number(d)} ${MESES[Number(m) - 1] ?? m} ${y}`;
}

function lineaVigencia(d: Documento) {
  if (d.estado_calc === "venc") {
    return { texto: `DOCUMENTO VENCIDO${d.vence ? ` · ${fechaDoc(d.vence)}` : ""}`, clase: "text-red-600" };
  }
  if (d.estado_calc === "porvenc") {
    const dias = d.dias_para_vencer != null ? ` (en ${d.dias_para_vencer} días)` : "";
    return { texto: `DOCUMENTO VA A VENCER${d.vence ? ` · ${fechaDoc(d.vence)}` : ""}${dias}`, clase: "text-amber-700" };
  }
  if (d.estado_calc === "ok") {
    return { texto: d.vence ? `Vigente hasta ${fechaDoc(d.vence)}` : "Cargado", clase: "text-emerald-600" };
  }
  return { texto: "Pendiente de carga", clase: "text-amber-900" };
}

export function ListaEmpresa({
  docs, titulo, sub, pct, ok, total, onSubir, onDescargar, onEjemplo, onQuitar, subiendo, analizandoId,
}: {
  docs: Documento[];
  titulo: string;
  sub: string;
  pct: number;
  ok: number;
  total: number;
  onSubir: (id: string, file: File) => void;
  onDescargar: (docId: string, archivoId: string) => void;
  onEjemplo: (clave: string) => void;
  onQuitar?: (docId: string, archivoId: string) => void;
  subiendo: { docId: string; pct: number } | null;
  analizandoId: string | null;
}) {
  const [q, setQ] = useState("");
  const [tipoDoc, setTipoDoc] = useState("");
  const [ia, setIa] = useState("");
  const avisos = docs.flatMap((d) => {
    if (d.estado_calc === "porvenc") return [`${d.titulo} vence ${d.vence ? `el ${d.vence}` : "pronto"}${d.dias_para_vencer != null ? ` (${d.dias_para_vencer} días)` : ""}.`];
    if (d.estado_calc === "venc") return [`${d.titulo} está vencido.`];
    return [];
  });
  const faltan = docs.filter((d) => d.obligatorio && d.estado_calc === "falta");
  const colorPct = pct >= 80 ? "text-emerald-600" : pct >= 50 ? "text-amber-600" : "text-red-600";
  const barra = pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500";
  const visDocs = docs.filter((d) => {
    if (tipoDoc === "obligatorio" && !d.obligatorio) return false;
    if (tipoDoc === "opcional" && d.obligatorio) return false;
    if (ia && d.estado_calc !== ia) return false;
    return `${d.titulo} ${d.plataforma ?? ""}`.toLowerCase().includes(q.trim().toLowerCase());
  });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-xl">🏢</div>
          <div>
            <h3 className="font-bold text-slate-800">{titulo}</h3>
            <p className="text-sm text-slate-500">{sub}</p>
          </div>
        </div>
        <div className="text-right">
          <div className={`text-3xl font-black ${colorPct}`}>{pct}%</div>
          <div className="text-xs text-slate-500">{ok} de {total} al día</div>
        </div>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full ${barra}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      <div className="rounded-2xl bg-slate-900 p-4 text-white">
        <div className="mb-2 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#3D62F5] text-xs font-black">IA</span>
          <div>
            <div className="text-sm font-bold">Diagnóstico de acreditación de empresa</div>
            <div className="text-xs text-slate-400">Según el estado real de los documentos de este contrato</div>
          </div>
        </div>
        {avisos.length === 0 && faltan.length === 0 && (
          <p className="rounded-xl bg-white/10 px-3 py-2 text-sm">La documentación de empresa está al día.</p>
        )}
        {avisos.map((t) => <p key={t} className="mb-2 rounded-xl border border-amber-400/40 bg-white/5 px-3 py-2 text-sm">⏰ {t}</p>)}
        {faltan.length > 0 && (
          <p className="rounded-xl bg-white/5 px-3 py-2 text-sm">📋 Faltan {faltan.length} documentos obligatorios: {faltan.map((d) => d.titulo).join(", ")}.</p>
        )}
      </div>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold">Documentos requeridos ({docs.length})</h3>
        <span className="text-xs text-slate-500">{docs.filter((d) => d.obligatorio).length} obligatorios · {docs.filter((d) => !d.obligatorio).length} opcionales</span>
      </div>
      <BarraFiltros>
        <input className="input min-w-[220px] flex-1" placeholder="Buscar por nombre o plataforma…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={tipoDoc} onChange={(e) => setTipoDoc(e.target.value)}>
          <option value="">Tipo de documento: Todos</option>
          <option value="obligatorio">Obligatorios</option>
          <option value="opcional">Opcionales</option>
        </select>
        <select className="input" value={ia} onChange={(e) => setIa(e.target.value)}>
          <option value="">Validación IA: Todas</option>
          <option value="ok">Aprobado IA</option>
          <option value="porvenc">Observado</option>
          <option value="venc">Rechazado IA</option>
          <option value="falta">Sin validar</option>
        </select>
      </BarraFiltros>
      {visDocs.map((d) => {
        const vig = lineaVigencia(d);
        const cargado = d.estado_calc !== "falta";
        return (
          <article key={d.id} className={`flex gap-3 rounded-xl border border-slate-200 border-l-4 bg-white p-4 ${BORDE[d.estado_calc] ?? BORDE.falta}`}>
            <span className={cargado
              ? "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md bg-emerald-500 text-sm font-bold text-white"
              : "mt-0.5 h-6 w-6 shrink-0 rounded-md border-2 border-violet-300"}
            >{cargado ? "✓" : ""}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-800">{d.titulo}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${d.obligatorio ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-500"}`}>
                  {d.obligatorio ? "Obligatorio" : "Opcional"}
                </span>
                {d.plataforma && (
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">{d.plataforma}</span>
                )}
              </div>
              <p className={`mt-1 text-xs font-medium ${vig.clase}`}>{d.estado_calc === "ok" ? "✓ " : d.estado_calc === "falta" ? "📋 " : d.estado_calc === "venc" ? "⛔ " : "⏰ "}{vig.texto}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <label className={`cursor-pointer rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 ${subiendo || analizandoId === d.id ? "pointer-events-none opacity-60" : ""}`}>
                  {subiendo?.docId === d.id ? `Subiendo ${subiendo.pct}%` : analizandoId === d.id ? "Analizando…" : "Subir documento"}
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) onSubir(d.id, f); e.target.value = ""; }} />
                </label>
                <button type="button" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100" onClick={() => onEjemplo(d.ejemplo_clave ?? "")}>
                  Ver ejemplo
                </button>
                {(d.archivos ?? []).map((a) => (
                  <span key={a.id} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-600">
                    <button type="button" className="hover:underline" onClick={() => onDescargar(d.id, a.id)}>{a.filename}</button>
                    {onQuitar && (
                      <button type="button" className="px-0.5 text-slate-400 hover:text-red-600" title="Quitar archivo" onClick={() => onQuitar(d.id, a.id)}>×</button>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </article>
        );
      })}
      {visDocs.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
          No hay documentos con ese filtro.
        </p>
      )}
    </div>
  );
}

function ToggleVista({ modo, onCambio }: {
  modo: "lista" | "cuadricula"; onCambio: (m: "lista" | "cuadricula") => void;
}) {
  return (
    <div className="flex shrink-0 rounded-[10px] bg-slate-100 p-0.5">
      {(["lista", "cuadricula"] as const).map((m) => (
        <button key={m} type="button" onClick={() => onCambio(m)}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold ${
            modo === m ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
          }`}>
          {m === "lista" ? "📋 Lista" : "🔲 Cuadrícula"}
        </button>
      ))}
    </div>
  );
}

const CELDA: Record<string, { ico: string; color: string; bg: string; titulo: string }> = {
  ok: { ico: "✅", color: "#166534", bg: "#f0fdf4", titulo: "Al día" },
  porvenc: { ico: "⏰", color: "#92400e", bg: "#fef9c3", titulo: "Por vencer" },
  venc: { ico: "⛔", color: "#b91c1c", bg: "#fef2f2", titulo: "Vencido" },
  falta: { ico: "✕", color: "#94a3b8", bg: "#fafafa", titulo: "Falta" },
};

function VistaCuadricula({
  contratoId, tipo, items, docs,
}: {
  contratoId: string;
  tipo: "personal" | "equipo";
  items: Sujeto[];
  docs: DocumentoFila[];
}) {
  const [matriz, setMatriz] = useState<Matriz | null>(null);
  useEffect(() => {
    let vivo = true;
    Api.contratos.matriz(contratoId, { tipo, incluir_opcionales: true, page: 1, page_size: 100 })
      .then((m) => { if (vivo) setMatriz(m); })
      .catch(() => { if (vivo) setMatriz(null); });
    return () => { vivo = false; };
  }, [contratoId, tipo]);

  const dueno = tipo === "personal" ? "trabajador" : "equipo";
  const cols = useMemo(() => {
    if (matriz?.columnas?.length) return matriz.columnas.map((c) => ({ t: c.titulo, o: c.obligatorio }));
    const seen = new Map<string, boolean>();
    docs.filter((d) => d.dueno?.tipo === dueno).forEach((d) => {
      if (!seen.has(d.titulo)) seen.set(d.titulo, d.obligatorio);
    });
    return Array.from(seen.entries()).map(([t, o]) => ({ t, o }));
  }, [matriz, docs, dueno]);

  const estadoCelda = (sujetoId: string, titulo: string) => {
    if (matriz) {
      const colIdx = matriz.columnas.findIndex((c) => c.titulo === titulo);
      const fila = matriz.filas.find((f) => f.sujeto_id === sujetoId);
      const celda = colIdx >= 0 ? fila?.celdas.find((c) => c.col === colIdx) : undefined;
      if (!fila || !celda) return null;
      return { estado: celda.estado_calc, vence: celda.vence };
    }
    const d = docs.find((x) => x.dueno?.id === sujetoId && x.titulo === titulo);
    if (!d) return null;
    return { estado: d.estado_calc, vence: d.vence };
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center text-sm text-slate-500">
        Sin {tipo === "personal" ? "personal" : "equipos"} registrados en este contrato.
      </div>
    );
  }

  const hrefDe = (s: Sujeto) => tipo === "personal" ? `/personal/${s.id}` : `/equipos/${s.id}`;

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="min-w-full border-collapse">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 min-w-[190px] bg-slate-50 px-3 py-2 text-left text-xs font-bold text-slate-600">
                {tipo === "personal" ? "Trabajador" : "Equipo / Vehículo"}
              </th>
              {cols.map((c) => (
                <th key={c.t} title={`${c.t}${c.o ? " (obligatorio)" : " (opcional)"}`}
                  className="w-[98px] max-w-[98px] bg-slate-50 px-1.5 py-2 text-center text-[10px] font-bold leading-tight text-slate-600">
                  {c.t}{c.o ? <span className="text-rose-600"> *</span> : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="sticky left-0 z-10 bg-white px-3 py-2">
                  {tipo === "personal" ? (
                    <div className="flex items-center gap-2">
                      <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white"
                        style={{ background: colorAvatar(s.nombre) }}>
                        {iniNombre(s.nombre)}
                      </div>
                      <div>
                        <Link href={hrefDe(s)} className="text-xs font-semibold text-[#3D62F5] hover:underline">{s.nombre}</Link>
                        <div className="text-[10px] text-slate-400">{s.cargo ?? ""}</div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <Link href={hrefDe(s)} className="text-xs font-semibold text-[#3D62F5] hover:underline">
                        {s.patente ?? s.nombre}
                      </Link>
                      <div className="text-[10px] text-slate-400">{[s.marca, s.modelo].filter(Boolean).join(" ")}</div>
                    </div>
                  )}
                </td>
                {cols.map((c) => {
                  const cel = estadoCelda(s.id, c.t);
                  if (!cel) {
                    return <td key={c.t} className="bg-slate-50/60 px-1 py-2 text-center text-[11px] text-slate-300">—</td>;
                  }
                  const st = CELDA[cel.estado] ?? CELDA.falta;
                  return (
                    <td key={c.t} title={`${c.t} — ${st.titulo}`} className="px-1 py-2 text-center" style={{ background: st.bg }}>
                      <span className="text-sm" style={{ color: st.color }}>{st.ico}</span>
                      {cel.vence && (
                        <div className="whitespace-nowrap text-[9px] font-medium" style={{ color: st.color }}>{cel.vence}</div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[11px] text-slate-400">
        ✅ Al día &nbsp; ⏰ Por vencer &nbsp; ⛔ Vencido &nbsp; ✕ Falta &nbsp; — No aplica
        &nbsp;·&nbsp; <span className="text-rose-600">*</span> obligatorio
        &nbsp;·&nbsp; {cols.length} requisitos · {items.length} {tipo === "personal" ? "personas" : "equipos"}
      </p>
    </div>
  );
}

export function PanelPersonal({
  items, faena, cumplimiento, alertas, docs = [], plataformas = [],
  contratoId, contratoNombre, cargosLista = [], requisitosPreview = [], onCreado,
}: {
  items: Sujeto[]; faena: string; cumplimiento: number; alertas: Alerta[];
  docs?: DocumentoFila[]; plataformas?: string[];
  contratoId: string; contratoNombre: string;
  cargosLista?: CargoVinculo[]; requisitosPreview?: string[];
  onCreado?: (id: string, extra: { documentos: number; cargoCreado?: boolean }) => void;
}) {
  const [q, setQ] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [acred, setAcred] = useState("");
  const [cargo, setCargo] = useState("");
  const [vista, setVista] = useState<"lista" | "cuadricula">("lista");
  const [sofia, setSofia] = useState(false);
  const cargos = useMemo(
    () => Array.from(new Set(items.map((s) => s.cargo).filter(Boolean))) as string[],
    [items],
  );
  const vis = items.filter((s) => {
    const texto = `${s.nombre} ${s.rut ?? ""} ${s.cargo ?? ""}`.toLowerCase().includes(q.trim().toLowerCase());
    if (!texto) return false;
    if (filtro === "ok") { if (s.estado !== "ok") return false; }
    else if (filtro === "proc") { if (s.estado !== "proc" && s.estado !== "falta") return false; }
    else if (filtro === "baja") { if (s.estado !== "baja") return false; }
    if (cargo && s.cargo !== cargo) return false;
    if (acred === "completa" && s.stats.cumplimiento_pct < 70) return false;
    if (acred === "incompleta" && (s.stats.cumplimiento_pct < 40 || s.stats.cumplimiento_pct >= 70)) return false;
    if (acred === "sin" && s.stats.cumplimiento_pct >= 40) return false;
    return true;
  });
  const acreditados = items.filter((s) => s.stats.cumplimiento_pct >= 70).length;
  const porAcred = items.filter((s) => s.stats.cumplimiento_pct >= 40 && s.stats.cumplimiento_pct < 70).length;
  const vencidos = items.filter((s) => s.stats.cumplimiento_pct < 40 && s.estado !== "baja").length;
  const bajas = items.filter((s) => s.estado === "baja").length;
  const pct = (n: number) => (items.length ? Math.round((n / items.length) * 100) : 0);
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_240px]">
      <div>
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-800">Personal del contrato</h3>
            <p className="text-sm text-slate-500">Consulta y gestiona todo el personal asociado a este contrato.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ToggleVista modo={vista} onCambio={setVista} />
            <button type="button" className="btn-primary text-xs" onClick={() => setSofia(true)}>✨ Asignar con Sofía IA</button>
            <Link href="?tab=empresa" className="btn-ghost text-xs">↑ Subir documento</Link>
          </div>
        </div>
        <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          <Mini ico="👥" titulo="Total personal" valor={String(items.length)} sub="personas" />
          <Mini ico="✅" titulo="Acreditados" valor={String(acreditados)} sub={`${pct(acreditados)}% del total`} />
          <Mini ico="⏳" titulo="Por acreditar" valor={String(porAcred)} sub={`${pct(porAcred)}% del total`} />
          <Mini ico="⛔" titulo="Vencidos" valor={String(vencidos)} sub={`${pct(vencidos)}% del total`} />
          <Mini ico="⊖" titulo="Suspendidos" valor={String(bajas)} sub={`${pct(bajas)}% del total`} />
        </div>
        <BarraFiltros>
          <input className="input min-w-[220px] flex-1" placeholder="Buscar por nombre, RUT o cargo…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="todos">Estado: Todos</option>
            <option value="ok">Acreditados</option>
            <option value="proc">En proceso</option>
            <option value="baja">De baja</option>
          </select>
          <select className="input" value={acred} onChange={(e) => setAcred(e.target.value)}>
            <option value="">Acreditación: Todas</option>
            <option value="completa">Completa</option>
            <option value="incompleta">Incompleta</option>
            <option value="sin">Sin acreditar</option>
          </select>
          <select className="input" value={cargo} onChange={(e) => setCargo(e.target.value)}>
            <option value="">Cargo: Todos</option>
            {cargos.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="input" defaultValue="">
            <option value="">Faena: {faena}</option>
          </select>
          <select className="input" defaultValue="">
            <option value="">Plataforma: Todas</option>
          </select>
        </BarraFiltros>
        {vista === "cuadricula" ? (
          <VistaCuadricula contratoId={contratoId} tipo="personal" items={vis} docs={docs} />
        ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="tabla">
            <thead>
              <tr>
                <th>Nombre</th><th>RUT</th><th>Cargo</th><th>Faena</th><th>Plataformas</th>
                <th>Estado</th><th>Acreditación</th><th>Vencimiento</th><th>Últ. actualización</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {vis.map((s) => {
                const ac = labelAcred(s.stats.cumplimiento_pct);
                const prox = proximoDoc(s.id, docs);
                return (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: colorAvatar(s.nombre) }}>
                          {iniNombre(s.nombre)}
                        </div>
                        <div>
                          <Link href={`/personal/${s.id}`} className="font-medium text-[#3D62F5] hover:underline">{s.nombre}</Link>
                          {s.es_conductor && <div className="text-[10px] font-bold text-violet-600">Conductor</div>}
                        </div>
                      </div>
                    </td>
                    <td className="font-mono text-xs text-slate-500">{s.rut}</td>
                    <td className="text-sm">{s.cargo ?? "—"}</td>
                    <td className="text-xs">{faena}</td>
                    <td><ChipsPlat nombres={plataformas} /></td>
                    <td><Chip estado={s.estado} /></td>
                    <td>
                      <div className="flex flex-col gap-1">
                        {barraPct(s.stats.cumplimiento_pct)}
                        <span className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-bold ${ac.clase}`}>{ac.texto}</span>
                      </div>
                    </td>
                    <td className={`text-xs ${prox?.estado_calc === "venc" ? "font-semibold text-rose-500" : prox?.estado_calc === "porvenc" ? "text-amber-600" : "text-slate-500"}`}>
                      {prox?.vence ?? "—"}
                    </td>
                    <td className="text-xs text-slate-400">{prox?.archivos?.[0]?.created_at ? new Date(prox.archivos[0].created_at).toLocaleDateString("es-CL") : "Hoy"}</td>
                    <td><AccionesCelda href={`/personal/${s.id}`} label="Ver perfil" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {vis.length === 0 && <p className="p-4 text-sm text-slate-500">Sin personal con ese filtro.</p>}
          {vis.length > 0 && <PieTabla n={vis.length} total={items.length} unidad="personas" />}
        </div>
        )}
        <ModalSofia
          abierto={sofia}
          tipo="personal"
          contratoId={contratoId}
          contratoNombre={contratoNombre}
          cargos={cargosLista}
          requisitos={requisitosPreview}
          onCerrar={() => setSofia(false)}
          onCreado={(id, extra) => { setSofia(false); onCreado?.(id, extra); }}
        />
      </div>
      <aside className="space-y-3">
        <div className="rounded-xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-4 text-center shadow-sm">
          <div className="text-sm font-bold">Cumplimiento</div>
          <div className="mt-2 flex justify-center"><Donut pct={cumplimiento} /></div>
          <p className="mt-2 text-xs text-slate-500">{acreditados} de {items.length} al día</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <div className="mb-2 text-sm font-bold">Alertas del contrato</div>
          {alertas.slice(0, 3).map((a) => (
            <div key={a.id} className="mb-2 rounded-lg bg-slate-50 p-2 text-xs">
              <div className="font-semibold">{a.titulo}</div>
              <Chip estado={a.severidad} texto={SEVERIDAD_LABEL[a.severidad]} />
            </div>
          ))}
          {alertas.length === 0 && <p className="text-xs text-slate-500">Sin alertas activas.</p>}
        </div>
      </aside>
    </div>
  );
}

export function PanelEquipos({
  items, faena, cumplimiento, docs = [], plataformas = [],
  contratoId, contratoNombre, requisitosPreview = [], onCreado,
}: {
  items: Sujeto[]; faena: string; cumplimiento: number;
  docs?: DocumentoFila[]; plataformas?: string[];
  contratoId: string; contratoNombre: string;
  requisitosPreview?: string[];
  onCreado?: (id: string, extra: { documentos: number }) => void;
}) {
  const [q, setQ] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [acred, setAcred] = useState("");
  const [tipoEq, setTipoEq] = useState("");
  const [vista, setVista] = useState<"lista" | "cuadricula">("lista");
  const [sofia, setSofia] = useState(false);
  const tipos = useMemo(
    () => Array.from(new Set(items.map((s) => s.tipo_equipo).filter(Boolean))) as string[],
    [items],
  );
  const vis = items.filter((s) => {
    const texto = `${s.patente ?? ""} ${s.tipo_equipo ?? ""} ${s.marca ?? ""} ${s.modelo ?? ""}`.toLowerCase().includes(q.trim().toLowerCase());
    if (!texto) return false;
    if (filtro === "ok") { if (s.estado !== "ok") return false; }
    else if (filtro === "proc") { if (s.estado === "ok" || s.estado === "baja") return false; }
    else if (filtro === "baja") { if (s.estado !== "baja") return false; }
    if (tipoEq && s.tipo_equipo !== tipoEq) return false;
    if (acred === "completa" && s.stats.cumplimiento_pct < 70) return false;
    if (acred === "incompleta" && (s.stats.cumplimiento_pct < 40 || s.stats.cumplimiento_pct >= 70)) return false;
    if (acred === "sin" && s.stats.cumplimiento_pct >= 40) return false;
    return true;
  });
  const alDia = items.filter((s) => s.stats.cumplimiento_pct >= 70).length;
  const mant = items.filter((s) => s.stats.cumplimiento_pct >= 40 && s.stats.cumplimiento_pct < 70).length;
  const fuera = items.filter((s) => s.stats.cumplimiento_pct < 40 && s.estado !== "baja").length;
  const bajas = items.filter((s) => s.estado === "baja").length;
  const pct = (n: number) => (items.length ? Math.round((n / items.length) * 100) : 0);
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_240px]">
      <div>
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-800">Equipos y vehículos del contrato</h3>
            <p className="text-sm text-slate-500">Consulta y gestiona todos los equipos y vehículos asociados a este contrato.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ToggleVista modo={vista} onCambio={setVista} />
            <button type="button" className="btn-primary text-xs" onClick={() => setSofia(true)}>✨ Asignar con Sofía IA</button>
            <Link href="?tab=empresa" className="btn-ghost text-xs">↑ Subir documento</Link>
          </div>
        </div>
        <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          <Mini ico="🚛" titulo="Total equipos" valor={String(items.length)} sub="unidades" />
          <Mini ico="✅" titulo="Operativos" valor={String(alDia)} sub={`${pct(alDia)}% del total`} />
          <Mini ico="🔧" titulo="En mantención" valor={String(mant)} sub={`${pct(mant)}% del total`} />
          <Mini ico="❌" titulo="Fuera de servicio" valor={String(fuera)} sub={`${pct(fuera)}% del total`} />
          <Mini ico="⊖" titulo="Dados de baja" valor={String(bajas)} sub={`${pct(bajas)}% del total`} />
        </div>
        <BarraFiltros>
          <input className="input min-w-[220px] flex-1" placeholder="Buscar por patente, código interno o modelo…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" value={tipoEq} onChange={(e) => setTipoEq(e.target.value)}>
            <option value="">Tipo: Todos</option>
            {tipos.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="input" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="todos">Estado: Todos</option>
            <option value="ok">Operativos</option>
            <option value="proc">En proceso</option>
            <option value="baja">De baja</option>
          </select>
          <select className="input" value={acred} onChange={(e) => setAcred(e.target.value)}>
            <option value="">Acreditación: Todas</option>
            <option value="completa">Completa</option>
            <option value="incompleta">Incompleta</option>
            <option value="sin">Sin acreditar</option>
          </select>
          <select className="input" defaultValue="">
            <option value="">Faena: {faena}</option>
          </select>
          <select className="input" defaultValue="">
            <option value="">Plataforma: Todas</option>
          </select>
        </BarraFiltros>
        {vista === "cuadricula" ? (
          <VistaCuadricula contratoId={contratoId} tipo="equipo" items={vis} docs={docs} />
        ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="tabla">
            <thead>
              <tr>
                <th>Patente / Código interno</th><th>Tipo</th><th>Descripción / Modelo</th><th>Faena</th>
                <th>Plataformas</th><th>Estado</th><th>Acreditación</th><th>Vencimiento</th><th>Últ. mantención</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {vis.map((s, i) => {
                const ac = labelAcred(s.stats.cumplimiento_pct);
                const prox = proximoDoc(s.id, docs);
                const estLbl = s.estado === "baja" ? "Dado de baja" : s.stats.cumplimiento_pct < 40 ? "Fuera de servicio" : s.stats.cumplimiento_pct < 70 ? "En mantención" : "Operativo";
                return (
                  <tr key={s.id}>
                    <td>
                      <div className="font-mono text-xs font-semibold text-[#3D62F5]">
                        {s.patente ?? "—"} <span className="font-medium text-slate-400">/ {codigoInterno(s.id, i)}</span>
                      </div>
                    </td>
                    <td className="text-sm text-slate-500">{s.tipo_equipo ?? "—"}</td>
                    <td className="text-sm">{[s.marca, s.modelo].filter(Boolean).join(" ") || "—"}</td>
                    <td className="text-xs">{faena}</td>
                    <td><ChipsPlat nombres={plataformas} /></td>
                    <td><Chip estado={s.estado} texto={estLbl} /></td>
                    <td>
                      <div className="flex flex-col gap-1">
                        {barraPct(s.stats.cumplimiento_pct)}
                        <span className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-bold ${ac.clase}`}>{ac.texto === "Completa" ? "Acreditado" : ac.texto === "Incompleta" ? "Por acreditar" : "No acreditado"}</span>
                      </div>
                    </td>
                    <td className={`text-xs ${prox?.estado_calc === "venc" ? "font-semibold text-rose-500" : prox?.estado_calc === "porvenc" ? "text-amber-600" : "text-slate-500"}`}>
                      {prox?.vence ? (
                        <div>
                          <div className="font-semibold">{prox.vence}</div>
                          {prox.dias_para_vencer != null && <div className="text-[10px]">{prox.dias_para_vencer} días</div>}
                        </div>
                      ) : "—"}
                    </td>
                    <td className="text-xs text-slate-400">Hoy</td>
                    <td><AccionesCelda href={`/equipos/${s.id}`} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {vis.length === 0 && <p className="p-4 text-sm text-slate-500">Sin equipos con ese filtro.</p>}
          {vis.length > 0 && <PieTabla n={vis.length} total={items.length} unidad="equipos" />}
        </div>
        )}
        <ModalSofia
          abierto={sofia}
          tipo="equipo"
          contratoId={contratoId}
          contratoNombre={contratoNombre}
          requisitos={requisitosPreview}
          onCerrar={() => setSofia(false)}
          onCreado={(id, extra) => { setSofia(false); onCreado?.(id, extra); }}
        />
      </div>
      <aside>
        <div className="rounded-xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-4 text-center shadow-sm">
          <div className="text-sm font-bold">Cumplimiento</div>
          <div className="mt-2 flex justify-center"><Donut pct={cumplimiento} /></div>
          <p className="mt-2 text-xs text-slate-500">{alDia} de {items.length} operativos</p>
        </div>
      </aside>
    </div>
  );
}

function chipLim(estado?: string | null) {
  if (estado === "vigente") return { texto: "✓ Vigente", clase: "bg-emerald-100 text-emerald-700" };
  if (estado === "por_vencer") return { texto: "⏰ Por vencer", clase: "bg-amber-100 text-amber-800" };
  return { texto: "⏳ Pendiente", clase: "bg-rose-100 text-rose-700" };
}

function chipEmsi(estado?: string | null) {
  if (estado === "aprobado") return { texto: "✓ Aprobado", clase: "bg-violet-100 text-violet-800" };
  if (estado === "parcial") return { texto: "Parcial", clase: "bg-amber-50 text-amber-800" };
  return { texto: "Pendiente", clase: "bg-slate-100 text-slate-500" };
}

export function PanelLicencia({
  conductores, faena, sel, onSel, docs, onSubir, onEjemplo, subiendo, analizandoId, onQuitar,
}: {
  conductores: Sujeto[];
  faena: string;
  sel: string | null;
  onSel: (id: string) => void;
  docs: Documento[];
  onSubir: (id: string, file: File) => void;
  onEjemplo: (clave: string) => void;
  onQuitar?: (docId: string, archivoId: string) => void;
  subiendo: { docId: string; pct: number } | null;
  analizandoId: string | null;
}) {
  const [q, setQ] = useState("");
  const [lims, setLims] = useState<Record<string, LicenciaInterna | null>>({});
  useEffect(() => {
    let vivo = true;
    Promise.all(conductores.map((s) =>
      Api.licencia.detalle(s.id).then((r) => [s.id, r] as const).catch(() => [s.id, null] as const),
    )).then((pares) => {
      if (!vivo) return;
      setLims(Object.fromEntries(pares));
    });
    return () => { vivo = false; };
  }, [conductores]);
  const visCond = conductores.filter((s) =>
    `${s.nombre} ${s.rut ?? ""} ${s.cargo ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const vigentes = conductores.filter((s) => lims[s.id]?.estado === "vigente").length;
  const ok = docs.filter((d) => d.estado_calc === "ok").length;
  const totalDocs = docs.length || 9;
  const pct = Math.round((ok / totalDocs) * 100);
  const colorPct = pct >= 80 ? "text-emerald-600" : pct >= 50 ? "text-amber-600" : "text-red-600";
  const barra = pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="mx-auto max-w-[960px] space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-100 text-2xl">🪪</div>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-slate-800">Licencia Interna de Mina (LIM)</h3>
          <p className="text-sm text-slate-500">Tramitada vía EMSIPOR · Aplica a {conductores.length} conductores del contrato · {faena}</p>
        </div>
        <div className="text-right">
          <div className={`text-3xl font-black ${colorPct}`}>{pct}%</div>
          <div className="text-xs text-slate-500">{ok} de {totalDocs} docs</div>
        </div>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full ${barra}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-800">Conductores habilitados para LIM ({conductores.length})</h4>
          <span className="text-xs text-slate-500">{vigentes} con LIM vigente</span>
        </div>
        <BarraFiltros>
          <input className="input min-w-[220px] flex-1" placeholder="Buscar conductor por nombre o RUT…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" defaultValue="">
            <option value="">Faena: {faena}</option>
          </select>
        </BarraFiltros>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="tabla">
            <thead><tr><th>Conductor</th><th>N° LIM</th><th>Estado LIM</th><th>Vencimiento</th><th>EMSIPOR</th><th></th></tr></thead>
            <tbody>
              {visCond.map((s) => {
                const lim = lims[s.id];
                const est = chipLim(lim?.estado);
                const emsi = chipEmsi(lim?.emsipor_estado);
                return (
                  <tr key={s.id} className={sel === s.id ? "bg-blue-50" : "cursor-pointer"} onClick={() => onSel(s.id)}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="grid h-9 w-9 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-900">
                          {iniNombre(s.nombre)}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-800">{s.nombre}</div>
                          <div className="text-xs text-slate-400">{s.cargo ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="text-sm">{lim?.numero ?? "—"}</td>
                    <td><span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${est.clase}`}>{est.texto}</span></td>
                    <td className="text-xs text-slate-500">{lim?.vence ?? "—"}</td>
                    <td><span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${emsi.clase}`}>{emsi.texto}</span></td>
                    <td>
                      <Link href={`/personal/${s.id}`} className="btn-ghost px-2 py-1 text-xs" onClick={(e) => e.stopPropagation()}>
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {visCond.length === 0 && <p className="p-4 text-sm text-slate-500">No hay conductores marcados en este contrato.</p>}
        </div>
      </div>
      {sel && (
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-800">Documentos requeridos por EMSIPOR ({docs.length})</h4>
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">SIGA</span>
              <span className="rounded-lg bg-orange-100 px-2 py-0.5 text-[11px] font-bold text-orange-800">DIRECTIC</span>
              <span className="rounded-lg bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">Academia MLP</span>
              <span className="rounded-lg bg-violet-100 px-2 py-0.5 text-[11px] font-bold text-violet-800">EMSIPOR</span>
            </div>
          </div>
          <div className="mb-3 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <span>🤖</span>
            <p className="text-xs text-slate-600">
              Al subir cada documento, la <b>IA de ACREDITTIA</b> lo analiza automáticamente: detecta problemas de
              legibilidad, datos faltantes y estándares de faena no cumplidos.
            </p>
          </div>
          <div className="space-y-2.5">
            {docs.map((d, i) => {
              const cargado = d.estado_calc !== "falta";
              const analizando = analizandoId === d.id;
              const chip = analizando
                ? { texto: "🔄 Analizando...", clase: "bg-blue-100 text-blue-800" }
                : d.estado_calc === "ok" ? { texto: "✓ Cargado", clase: "bg-emerald-100 text-emerald-700" }
                : d.estado_calc === "venc" || d.estado_calc === "porvenc" ? { texto: "⚠ Con alertas", clase: "bg-rose-100 text-rose-700" }
                : { texto: "Pendiente", clase: "bg-slate-100 text-slate-500" };
              return (
                <article key={d.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start gap-3">
                    <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold ${cargado && !analizando ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      {cargado && !analizando ? "✓" : i + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-800">{d.titulo}</span>
                        <PlatChip nombre={d.plataforma ?? "EMSIPOR"} />
                        <span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${chip.clase}`}>{chip.texto}</span>
                      </div>
                      {analizando ? (
                        <p className="text-xs text-[#3D62F5]">IA analizando documento… verificando legibilidad y estándar de faena.</p>
                      ) : cargado ? (
                        <p className="text-xs text-emerald-600">✓ Documento en el expediente EMSIPOR.</p>
                      ) : (
                        <p className="text-xs italic text-slate-400">Sube el documento para que la IA lo analice automáticamente.</p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <label className="cursor-pointer rounded-lg bg-[#3D62F5] px-3 py-1.5 text-xs font-semibold text-white">
                        {subiendo?.docId === d.id ? `${subiendo.pct}%` : analizando ? "Analizando…" : "📎 Cargar"}
                        <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden"
                          onChange={(e) => { const f = e.target.files?.[0]; if (f) onSubir(d.id, f); e.target.value = ""; }} />
                      </label>
                      <button type="button" className="rounded-lg border border-blue-100 bg-slate-50 px-3 py-1 text-xs font-semibold text-[#3D62F5]" onClick={() => onEjemplo(d.ejemplo_clave ?? "")}>
                        📄 Ver ejemplo
                      </button>
                      {onQuitar && (d.archivos ?? []).map((a) => (
                        <button key={a.id} type="button" className="text-xs text-slate-400 hover:text-red-600" onClick={() => onQuitar(d.id, a.id)}>Quitar</button>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function PanelAlertas({ items, faena }: { items: Alerta[]; faena: string }) {
  const [sev, setSev] = useState("todas");
  const [q, setQ] = useState("");
  const [plat, setPlat] = useState("");
  const [estado, setEstado] = useState("");
  const cuenta = (s: string) => items.filter((a) => a.severidad === s).length;
  const plataformas = useMemo(
    () => Array.from(new Set(items.map((a) => a.plataforma).filter(Boolean))) as string[],
    [items],
  );
  const vis = items.filter((a) => {
    if (sev === "informativa") {
      if (!["informativa", "advertencia", "baja"].includes(a.severidad)) return false;
    } else if (sev !== "todas" && a.severidad !== sev) return false;
    if (plat && a.plataforma !== plat) return false;
    if (estado && a.estado !== estado) return false;
    const texto = `${a.titulo} ${a.descripcion ?? ""} ${a.plataforma ?? ""}`.toLowerCase();
    return texto.includes(q.trim().toLowerCase());
  });
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_280px]">
      <div>
        <h3 className="font-bold">Alertas IA — {faena}</h3>
        <p className="mb-3 text-sm text-slate-500">Riesgos detectados en los documentos y accesos de este contrato.</p>
        <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          <KpiSev label="Críticas" n={cuenta("critica")} clase="bg-red-50 text-red-700" />
          <KpiSev label="Altas" n={cuenta("alta")} clase="bg-orange-50 text-orange-800" />
          <KpiSev label="Medias" n={cuenta("media")} clase="bg-violet-50 text-violet-800" />
          <KpiSev label="Bajas" n={cuenta("baja") + cuenta("informativa")} clase="bg-emerald-50 text-emerald-800" />
          <KpiSev label="Resueltas" n={items.filter((a) => a.estado === "resuelta" || a.resuelta).length} clase="bg-green-50 text-green-800" />
        </div>
        <BarraFiltros>
          <input className="input min-w-[220px] flex-1" placeholder="Buscar alerta por descripción, tipo o plataforma…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" value={sev} onChange={(e) => setSev(e.target.value)}>
            <option value="todas">Severidad: Todas</option>
            <option value="critica">Crítica</option>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="informativa">Informativa</option>
          </select>
          <select className="input" value={plat} onChange={(e) => setPlat(e.target.value)}>
            <option value="">Plataforma: Todas</option>
            {plataformas.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="input" value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Estado: Todos</option>
            <option value="nueva">Nueva</option>
            <option value="en_progreso">En progreso</option>
            <option value="bloqueante">Bloqueante</option>
            <option value="informativa">Informativa</option>
            <option value="resuelta">Resuelta</option>
          </select>
        </BarraFiltros>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="tabla">
            <thead><tr><th>Severidad</th><th>Descripción</th><th>Plataforma</th><th>Nivel</th><th>Detectado</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              {vis.map((a) => (
                <tr key={a.id}>
                  <td><Chip estado={a.severidad} texto={SEVERIDAD_LABEL[a.severidad]} /></td>
                  <td><div className="font-semibold">{a.titulo}</div><div className="text-xs text-slate-500">{a.descripcion}</div></td>
                  <td><PlatChip nombre={a.plataforma} /></td>
                  <td><Chip estado={a.severidad} texto={SEVERIDAD_LABEL[a.severidad]} /></td>
                  <td className="whitespace-nowrap text-xs text-slate-500">{new Date(a.created_at).toLocaleString("es-CL")}</td>
                  <td><Chip estado={a.estado} /></td>
                  <td><AccionesCelda href={`/alertas?id=${a.id}`} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {vis.length === 0 && <p className="p-4 text-sm text-slate-500">Sin alertas para este filtro.</p>}
          {vis.length > 0 && <PieTabla n={vis.length} total={items.length} unidad="alertas" />}
        </div>
      </div>
      <aside className="space-y-3">
        <div className="rounded-xl border border-slate-200 p-4">
          <div className="mb-2 flex items-center gap-2">
            <div className="text-sm font-bold">Insights IA</div>
            <span className="rounded-md bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">BETA</span>
          </div>
          <p className="mb-3 text-xs text-slate-500">Análisis del contrato según las alertas abiertas, de mayor a menor urgencia.</p>
          {items.filter((a) => !a.resuelta).slice(0, 4).map((a) => (
            <div key={a.id} className="mb-2 rounded-xl bg-slate-50 p-3 text-xs">
              <div className="font-bold text-slate-800">{a.titulo}</div>
              <p className="mt-1 text-slate-600">{a.descripcion}</p>
              <Link href={`/alertas?id=${a.id}`} className="mt-1 inline-block font-semibold text-[#3D62F5]">Ver recomendación →</Link>
            </div>
          ))}
          {items.length === 0 && <p className="text-xs text-slate-500">Nada que destacar.</p>}
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 text-sm font-bold">Acciones recomendadas</div>
          {items.filter((a) => !a.resuelta).slice(0, 4).map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-2 border-b border-slate-100 py-2 last:border-0">
              <span className="text-xs text-slate-700">{a.titulo}</span>
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">1</span>
            </div>
          ))}
          <Link href="/alertas" className="mt-2 block text-xs font-semibold text-[#3D62F5]">Ver todas las acciones →</Link>
        </div>
      </aside>
    </div>
  );
}

const TIPO_HIST: Record<string, { label: string; clase: string }> = {
  creacion: { label: "Creación", clase: "bg-green-100 text-green-800" },
  actualizacion: { label: "Actualización", clase: "bg-blue-100 text-blue-800" },
  subida_documento: { label: "Subida de documento", clase: "bg-violet-100 text-violet-800" },
  subida: { label: "Subida de documento", clase: "bg-violet-100 text-violet-800" },
  asignacion: { label: "Asignación", clase: "bg-amber-100 text-amber-800" },
  alerta_ia: { label: "Alerta IA", clase: "bg-rose-100 text-rose-800" },
  alerta: { label: "Alerta IA", clase: "bg-rose-100 text-rose-800" },
  visualizacion: { label: "Visualización", clase: "bg-emerald-50 text-emerald-800" },
  comentario: { label: "Comentario", clase: "bg-orange-50 text-orange-800" },
};

const ROL_HIST: Record<string, string> = {
  admin: "Administrador",
  company: "Jefe de acreditaciones",
  contract_admin: "ADC / Admin. de contrato",
};

function pillTipo(tipo: string) {
  const exacto = TIPO_HIST[tipo];
  if (exacto) return exacto;
  const clave = Object.keys(TIPO_HIST).find((k) => tipo.toLowerCase().includes(k));
  return clave ? TIPO_HIST[clave] : { label: etiquetaTipo(tipo), clase: "bg-slate-100 text-slate-600" };
}

function rolHist(rol?: string | null) {
  if (!rol) return "Automático";
  return ROL_HIST[rol] ?? rol;
}

export function PanelHistorial({ items }: { items: ActividadFila[] }) {
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("todos");
  const [modulo, setModulo] = useState("todos");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [detalle, setDetalle] = useState<ActividadFila | null>(null);
  const tipos = useMemo(() => Array.from(new Set(items.map((h) => h.tipo))).filter(Boolean), [items]);
  const modulos = useMemo(() => Array.from(new Set(items.map((h) => h.modulo))).filter(Boolean), [items]);
  const vis = items.filter((h) => {
    if (tipo !== "todos" && h.tipo !== tipo) return false;
    if (modulo !== "todos" && h.modulo !== modulo) return false;
    const dia = h.created_at.slice(0, 10);
    if (desde && dia < desde) return false;
    if (hasta && dia > hasta) return false;
    return `${h.descripcion} ${h.modulo} ${h.usuario?.nombre ?? ""} ${h.plataforma ?? ""}`
      .toLowerCase()
      .includes(q.trim().toLowerCase());
  });
  return (
    <div>
      <h3 className="font-bold text-slate-800">Historial del contrato</h3>
      <p className="mb-3 text-sm text-slate-500">Registro de todas las actividades y cambios realizados en este contrato.</p>
      <BarraFiltros>
        <input className="input min-w-[220px] flex-1" placeholder="Buscar por actividad, usuario o detalle…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="todos">Tipo de actividad: Todas</option>
          {tipos.map((t) => <option key={t} value={t}>{pillTipo(t).label}</option>)}
        </select>
        <select className="input" value={modulo} onChange={(e) => setModulo(e.target.value)}>
          <option value="todos">Módulo: Todos</option>
          {modulos.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <input className="input min-w-[140px]" type="date" value={desde} onChange={(e) => setDesde(e.target.value)} title="Desde" />
        <input className="input min-w-[140px]" type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} title="Hasta" />
        <button type="button" className="btn-ghost text-xs">🔽 Filtros</button>
      </BarraFiltros>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="tabla">
          <thead>
            <tr>
              <th>Fecha y hora</th>
              <th>Tipo de actividad</th>
              <th>Módulo</th>
              <th>Descripción</th>
              <th>Usuario</th>
              <th>Plataforma</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {vis.map((h) => {
              const pill = pillTipo(h.tipo);
              const nombre = h.usuario?.nombre || (h.usuario ? h.usuario.email : null);
              return (
                <tr key={h.id}>
                  <td className="whitespace-nowrap text-xs text-slate-500">
                    {new Date(h.created_at).toLocaleString("es-CL", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td>
                    <span className={`inline-block rounded-lg px-2 py-0.5 text-[11px] font-bold ${pill.clase}`}>
                      {pill.label}
                    </span>
                  </td>
                  <td className="text-sm text-slate-500">{h.modulo}</td>
                  <td className="text-sm text-slate-800">{h.descripcion}</td>
                  <td>
                    <div className="text-sm text-slate-800">{nombre ?? "Sistema IA"}</div>
                    <div className="text-xs text-slate-400">{nombre ? rolHist(h.usuario?.rol) : "Automático"}</div>
                  </td>
                  <td><PlatChip nombre={h.plataforma} /></td>
                  <td>
                    <button
                      type="button"
                      className="text-xs font-semibold text-[#3D62F5] hover:underline"
                      onClick={() => setDetalle(h)}
                    >
                      Ver detalle
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {vis.length === 0 && <p className="p-4 text-sm text-slate-500">Sin movimientos para este filtro.</p>}
        {vis.length > 0 && <PieTabla n={vis.length} total={items.length} unidad="actividades" />}
      </div>
      <Modal abierto={!!detalle} titulo="Detalle de la actividad" onCerrar={() => setDetalle(null)}>
        {detalle && (
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Fecha y hora</dt>
              <dd className="mt-0.5 text-slate-800">{new Date(detalle.created_at).toLocaleString("es-CL")}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Tipo</dt>
              <dd className="mt-0.5">
                <span className={`inline-block rounded-lg px-2 py-0.5 text-[11px] font-bold ${pillTipo(detalle.tipo).clase}`}>
                  {pillTipo(detalle.tipo).label}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Módulo</dt>
              <dd className="mt-0.5 text-slate-800">{detalle.modulo}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Descripción</dt>
              <dd className="mt-0.5 text-slate-800">{detalle.descripcion}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Usuario</dt>
              <dd className="mt-0.5 text-slate-800">
                {detalle.usuario?.nombre ?? detalle.usuario?.email ?? "Sistema IA"}
                <span className="block text-xs text-slate-400">{detalle.usuario ? rolHist(detalle.usuario.rol) : "Automático"}</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Plataforma</dt>
              <dd className="mt-0.5"><PlatChip nombre={detalle.plataforma} /></dd>
            </div>
          </dl>
        )}
      </Modal>
    </div>
  );
}

const SECCIONES: { id: Ambito; label: string; icono: string }[] = [
  { id: "empresa", label: "Empresa", icono: "🏢" },
  { id: "personal", label: "Personal", icono: "👤" },
  { id: "equipo", label: "Equipos", icono: "🚛" },
];

function claveVinculo(tipo: string, ref: string | null) {
  return `${tipo}:${ref ?? ""}`;
}

type PropArranque = { ambito: Ambito; titulo: string; obligatorio: boolean; confianza: number };

export function PanelRequisitosContrato({
  vinculos, requisitos, cargos, base, personalizados, contratoId, onAgregar, onEliminar, onConfirmados, areas = [],
}: {
  vinculos: VinculoContrato[];
  requisitos: RequisitoContratoFila[];
  cargos: CargoVinculo[];
  base: number;
  personalizados: number;
  contratoId: string;
  areas?: { id: string; nombre: string }[];
  onAgregar: (body: {
    vinculo_tipo: VinculoTipo; vinculo_ref: string | null; ambito: Ambito;
    titulo: string; obligatorio: boolean; cargo_id: string | null;
  }) => Promise<void>;
  onEliminar: (id: string) => Promise<void>;
  onConfirmados?: () => void;
}) {
  const [alta, setAlta] = useState<{ v: VinculoContrato; ambito: Ambito } | null>(null);
  const [titulo, setTitulo] = useState("");
  const [obligatorio, setObligatorio] = useState(true);
  const [cargoId, setCargoId] = useState("");
  const [aviso, setAviso] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [q, setQ] = useState("");
  const [ambito, setAmbito] = useState("");
  const [arranque, setArranque] = useState<{
    estado: "idle" | "leyendo" | "propuesta" | "ok" | "error";
    archivo?: string;
    items?: PropArranque[];
    sel?: string[];
    msg?: string;
  }>({ estado: "idle" });
  const nombreCargo = new Map(cargos.map((c) => [c.id, c.nombre]));
  const coincideReq = (r: RequisitoContratoFila) => {
    if (ambito && r.ambito !== ambito) return false;
    return `${r.titulo} ${r.ambito}`.toLowerCase().includes(q.trim().toLowerCase());
  };

  const abrir = (v: VinculoContrato, ambito: Ambito) => {
    setAlta({ v, ambito });
    setTitulo("");
    setObligatorio(true);
    setCargoId("");
    setAviso("");
  };

  const confirmar = async () => {
    if (!alta) return;
    const nombre = titulo.trim();
    if (!nombre) { setAviso("Ingresa el nombre del requisito"); return; }
    setGuardando(true);
    setAviso("");
    try {
      await onAgregar({
        vinculo_tipo: alta.v.tipo,
        vinculo_ref: alta.v.tipo === "plataforma" ? alta.v.ref : null,
        ambito: alta.ambito,
        titulo: nombre,
        obligatorio,
        cargo_id: alta.ambito === "personal" && cargoId ? cargoId : null,
      });
      setAlta(null);
    } catch (e) {
      setAviso(mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-bold text-slate-800">Requisitos del contrato</h3>
        <p className="text-sm text-slate-500">
          Cada requisito queda ligado a una plataforma, a la Carpeta de Arranque, o marcado como Otro —
          y puede ser obligatorio u opcional. Asigna además un área del contrato para que las
          notificaciones lleguen a los encargados indicados.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Mini titulo="Vínculos disponibles" valor={String(vinculos.length)} sub="plataformas + arranque + otro" />
        <Mini titulo="Requisitos base ACREDITTIA" valor={String(base)} sub="ya mapeados para esta faena" />
        <Mini titulo="Requisitos personalizados" valor={String(personalizados)} sub="agregados por ti" />
        <Mini titulo="Cargos en este contrato" valor={String(cargos.length)} sub="puedes exigir por cargo" />
      </div>
      <BarraFiltros>
        <input className="input min-w-[220px] flex-1" placeholder="Buscar requisito por nombre…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={ambito} onChange={(e) => setAmbito(e.target.value)}>
          <option value="">Ámbito: Todos</option>
          <option value="empresa">Empresa</option>
          <option value="personal">Personal</option>
          <option value="equipo">Equipos</option>
          <option value="emsipor">EMSIPOR</option>
        </select>
      </BarraFiltros>
      {vinculos.map((v) => {
        const mios = requisitos.filter((r) => claveVinculo(r.vinculo_tipo, r.vinculo_ref) === claveVinculo(v.tipo, v.ref) && coincideReq(r));
        const extra = mios.filter((r) => r.ambito === "emsipor");
        return (
          <section key={claveVinculo(v.tipo, v.ref)} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="rounded-lg bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-800">{v.nombre}</span>
              <span className="text-xs text-slate-500">{mios.length} requisito{mios.length === 1 ? "" : "s"}</span>
            </div>
            {v.tipo === "arranque" && (
              <CajaArranque
                contratoId={contratoId}
                estado={arranque}
                onEstado={setArranque}
                onConfirmados={onConfirmados}
              />
            )}
            {SECCIONES.map((s) => (
              <SeccionReq key={s.id} seccion={s} filas={mios.filter((r) => r.ambito === s.id)}
                nombreCargo={nombreCargo} onAgregar={() => abrir(v, s.id)} onEliminar={onEliminar}
                contratoId={contratoId} areas={areas} vinculoLabel={v.nombre} />
            ))}
            {extra.length > 0 && (
              <SeccionReq seccion={{ id: "emsipor", label: "EMSIPOR", icono: "🪪" }} filas={extra}
                nombreCargo={nombreCargo} onAgregar={() => abrir(v, "emsipor")} onEliminar={onEliminar}
                contratoId={contratoId} areas={areas} vinculoLabel={v.nombre} />
            )}
          </section>
        );
      })}

      <Modal abierto={!!alta} titulo="Agregar requisito" onCerrar={() => setAlta(null)}>
        {alta && (
          <div className="space-y-3 text-sm">
            <p className="text-slate-500">
              Vínculo: <b>{alta.v.nombre}</b> · {SECCIONES.find((s) => s.id === alta.ambito)?.label ?? alta.ambito}
            </p>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-600">Nombre del requisito</span>
              <input className="input w-full" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej: Certificado de inducción" />
            </label>
            {alta.ambito === "personal" && (
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">Cargo</span>
                <select className="input w-full" value={cargoId} onChange={(e) => setCargoId(e.target.value)}>
                  <option value="">Todos los cargos</option>
                  {cargos.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </label>
            )}
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-600">Exigencia</span>
              <select className="input w-full" value={obligatorio ? "1" : "0"} onChange={(e) => setObligatorio(e.target.value === "1")}>
                <option value="1">Obligatorio</option>
                <option value="0">Opcional</option>
              </select>
            </label>
            {aviso && <p className="text-sm text-red-600">{aviso}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-ghost" onClick={() => setAlta(null)}>Cancelar</button>
              <button type="button" className="btn-primary" disabled={guardando} onClick={confirmar}>
                {guardando ? "Agregando…" : "Agregar"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function parsePropuesta(campos: Record<string, unknown>): PropArranque[] {
  const out: PropArranque[] = [];
  for (const ambito of ["empresa", "personal", "equipo"] as Ambito[]) {
    const lista = campos[ambito];
    if (!Array.isArray(lista)) continue;
    for (const raw of lista) {
      if (!raw || typeof raw !== "object") continue;
      const item = raw as { titulo?: unknown; obligatorio?: unknown; confianza?: unknown };
      const titulo = String(item.titulo ?? "").trim();
      if (!titulo) continue;
      out.push({
        ambito,
        titulo,
        obligatorio: item.obligatorio !== false,
        confianza: Number(item.confianza ?? 0),
      });
    }
  }
  return out;
}

function claveProp(p: PropArranque) {
  return `${p.ambito}:${p.titulo.toLowerCase()}`;
}

function CajaArranque({
  contratoId, estado, onEstado, onConfirmados,
}: {
  contratoId: string;
  estado: {
    estado: "idle" | "leyendo" | "propuesta" | "ok" | "error";
    archivo?: string; items?: PropArranque[]; sel?: string[]; msg?: string;
  };
  onEstado: (s: {
    estado: "idle" | "leyendo" | "propuesta" | "ok" | "error";
    archivo?: string; items?: PropArranque[]; sel?: string[]; msg?: string;
  }) => void;
  onConfirmados?: () => void;
}) {
  const [confirmando, setConfirmando] = useState(false);

  const leer = async (file: File) => {
    onEstado({ estado: "leyendo", archivo: file.name });
    try {
      const tmp = await Api.subirTemporal(file, "carpeta_arranque");
      const job = await Api.contratos.carpetaArranque(contratoId, tmp.blob_path, tmp.filename);
      const rev = await Api.esperarRevision(job.job_id, { timeoutMs: 120000 });
      if (rev.status === "failed") {
        onEstado({ estado: "error", archivo: file.name, msg: rev.error || "No se pudo leer el archivo." });
        return;
      }
      const items = parsePropuesta(rev.campos_extraidos ?? {});
      onEstado({
        estado: "propuesta",
        archivo: file.name,
        items,
        sel: items.map(claveProp),
        msg: (rev.campos_extraidos?.fuente as string) || undefined,
      });
    } catch (e) {
      onEstado({ estado: "error", archivo: file.name, msg: mensajeError(e) });
    }
  };

  const toggle = (clave: string) => {
    const sel = new Set(estado.sel ?? []);
    if (sel.has(clave)) sel.delete(clave); else sel.add(clave);
    onEstado({ ...estado, sel: Array.from(sel) });
  };

  const confirmar = async () => {
    const items = (estado.items ?? []).filter((p) => (estado.sel ?? []).includes(claveProp(p)));
    if (items.length === 0) {
      onEstado({ ...estado, msg: "Selecciona al menos un requisito." });
      return;
    }
    setConfirmando(true);
    try {
      const res = await Api.contratos.crearRequisitos(
        contratoId,
        items.map((p) => ({
          vinculo_tipo: "arranque",
          vinculo_ref: null,
          ambito: p.ambito,
          titulo: p.titulo,
          obligatorio: p.obligatorio,
          origen: "arranque",
        })),
        { bulk: true, aplicar_retroactivo: true },
      );
      const creados = Number((res as { creados?: number }).creados ?? items.length);
      const omitidos = ((res as { omitidos?: string[] }).omitidos ?? []).length;
      onEstado({
        estado: "ok",
        archivo: estado.archivo,
        msg: `${creados} requisitos confirmados${omitidos ? `; ${omitidos} ya existían` : ""} desde "${estado.archivo}".`,
      });
      onConfirmados?.();
    } catch (e) {
      onEstado({ ...estado, msg: mensajeError(e) });
    } finally {
      setConfirmando(false);
    }
  };

  if (estado.estado === "leyendo") {
    return (
      <div className="mb-4 flex items-center justify-center gap-3 rounded-xl border-2 border-amber-300 bg-amber-50 px-4 py-4">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
        <span className="text-sm font-semibold text-amber-900">
          Leyendo “{estado.archivo}” y detectando requisitos…
        </span>
      </div>
    );
  }

  if (estado.estado === "propuesta" && estado.items) {
    const grupos = (["empresa", "personal", "equipo"] as Ambito[]).map((amb) => ({
      amb,
      items: estado.items!.filter((p) => p.ambito === amb),
    })).filter((g) => g.items.length > 0);
    return (
      <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-lg bg-amber-600 text-[11px] font-black text-white">IA</span>
          <span className="text-sm font-bold text-amber-950">
            {estado.items.length} requisitos detectados{estado.archivo ? ` en “${estado.archivo}”` : ""}
          </span>
          {estado.msg && <span className="text-[11px] text-amber-800">· {estado.msg}</span>}
        </div>
        <p className="mb-3 text-xs text-amber-900">
          Confirma los que quieras agregar. Los duplicados se omiten solos.
        </p>
        <div className="mb-3 max-h-56 space-y-3 overflow-y-auto rounded-lg bg-white/70 p-3">
          {grupos.map((g) => (
            <div key={g.amb}>
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-amber-900">{g.amb}</div>
              {g.items.map((p) => {
                const k = claveProp(p);
                const on = (estado.sel ?? []).includes(k);
                return (
                  <label key={k} className="flex items-center gap-2 py-1 text-sm">
                    <input type="checkbox" checked={on} onChange={() => toggle(k)} />
                    <span className="flex-1 text-slate-800">{p.titulo}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${p.obligatorio ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-500"}`}>
                      {p.obligatorio ? "Obligatorio" : "Opcional"}
                    </span>
                    <span className="text-[10px] text-slate-400">{Math.round(p.confianza * 100)}%</span>
                  </label>
                );
              })}
            </div>
          ))}
        </div>
        {estado.msg && estado.items.length === 0 && <p className="mb-2 text-xs text-amber-900">{estado.msg}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary text-xs" disabled={confirmando} onClick={() => void confirmar()}>
            {confirmando ? "Confirmando…" : `Confirmar ${estado.sel?.length ?? 0} requisitos`}
          </button>
          <button type="button" className="btn-ghost text-xs" onClick={() => onEstado({ estado: "idle" })}>
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  if (estado.estado === "ok") {
    return (
      <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
        <span className="grid h-6 w-6 place-items-center rounded-lg bg-emerald-600 text-[11px] font-black text-white">✓</span>
        <span className="text-sm font-semibold text-emerald-800">{estado.msg}</span>
        <button type="button" className="ml-auto text-xs font-semibold text-[#3D62F5] hover:underline"
          onClick={() => onEstado({ estado: "idle" })}>
          Subir otro
        </button>
      </div>
    );
  }

  if (estado.estado === "error") {
    return (
      <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
        {estado.msg || "No se pudo leer el archivo."}
        <button type="button" className="ml-2 font-semibold text-[#3D62F5] hover:underline"
          onClick={() => onEstado({ estado: "idle" })}>
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <label className="mb-4 flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 px-4 py-4 text-center transition hover:bg-amber-100/70">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span>📤</span>
        <span className="text-sm font-bold text-amber-900">Subir Excel o documento de Carpeta de Arranque</span>
        <span className="rounded-md bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-950">IA AUTOMÁTICO</span>
      </div>
      <p className="text-xs text-amber-900">
        Sube el checklist de arranque (.xlsx, .csv, .pdf) y ACREDITTIA detecta los requisitos por ti.
      </p>
      <input type="file" accept=".xlsx,.xls,.csv,.pdf,.doc,.docx" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) void leer(f); e.target.value = ""; }} />
    </label>
  );
}

function SeccionReq({ seccion, filas, nombreCargo, onAgregar, onEliminar, contratoId, areas = [], vinculoLabel }: {
  seccion: { id: Ambito; label: string; icono: string };
  filas: RequisitoContratoFila[];
  nombreCargo: Map<string, string>;
  onAgregar: () => void;
  onEliminar: (id: string) => Promise<void>;
  contratoId?: string;
  areas?: { id: string; nombre: string }[];
  vinculoLabel?: string;
}) {
  return (
    <div className="mt-3">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-bold text-[#3D62F5]">{seccion.icono} {seccion.label}</span>
        <button type="button" className="btn-ghost text-xs" onClick={onAgregar}>+ Agregar</button>
      </div>
      {filas.length === 0 && <p className="py-1 text-xs text-slate-400">Sin requisitos.</p>}
      {filas.map((r) => {
        const claveArea = r.id ?? r.template_id ?? r.titulo;
        return (
        <div key={`${r.origen}-${r.id ?? r.template_id}-${r.titulo}`} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-2">
          <div className="min-w-0">
            <span className="text-sm text-slate-800">{r.titulo}</span>
            {seccion.id === "personal" && (
              <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                {r.cargo_id ? (nombreCargo.get(r.cargo_id) ?? "Cargo") : "Todos los cargos"}
              </span>
            )}
            {vinculoLabel && (
              <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                {vinculoLabel}
              </span>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${r.obligatorio ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-500"}`}>
              {r.obligatorio ? "Obligatorio" : "Opcional"}
            </span>
            {contratoId && areas.length > 0 && (
              <AreaSelectLocal contratoId={contratoId} requisitoKey={claveArea} areas={areas} />
            )}
            {r.origen === "base" ? (
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">Base ACREDITTIA</span>
            ) : r.id && (
              <button type="button" className="text-xs text-slate-400 hover:text-red-600" title="Quitar" onClick={() => onEliminar(r.id!)}>✕</button>
            )}
          </div>
        </div>
        );
      })}
    </div>
  );
}

function AreaSelectLocal({
  contratoId, requisitoKey, areas,
}: {
  contratoId: string;
  requisitoKey: string;
  areas: { id: string; nombre: string }[];
}) {
  const [val, setVal] = useState("");
  useEffect(() => {
    import("@/lib/front-only").then(({ cargarAreasReq }) => {
      setVal(cargarAreasReq(contratoId)[requisitoKey] ?? "");
    });
  }, [contratoId, requisitoKey]);
  return (
    <select
      className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-700"
      value={val}
      title="Área responsable (notificaciones)"
      onChange={(e) => {
        const next = e.target.value;
        setVal(next);
        import("@/lib/front-only").then(({ cargarAreasReq, guardarAreasReq }) => {
          const mapa = cargarAreasReq(contratoId);
          mapa[requisitoKey] = next;
          guardarAreasReq(contratoId, mapa);
        });
      }}
    >
      <option value="">Área…</option>
      {areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
    </select>
  );
}

function etiquetaTipo(t: string) {
  return t.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\bIa\b/g, "IA");
}

function Mini({ titulo, valor, sub, ico }: { titulo: string; valor: string; sub: string; ico?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
      {ico && <span className="text-lg">{ico}</span>}
      <div>
        <div className="text-[11px] text-slate-500">{titulo}</div>
        <div className="text-xl font-black leading-none text-slate-900">{valor}</div>
        <div className="mt-0.5 text-[11px] text-slate-400">{sub}</div>
      </div>
    </div>
  );
}

const AVATARES = ["#3D62F5", "#0E9384", "#8A63D2", "#C1663A", "#0891B2", "#B45309", "#7C3AED"];

function colorAvatar(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h + s.charCodeAt(i) * 17) % AVATARES.length;
  return AVATARES[h];
}

function iniNombre(nombre: string) {
  return nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
}

function barraPct(pct: number) {
  const color = pct >= 70 ? "#10B981" : pct >= 40 ? "#F59E0B" : "#EF4444";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
      </div>
      <span className="text-xs font-bold" style={{ color }}>{pct}%</span>
    </div>
  );
}

function labelAcred(pct: number) {
  if (pct >= 70) return { texto: "Completa", clase: "bg-emerald-50 text-emerald-700" };
  if (pct >= 40) return { texto: "Incompleta", clase: "bg-amber-50 text-amber-800" };
  return { texto: "Sin acreditar", clase: "bg-rose-50 text-rose-700" };
}

function KpiSev({ label, n, clase }: { label: string; n: number; clase: string }) {
  return (
    <div className={`rounded-xl p-3 ${clase}`}>
      <div className="text-2xl font-black">{n}</div>
      <div className="text-xs font-semibold">{label}</div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Chip, Modal } from "@/components/ui";
import {
  cargarLaboral, guardarLaboral, kpisLaboral,
  type DocLab, type EstadoLab, type PeriodoLab, type PeriodoNuevo,
} from "@/lib/front-only";

const ESTILO: Record<EstadoLab, { texto: string; clase: string }> = {
  pendiente: { texto: "Pendiente", clase: "bg-slate-100 text-slate-600" },
  cargado: { texto: "En auditoría", clase: "bg-blue-50 text-blue-800" },
  aprobado: { texto: "Aprobado", clase: "bg-emerald-50 text-emerald-700" },
  observado: { texto: "Observado", clase: "bg-amber-50 text-amber-800" },
  rechazado: { texto: "Rechazado", clase: "bg-rose-50 text-rose-700" },
};

const REQ_BASE = [
  { titulo: "Libro de remuneraciones", tipo: "empresa" as const },
  { titulo: "Cotizaciones AFP", tipo: "empresa" as const },
  { titulo: "Cotizaciones de salud", tipo: "empresa" as const },
  { titulo: "Certificado Mutual", tipo: "empresa" as const },
  { titulo: "F30-1 Dirección del Trabajo", tipo: "empresa" as const },
  { titulo: "Contrato de trabajo", tipo: "trabajador" as const },
  { titulo: "Liquidación de sueldo", tipo: "trabajador" as const },
];

type Vista = "tablero" | "documentos" | "auditoria" | "alertas";

export default function ControlLaboral({
  contratoFiltro, contratoNombre,
}: {
  contratoFiltro?: string;
  contratoNombre?: string;
}) {
  const [estado, setEstado] = useState(cargarLaboral);
  const [periodoId, setPeriodoId] = useState(() =>
    estado.periodos.find((p) => p.estado === "abierto")?.id ?? estado.periodos[0]?.id ?? "");
  const [vista, setVista] = useState<Vista>("tablero");
  const [q, setQ] = useState("");
  const [filtroEst, setFiltroEst] = useState("");
  const [sel, setSel] = useState<DocLab | null>(null);
  const [obs, setObs] = useState("");
  const [nuevo, setNuevo] = useState(false);
  const [formP, setFormP] = useState<PeriodoNuevo>({ etiqueta: "", desde: "", hasta: "", cierra: "" });

  const persist = (next: typeof estado) => {
    setEstado(next);
    guardarLaboral(next);
  };

  const periodo = estado.periodos.find((p) => p.id === periodoId) ?? estado.periodos[0];
  const docs = useMemo(() => {
    let list = estado.docs.filter((d) => d.periodoId === periodo?.id);
    if (contratoFiltro) list = list.filter((d) => d.contrato === contratoFiltro || d.contrato === contratoNombre);
    if (filtroEst) list = list.filter((d) => d.estado === filtroEst);
    const t = q.trim().toLowerCase();
    if (t) list = list.filter((d) => `${d.titulo} ${d.sujeto} ${d.contrato}`.toLowerCase().includes(t));
    return list;
  }, [estado.docs, periodo?.id, contratoFiltro, contratoNombre, filtroEst, q]);

  const kpis = kpisLaboral(docs);
  const diasCierre = periodo
    ? Math.max(0, Math.round((new Date(periodo.cierra).getTime() - Date.now()) / 86400000))
    : 0;

  const mutar = (id: string, cambio: Partial<DocLab>, evento?: DocLab["observaciones"][number]) => {
    persist({
      ...estado,
      docs: estado.docs.map((d) => d.id !== id ? d : {
        ...d, ...cambio,
        observaciones: evento ? [evento, ...d.observaciones] : d.observaciones,
      }),
    });
    setSel((s) => (s && s.id === id ? { ...s, ...cambio, observaciones: evento ? [evento, ...s.observaciones] : s.observaciones } : s));
  };

  const ahora = () => new Date().toISOString();
  const evento = (tipo: DocLab["observaciones"][number]["tipo"], texto: string): DocLab["observaciones"][number] => ({
    id: `ev${Date.now()}`, autor: "Tú", texto, at: ahora(), tipo,
  });

  const cargarArchivo = (d: DocLab, file: File) => {
    mutar(d.id, { estado: "cargado", archivo: file.name }, evento("carga", `Se cargó ${file.name}`));
  };

  const crearPeriodo = () => {
    if (!formP.etiqueta.trim() || !formP.desde || !formP.hasta) return;
    const id = formP.desde.slice(0, 7);
    const p: PeriodoLab = {
      id, etiqueta: formP.etiqueta.trim(), desde: formP.desde, hasta: formP.hasta,
      cierra: formP.cierra || formP.hasta, estado: "planificado",
    };
    const extras: DocLab[] = REQ_BASE.map((r, i) => ({
      id: `${id}-${i}`,
      periodoId: id,
      titulo: r.titulo,
      contrato: contratoNombre ?? "Contrato de Servicio",
      sujeto: r.tipo === "empresa" ? "Empresa contratista" : "Personal del contrato",
      tipoSujeto: r.tipo,
      estado: "pendiente" as const,
      observaciones: [],
    }));
    persist({ periodos: [...estado.periodos, p], docs: [...estado.docs, ...extras] });
    setPeriodoId(id);
    setNuevo(false);
    setFormP({ etiqueta: "", desde: "", hasta: "", cierra: "" });
  };

  const cerrarPeriodo = () => {
    if (!periodo || periodo.estado === "cerrado") return;
    persist({
      ...estado,
      periodos: estado.periodos.map((p) => p.id === periodo.id ? { ...p, estado: "cerrado" } : p),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-800">Control y certificación laboral</h3>
          <p className="mt-1 text-sm text-slate-500">
            Período → carga → auditoría → observación → corrección → cierre.
            {contratoNombre ? ` Alcance: ${contratoNombre}.` : " Toda la empresa."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost text-xs" onClick={() => setNuevo(true)}>+ Nuevo período</button>
          {periodo?.estado === "abierto" && (
            <button type="button" className="btn-primary text-xs" onClick={cerrarPeriodo}>Cerrar período</button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {estado.periodos.map((p) => (
          <button key={p.id} type="button" onClick={() => setPeriodoId(p.id)}
            className={`rounded-xl border px-3 py-2 text-left text-xs ${
              p.id === periodoId ? "border-[#3D62F5] bg-indigo-50 text-[#3D62F5]" : "border-slate-200 bg-white text-slate-600"
            }`}>
            <div className="font-bold">{p.etiqueta}</div>
            <div className="text-[10px] opacity-70">{p.estado === "abierto" ? "Abierto" : p.estado === "cerrado" ? "Cerrado" : "Planificado"}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        <Mini ico="📊" titulo="Cumplimiento" valor={`${kpis.pct}%`} sub={`${kpis.aprobados} de ${kpis.total}`} />
        <Mini ico="✅" titulo="Aprobados" valor={String(kpis.aprobados)} sub="listos para cierre" />
        <Mini ico="⏳" titulo="Pendientes" valor={String(kpis.pendientes)} sub="sin auditar o sin carga" />
        <Mini ico="⚠️" titulo="Observados" valor={String(kpis.observados)} sub="esperan corrección" />
        <Mini ico="📅" titulo="Cierre" valor={periodo?.estado === "cerrado" ? "Cerrado" : `${diasCierre} d`} sub={periodo ? `hasta ${periodo.cierra}` : "—"} />
      </div>

      <div className="flex flex-wrap gap-1 rounded-[10px] bg-slate-100 p-0.5">
        {([
          ["tablero", "Tablero"],
          ["documentos", "Documentos"],
          ["auditoria", "Auditoría"],
          ["alertas", "Alertas del período"],
        ] as const).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setVista(id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${vista === id ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"}`}>
            {label}
          </button>
        ))}
      </div>

      {vista === "tablero" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-4">
            <h4 className="mb-3 text-sm font-bold">Ciclo del período</h4>
            {["Definir documentos", "Carga documental", "Auditoría", "Observaciones / corrección", "Cierre"].map((paso, i) => {
              const done = kpis.pct >= [0, 20, 50, 80, 100][i];
              return (
                <div key={paso} className="mb-2 flex items-center gap-3">
                  <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-black ${done ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-500"}`}>
                    {done ? "✓" : i + 1}
                  </span>
                  <span className="text-sm text-slate-700">{paso}</span>
                </div>
              );
            })}
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-4">
            <h4 className="mb-3 text-sm font-bold">Qué falta para cerrar</h4>
            {docs.filter((d) => d.estado !== "aprobado").slice(0, 6).map((d) => (
              <button key={d.id} type="button" onClick={() => { setSel(d); setVista("auditoria"); }}
                className="mb-2 flex w-full items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-left">
                <span className="text-sm text-slate-800">{d.titulo}<span className="block text-[11px] text-slate-400">{d.sujeto}</span></span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ESTILO[d.estado].clase}`}>{ESTILO[d.estado].texto}</span>
              </button>
            ))}
            {docs.every((d) => d.estado === "aprobado") && (
              <p className="text-sm text-emerald-700">Todo el período está aprobado.</p>
            )}
          </article>
        </div>
      )}

      {(vista === "documentos" || vista === "auditoria") && (
        <div>
          <div className="filtros mb-3">
            <input className="input min-w-[220px] flex-1" placeholder="Buscar documento, persona o contrato…"
              value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="input" value={filtroEst} onChange={(e) => setFiltroEst(e.target.value)}>
              <option value="">Estado: Todos</option>
              {Object.entries(ESTILO).map(([k, v]) => <option key={k} value={k}>{v.texto}</option>)}
            </select>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Documento</th><th>Asociado a</th><th>Contrato</th><th>Estado</th><th>Archivo</th><th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <div className="font-semibold text-slate-800">{d.titulo}</div>
                      <div className="text-[11px] text-slate-400">{d.tipoSujeto === "empresa" ? "Empresa" : "Trabajador"}</div>
                    </td>
                    <td className="text-sm">{d.sujeto}</td>
                    <td className="text-xs text-slate-500">{d.contrato}</td>
                    <td><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ESTILO[d.estado].clase}`}>{ESTILO[d.estado].texto}</span></td>
                    <td className="text-xs text-slate-500">{d.archivo ?? "—"}</td>
                    <td>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="cursor-pointer text-xs font-semibold text-[#3D62F5] hover:underline">
                          Subir
                          <input type="file" className="hidden" onChange={(e) => {
                            const f = e.target.files?.[0]; if (f) cargarArchivo(d, f); e.target.value = "";
                          }} />
                        </label>
                        <button type="button" className="text-xs font-semibold text-[#3D62F5] hover:underline" onClick={() => setSel(d)}>
                          Auditar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {docs.length === 0 && <p className="p-4 text-sm text-slate-500">Sin documentos en este período.</p>}
          </div>
        </div>
      )}

      {vista === "alertas" && (
        <div className="space-y-2">
          {kpis.pendientes > 0 && (
            <Aviso tono="amber" titulo={`${kpis.pendientes} documentos pendientes o en auditoría`}
              texto="El ADC recibe el listado. El jefe ve el consolidado del contrato." />
          )}
          {kpis.observados > 0 && (
            <Aviso tono="rose" titulo={`${kpis.observados} documentos observados`}
              texto="Hay que corregir y volver a cargar antes del cierre." />
          )}
          {periodo?.estado === "abierto" && diasCierre <= 10 && (
            <Aviso tono="blue" titulo={`El período cierra en ${diasCierre} días`}
              texto={`Fecha de cierre ${periodo.cierra}. Después no se aceptan cargas.`} />
          )}
          {kpis.pendientes === 0 && kpis.observados === 0 && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              Sin alertas laborales en este período.
            </p>
          )}
        </div>
      )}

      <Modal abierto={!!sel} titulo={sel ? `Auditoría · ${sel.titulo}` : ""} onCerrar={() => { setSel(null); setObs(""); }} ancho="max-w-xl">
        {sel && (
          <div className="space-y-3 text-sm">
            <p className="text-slate-500">{sel.sujeto} · {sel.contrato}</p>
            <Chip estado={sel.estado === "aprobado" ? "ok" : sel.estado === "rechazado" ? "venc" : "porvenc"} texto={ESTILO[sel.estado].texto} />
            {sel.archivo && <p className="text-xs text-slate-500">Archivo: {sel.archivo}</p>}
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-primary text-xs" onClick={() => mutar(sel.id, { estado: "aprobado" }, evento("aprobacion", "Aprobado"))}>Aprobar</button>
              <button type="button" className="btn-ghost text-xs" onClick={() => {
                if (!obs.trim()) return;
                mutar(sel.id, { estado: "observado" }, evento("observacion", obs.trim()));
                setObs("");
              }}>Observar</button>
              <button type="button" className="btn-ghost text-xs text-rose-600" onClick={() => {
                mutar(sel.id, { estado: "rechazado" }, evento("rechazo", obs.trim() || "Rechazado"));
                setObs("");
              }}>Rechazar</button>
            </div>
            <textarea className="input min-h-[72px] w-full" placeholder="Observación o motivo…" value={obs} onChange={(e) => setObs(e.target.value)} />
            <div>
              <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-400">Trazabilidad</div>
              {sel.observaciones.length === 0 && <p className="text-xs text-slate-400">Sin movimientos.</p>}
              {sel.observaciones.map((o) => (
                <div key={o.id} className="border-b border-slate-100 py-2 last:border-0">
                  <div className="text-xs font-semibold text-slate-700">{o.autor} · {o.tipo}</div>
                  <div className="text-xs text-slate-500">{o.texto}</div>
                  <div className="text-[10px] text-slate-400">{new Date(o.at).toLocaleString("es-CL")}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <Modal abierto={nuevo} titulo="Nuevo período laboral" onCerrar={() => setNuevo(false)}>
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-600">Nombre
            <input className="input mt-1 w-full" value={formP.etiqueta} placeholder="Diciembre 2026"
              onChange={(e) => setFormP({ ...formP, etiqueta: e.target.value })} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-xs font-semibold text-slate-600">Desde
              <input type="date" className="input mt-1 w-full" value={formP.desde} onChange={(e) => setFormP({ ...formP, desde: e.target.value })} />
            </label>
            <label className="block text-xs font-semibold text-slate-600">Hasta
              <input type="date" className="input mt-1 w-full" value={formP.hasta} onChange={(e) => setFormP({ ...formP, hasta: e.target.value })} />
            </label>
          </div>
          <label className="block text-xs font-semibold text-slate-600">Cierre de carga
            <input type="date" className="input mt-1 w-full" value={formP.cierra} onChange={(e) => setFormP({ ...formP, cierra: e.target.value })} />
          </label>
          <p className="text-xs text-slate-400">Se crean los documentos laborales base del período (empresa y personal).</p>
          <button type="button" className="btn-primary w-full" onClick={crearPeriodo}>Crear período</button>
        </div>
      </Modal>
    </div>
  );
}

function Mini({ ico, titulo, valor, sub }: { ico: string; titulo: string; valor: string; sub: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
      <span className="text-lg">{ico}</span>
      <div>
        <div className="text-[11px] text-slate-500">{titulo}</div>
        <div className="text-xl font-black leading-none text-slate-900">{valor}</div>
        <div className="mt-0.5 text-[11px] text-slate-400">{sub}</div>
      </div>
    </div>
  );
}

function Aviso({ tono, titulo, texto }: { tono: "amber" | "rose" | "blue"; titulo: string; texto: string }) {
  const cls = tono === "amber" ? "border-amber-200 bg-amber-50 text-amber-950"
    : tono === "rose" ? "border-rose-200 bg-rose-50 text-rose-900"
    : "border-sky-200 bg-sky-50 text-sky-900";
  return (
    <div className={`rounded-xl border p-4 ${cls}`}>
      <div className="text-sm font-bold">{titulo}</div>
      <p className="mt-1 text-xs opacity-80">{texto}</p>
    </div>
  );
}

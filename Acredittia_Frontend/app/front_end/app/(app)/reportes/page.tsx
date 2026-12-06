"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import * as Api from "@/lib/cliente";
import type {
  Kpis,
  Pagina,
  Reporte,
  ReporteProgramado,
  ResumenAlertas,
  TipoReporte,
} from "@/lib/tipos";
import { Campo, Chip, Modal, Paginador, Spinner, Vacio } from "@/components/ui";

type TipoMeta = {
  id: TipoReporte;
  ico: string;
  titulo: string;
  desc: string;
  color: string;
};

const TIPOS: TipoMeta[] = [
  {
    id: "estado_acreditacion",
    ico: "📈",
    titulo: "Estado de acreditación",
    desc: "Resumen general del estado de acreditación por contrato o faena.",
    color: "#dbeafe",
  },
  {
    id: "cumplimiento_requisitos",
    ico: "📋",
    titulo: "Cumplimiento de requisitos",
    desc: "Nivel de cumplimiento de requisitos obligatorios y no obligatorios.",
    color: "#dcfce7",
  },
  {
    id: "personal_acreditado",
    ico: "👥",
    titulo: "Personal acreditado",
    desc: "Resumen de personal acreditado por faena, cargo o estado.",
    color: "#ede9fe",
  },
  {
    id: "equipos_vehiculos",
    ico: "🚛",
    titulo: "Equipos y vehículos",
    desc: "Estado de acreditación de equipos y vehículos por faena.",
    color: "#fef3c7",
  },
  {
    id: "vencimientos",
    ico: "⏰",
    titulo: "Vencimientos",
    desc: "Próximos vencimientos de acreditaciones y requisitos.",
    color: "#fee2e2",
  },
];

const TIPO_LABEL: Record<string, string> = Object.fromEntries(
  TIPOS.map((t) => [t.id, t.titulo]),
);

const TIPO_ICO: Record<string, string> = Object.fromEntries(
  TIPOS.map((t) => [t.id, t.ico]),
);

function labelTipo(tipo: string) {
  return TIPO_LABEL[tipo] ?? tipo.replace(/_/g, " ");
}

function iconoTipo(tipo: string) {
  return TIPO_ICO[tipo] ?? "📊";
}

function ambitoDe(r: Reporte): string {
  const p = r.params ?? {};
  if (typeof p.ambito === "string" && p.ambito.trim()) return p.ambito;
  if (p.contrato_id) return "Contrato";
  if (p.faena_id) return "Faena";
  if (p.faena_ids || p.faenas) return "Faenas";
  return "Empresa";
}

function generadoPor(r: Reporte): string {
  const g = r.generado_por;
  if (!g) return "—";
  if (g.nombre) return g.nombre;
  if (g.email) return g.email;
  return "Sistema (Programado)";
}

function fmtFecha(iso: string | null | undefined) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-CL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function inicioMes(offset = 0) {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  d.setMonth(d.getMonth() + offset);
  return d;
}

function momPct(items: Reporte[]) {
  const este = inicioMes(0).getTime();
  const ant = inicioMes(-1).getTime();
  const limAnt = este;
  let nEste = 0;
  let nAnt = 0;
  for (const r of items) {
    if (!r.created_at) continue;
    const t = new Date(r.created_at).getTime();
    if (Number.isNaN(t)) continue;
    if (t >= este) nEste += 1;
    else if (t >= ant && t < limAnt) nAnt += 1;
  }
  if (nAnt === 0) return nEste > 0 ? 100 : null;
  return Math.round(((nEste - nAnt) / nAnt) * 100);
}

export default function ReportesPage() {
  const [data, setData] = useState<Pagina<Reporte> | null>(null);
  const [todos, setTodos] = useState<Reporte[]>([]);
  const [programados, setProgramados] = useState<ReporteProgramado[]>([]);
  const [kpisDash, setKpisDash] = useState<Kpis | null>(null);
  const [alertas, setAlertas] = useState<ResumenAlertas | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
  const [filtro, setFiltro] = useState({
    search: "",
    tipo: "" as "" | TipoReporte,
    formato: "" as "" | "pdf" | "excel",
    status: "",
  });
  const [modal, setModal] = useState<{
    tipo: TipoReporte;
    titulo: string;
  } | null>(null);
  const [formatoNuevo, setFormatoNuevo] = useState<"pdf" | "excel">("pdf");
  const [nombreNuevo, setNombreNuevo] = useState("");
  const [generando, setGenerando] = useState(false);
  const [descargando, setDescargando] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);

  const cargarTabla = useCallback(() => {
    Api.reportes
      .listar({
        page,
        page_size: 10,
        search: filtro.search || undefined,
        tipo: filtro.tipo || undefined,
        formato: filtro.formato || undefined,
        status: filtro.status || undefined,
      })
      .then(setData)
      .catch((e) => setError(Api.mensajeError(e)));
  }, [page, filtro]);

  const cargarMeta = useCallback(() => {
    Promise.all([
      Api.paginarTodo<Reporte>((p, ps) =>
        Api.reportes.listar({ page: p, page_size: ps }),
      ).catch(() => [] as Reporte[]),
      Api.paginarTodo<ReporteProgramado>((p, ps) =>
        Api.reportes.programados({ page: p, page_size: ps, activo: true }),
      ).catch(() => [] as ReporteProgramado[]),
      Api.dashboard.kpis().catch(() => null),
      Api.alertas.resumen().catch(() => null),
    ]).then(([reps, progs, kpis, resumen]) => {
      setTodos(reps);
      setProgramados(progs);
      setKpisDash(kpis);
      setAlertas(resumen);
    });
  }, []);

  useEffect(() => {
    cargarTabla();
  }, [cargarTabla]);

  useEffect(() => {
    cargarMeta();
  }, [cargarMeta]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const mom = useMemo(() => momPct(todos), [todos]);
  const cobertura = kpisDash?.cumplimiento_general_pct ?? 0;
  const criticos = alertas?.criticas ?? kpisDash?.alertas.criticas ?? 0;

  const abrirGenerar = (tipo: TipoReporte, titulo: string) => {
    setNombreNuevo(`${titulo} — ${new Date().toLocaleDateString("es-CL")}`);
    setFormatoNuevo("pdf");
    setModal({ tipo, titulo });
  };

  const confirmarGenerar = async () => {
    if (!modal) return;
    setGenerando(true);
    setError("");
    try {
      const res = await Api.reportes.crear({
        tipo: modal.tipo,
        formato: formatoNuevo,
        nombre: nombreNuevo.trim() || undefined,
        params: {},
      });
      setModal(null);
      setToast(`Reporte encolado (${res.status}). Se actualizará al completar.`);
      setPage(1);
      cargarTabla();
      cargarMeta();
    } catch (e) {
      setError(Api.mensajeError(e));
    } finally {
      setGenerando(false);
    }
  };

  const descargar = async (r: Reporte) => {
    if (r.status !== "done") {
      setToast(
        r.status === "failed"
          ? "El reporte falló; genéralo de nuevo."
          : "El reporte aún no está listo.",
      );
      return;
    }
    setDescargando(r.id);
    try {
      const url = await Api.reportes.urlDescarga(r.id);
      window.open(url.download_url, "_blank", "noopener,noreferrer");
    } catch (e) {
      setToast(Api.mensajeError(e, "No se pudo descargar el reporte"));
    } finally {
      setDescargando(null);
      setMenuId(null);
    }
  };

  if (!data) {
    return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;
  }

  const kpiCards = [
    {
      icono: "📊",
      bg: "rgba(61,98,245,.12)",
      titulo: "Reportes generados",
      valor: todos.length || data.total,
      sub:
        mom == null
          ? "historial disponible"
          : mom >= 0
            ? `↑ ${mom}% vs mes anterior`
            : `↓ ${Math.abs(mom)}% vs mes anterior`,
      subClass: mom == null ? "text-slate-500" : mom >= 0 ? "text-emerald-600" : "text-red-500",
    },
    {
      icono: "⚙️",
      bg: "rgba(16,185,129,.15)",
      titulo: "Programados activos",
      valor: programados.length,
      sub: "informes automáticos",
      subClass: "text-emerald-600",
    },
    {
      icono: "📈",
      bg: "rgba(61,98,245,.12)",
      titulo: "Cobertura de acreditación",
      valor: `${cobertura}%`,
      sub: "promedio general",
      subClass: "text-slate-500",
    },
    {
      icono: "⚠️",
      bg: "rgba(245,158,11,.15)",
      titulo: "Hallazgos críticos",
      valor: criticos,
      sub: "requieren atención",
      subClass: "text-red-500",
    },
  ];

  const desde = data.total === 0 ? 0 : (data.page - 1) * data.page_size + 1;
  const hasta = Math.min(data.page * data.page_size, data.total);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Reportes
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Genera reportes y análisis del estado de acreditación de tu empresa
            en contratos, faenas, personal y equipos.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() =>
            abrirGenerar("estado_acreditacion", "Estado de acreditación")
          }
        >
          + Nuevo reporte
        </button>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {toast && (
        <p className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
          {toast}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((k) => (
          <div
            key={k.titulo}
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
          >
            <div
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xl"
              style={{ background: k.bg }}
            >
              {k.icono}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500">{k.titulo}</div>
              <div className="text-2xl font-extrabold tracking-tight text-slate-900">
                {k.valor}
              </div>
              <div className={`text-xs font-semibold ${k.subClass}`}>{k.sub}</div>
            </div>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">
            Reportes disponibles
          </h3>
          <button
            type="button"
            className="text-sm font-semibold text-[#3D62F5] hover:underline"
            onClick={() =>
              document
                .getElementById("reportes-recientes")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Ver todos los tipos de reportes →
          </button>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {TIPOS.map((t) => (
            <div
              key={t.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#3D62F5]/40 hover:shadow-[0_6px_20px_rgba(61,98,245,.1)]"
            >
              <div
                className="mb-3 grid h-10 w-10 place-items-center rounded-[10px] text-xl"
                style={{ background: t.color }}
              >
                {t.ico}
              </div>
              <div className="mb-1.5 text-sm font-bold text-slate-900">
                {t.titulo}
              </div>
              <p className="mb-4 flex-1 text-xs leading-relaxed text-slate-500">
                {t.desc}
              </p>
              <button
                type="button"
                className="btn-primary w-full py-2 text-xs"
                onClick={() => abrirGenerar(t.id, t.titulo)}
              >
                Generar reporte
              </button>
            </div>
          ))}
        </div>
      </section>

      <section id="reportes-recientes">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">
            Mis reportes recientes
          </h3>
          <button
            type="button"
            className="btn-ghost text-xs"
            onClick={() => setFiltrosAbiertos((v) => !v)}
          >
            🔽 Filtros
          </button>
        </div>

        {filtrosAbiertos && (
          <div className="mb-3 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
            <Campo etiqueta="Buscar">
              <input
                className="input"
                value={filtro.search}
                placeholder="Nombre del reporte…"
                onChange={(e) => {
                  setPage(1);
                  setFiltro((f) => ({ ...f, search: e.target.value }));
                }}
              />
            </Campo>
            <Campo etiqueta="Tipo">
              <select
                className="input"
                value={filtro.tipo}
                onChange={(e) => {
                  setPage(1);
                  setFiltro((f) => ({
                    ...f,
                    tipo: e.target.value as "" | TipoReporte,
                  }));
                }}
              >
                <option value="">Todos</option>
                {TIPOS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.titulo}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Formato">
              <select
                className="input"
                value={filtro.formato}
                onChange={(e) => {
                  setPage(1);
                  setFiltro((f) => ({
                    ...f,
                    formato: e.target.value as "" | "pdf" | "excel",
                  }));
                }}
              >
                <option value="">Todos</option>
                <option value="pdf">PDF</option>
                <option value="excel">Excel</option>
              </select>
            </Campo>
            <Campo etiqueta="Estado">
              <select
                className="input"
                value={filtro.status}
                onChange={(e) => {
                  setPage(1);
                  setFiltro((f) => ({ ...f, status: e.target.value }));
                }}
              >
                <option value="">Todos</option>
                <option value="queued">En cola</option>
                <option value="processing">Procesando</option>
                <option value="done">Listo</option>
                <option value="failed">Falló</option>
              </select>
            </Campo>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {data.items.length === 0 ? (
            <Vacio mensaje="Sin reportes aún. Genera tu primer reporte desde las tarjetas de arriba." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[0.7rem] font-bold uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3">Nombre del reporte</th>
                    <th className="px-4 py-3">Tipo de reporte</th>
                    <th className="px-4 py-3">Ámbito</th>
                    <th className="px-4 py-3">Generado por</th>
                    <th className="px-4 py-3">Fecha de generación</th>
                    <th className="px-4 py-3">Formato</th>
                    <th className="px-4 py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((r) => (
                    <tr
                      key={r.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#EEF2FF] text-base">
                            {iconoTipo(r.tipo)}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-slate-800">
                              {r.nombre}
                            </div>
                            <div className="text-xs text-slate-500">
                              {labelTipo(r.tipo)}
                              {r.status !== "done" && (
                                <>
                                  {" · "}
                                  <Chip estado={r.status} />
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {labelTipo(r.tipo)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {ambitoDe(r)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {generadoPor(r)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {fmtFecha(r.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-[0.65rem] font-bold uppercase ${
                            r.formato === "pdf"
                              ? "bg-red-100 text-red-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {r.formato === "pdf" ? "PDF" : "Excel"}
                        </span>
                      </td>
                      <td className="relative px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Descargar"
                            disabled={descargando === r.id || r.status !== "done"}
                            onClick={() => descargar(r)}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-[#3D62F5] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {descargando === r.id ? "…" : "↓"}
                          </button>
                          <button
                            type="button"
                            title="Opciones"
                            onClick={() =>
                              setMenuId((id) => (id === r.id ? null : r.id))
                            }
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"
                          >
                            ⋮
                          </button>
                        </div>
                        {menuId === r.id && (
                          <div className="absolute right-4 top-11 z-20 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                            <button
                              type="button"
                              className="block w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                              disabled={r.status !== "done"}
                              onClick={() => descargar(r)}
                            >
                              Descargar
                            </button>
                            <button
                              type="button"
                              className="block w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                              onClick={() => {
                                setMenuId(null);
                                abrirGenerar(r.tipo as TipoReporte, labelTipo(r.tipo));
                              }}
                            >
                              Generar de nuevo
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
            <span className="text-xs text-slate-500">
              Mostrando {desde} a {hasta} de {data.total} reportes
            </span>
            <Paginador
              page={data.page}
              totalPaginas={data.total_pages}
              total={data.total}
              etiqueta="reportes"
              onPagina={setPage}
            />
          </div>
        </div>
      </section>

      <Modal
        abierto={!!modal}
        titulo={modal ? `Generar: ${modal.titulo}` : "Generar reporte"}
        onCerrar={() => !generando && setModal(null)}
      >
        <div className="space-y-4">
          <Campo etiqueta="Nombre del reporte">
            <input
              className="input"
              value={nombreNuevo}
              onChange={(e) => setNombreNuevo(e.target.value)}
              disabled={generando}
            />
          </Campo>
          <Campo etiqueta="Formato">
            <div className="flex gap-2">
              {(["pdf", "excel"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  disabled={generando}
                  onClick={() => setFormatoNuevo(f)}
                  className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                    formatoNuevo === f
                      ? "border-[#3D62F5] bg-[#EEF2FF] text-[#3D62F5]"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {f === "pdf" ? "PDF" : "Excel"}
                </button>
              ))}
            </div>
          </Campo>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              className="btn-ghost"
              disabled={generando}
              onClick={() => setModal(null)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={generando}
              onClick={confirmarGenerar}
            >
              {generando ? "Encolando…" : "Generar reporte"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

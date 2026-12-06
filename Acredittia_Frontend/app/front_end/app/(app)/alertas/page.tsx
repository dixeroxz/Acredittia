"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import * as Api from "@/lib/cliente";
import type {
  Alerta,
  Contrato,
  EstadoAlerta,
  Pagina,
  ResumenAlertas,
  Severidad,
} from "@/lib/tipos";
import { Chip, Modal, Paginador, SEVERIDAD_LABEL, Spinner, Vacio } from "@/components/ui";
import BotonExportar from "@/components/BotonExportar";
import { exportarRecurso } from "@/lib/exportar";

type TabId = "todas" | "critica" | "advertencia" | "informativa" | "resueltas";

const AVATAR_COLORS = [
  "#3D62F5", "#0E9384", "#8A63D2", "#C1663A", "#0891B2", "#059669", "#B45309", "#7C3AED",
];

function colorAvatar(nombre: string) {
  let h = 0;
  for (let i = 0; i < nombre.length; i++) h = (h + nombre.charCodeAt(i) * 17) % AVATAR_COLORS.length;
  return AVATAR_COLORS[h];
}

function relativa(iso: string) {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "—";
  const diff = Date.now() - t;
  const min = Math.floor(diff / 60000);
  if (min < 1) return "Hace un momento";
  if (min < 60) return `Hace ${min} min`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `Hace ${hrs} hora${hrs === 1 ? "" : "s"}`;
  const dias = Math.floor(hrs / 24);
  if (dias < 30) return `Hace ${dias} día${dias === 1 ? "" : "s"}`;
  return new Date(iso).toLocaleDateString("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function iconoSeveridad(sev: Severidad) {
  if (sev === "critica" || sev === "alta") return "⊗";
  if (sev === "advertencia" || sev === "media") return "⚠";
  return "ℹ";
}

function ambitoDe(a: Alerta): string {
  if (a.plataforma) return a.plataforma;
  if (a.sujeto_id) return "Personal";
  if (a.contrato_id) return "Contrato";
  if (a.origen === "sistema" || a.origen === "integracion") return "Sistema";
  return "Empresa";
}

function relacionadoDe(a: Alerta): string {
  const desc = (a.descripcion || "").trim();
  if (desc) {
    const primera = desc.split(/[.\n]/)[0]?.trim();
    if (primera && primera.length <= 80) return primera;
    return desc.slice(0, 60) + (desc.length > 60 ? "…" : "");
  }
  if (a.plataforma) return a.plataforma;
  return a.origen === "sistema" ? "Sistema" : "—";
}

function estadoLectura(a: Alerta): { clave: string; texto: string } {
  if (a.resuelta || a.estado === "resuelta") return { clave: "resuelta", texto: "Resuelta" };
  if (a.leida) return { clave: "ok", texto: "Leída" };
  return { clave: "venc", texto: "No leída" };
}

function sevUi(sev: Severidad): Severidad {
  if (sev === "alta") return "critica";
  if (sev === "media" || sev === "baja") return "advertencia";
  return sev;
}

export default function AlertasPage() {
  const [data, setData] = useState<Pagina<Alerta> | null>(null);
  const [resumen, setResumen] = useState<ResumenAlertas | null>(null);
  const [contratos, setContratos] = useState<Contrato[]>([]);
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState<TabId>("todas");
  const [filtro, setFiltro] = useState({
    search: "",
    estado: "",
    tipo: "",
    ambito: "",
    contrato_id: "",
  });
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [detalle, setDetalle] = useState<Alerta | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);

  const contratoMap = useMemo(() => {
    const m = new Map<string, Contrato>();
    contratos.forEach((c) => m.set(c.id, c));
    return m;
  }, [contratos]);

  const paramsListado = useMemo(() => {
    const base: Parameters<typeof Api.alertas.listar>[0] = {
      page,
      page_size: 25,
      search: filtro.search || undefined,
      contrato_id: filtro.contrato_id || undefined,
    };

    if (tab === "resueltas") {
      base.solo_activas = false;
      base.estado = "resuelta";
    } else if (tab === "critica") {
      base.severidad = "critica";
    } else if (tab === "advertencia") {
      base.severidad = "advertencia";
    } else if (tab === "informativa") {
      base.severidad = "informativa";
    }

    if (filtro.tipo && tab === "todas") {
      base.severidad = filtro.tipo as Severidad;
    }

    if (filtro.estado === "leida") base.leida = true;
    if (filtro.estado === "no_leida") base.leida = false;
    if (filtro.estado === "resuelta") {
      base.solo_activas = false;
      base.estado = "resuelta";
    }
    if (filtro.estado === "nueva" || filtro.estado === "en_progreso" || filtro.estado === "bloqueante") {
      base.estado = filtro.estado as EstadoAlerta;
    }

    return base;
  }, [page, tab, filtro]);

  const cargar = useCallback(() => {
    Api.alertas
      .listar(paramsListado)
      .then(setData)
      .catch((e) => setError(Api.mensajeError(e)));
    Api.alertas.resumen().then(setResumen).catch(() => {});
  }, [paramsListado]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    setPage(1);
  }, [tab, filtro.search, filtro.estado, filtro.tipo, filtro.ambito, filtro.contrato_id]);

  useEffect(() => {
    Api.lista(Api.contratos.listar({ page_size: 100 }))
      .then(setContratos)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const close = () => setMenuId(null);
    if (menuId) {
      window.addEventListener("click", close);
      return () => window.removeEventListener("click", close);
    }
  }, [menuId]);

  const marcar = async (
    id: string,
    cambios: { leida?: boolean; resuelta?: boolean; estado?: EstadoAlerta },
  ) => {
    setError("");
    try {
      const actualizada = await Api.alertas.editar(id, cambios);
      setMenuId(null);
      if (detalle?.id === id) setDetalle(actualizada);
      cargar();
    } catch (e) {
      setError(Api.mensajeError(e));
    }
  };

  const kpiCards = useMemo(() => {
    if (!resumen) return null;
    return [
      {
        icono: "🔴",
        bg: "rgba(239,68,68,.15)",
        titulo: "Críticas",
        valor: resumen.criticas,
        sub: "requieren atención",
        subClass: "text-red-500",
        valorClass: "text-red-500",
      },
      {
        icono: "⚠️",
        bg: "rgba(245,158,11,.15)",
        titulo: "Advertencias",
        valor: resumen.advertencias,
        sub: "requieren atención",
        subClass: "text-amber-500",
        valorClass: "text-amber-500",
      },
      {
        icono: "ℹ️",
        bg: "rgba(61,98,245,.15)",
        titulo: "Informativas",
        valor: resumen.informativas,
        sub: "nuevas",
        subClass: "text-slate-500",
        valorClass: "text-slate-900",
      },
      {
        icono: "✅",
        bg: "rgba(16,185,129,.15)",
        titulo: "Resueltas (30 días)",
        valor: resumen.resueltas_30d,
        sub: "en los últimos 30 días",
        subClass: "text-emerald-500",
        valorClass: "text-slate-900",
      },
    ];
  }, [resumen]);

  const ambitos = useMemo(() => {
    if (!data) return [] as string[];
    const set = new Set<string>();
    Api.items(data).forEach((a) => set.add(ambitoDe(a)));
    return Array.from(set).sort();
  }, [data]);

  const tabs: { id: TabId; label: string; badge?: number }[] = [
    { id: "todas", label: "Todas" },
    { id: "critica", label: "Críticas", badge: resumen?.criticas },
    { id: "advertencia", label: "Advertencias" },
    { id: "informativa", label: "Informativas" },
    { id: "resueltas", label: "Resueltas" },
  ];

  if (!data || !resumen) {
    return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;
  }

  let items = Api.items(data);
  if (filtro.ambito) {
    items = items.filter((a) => ambitoDe(a) === filtro.ambito);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Alertas</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Supervisa y gestiona las alertas críticas y preventivas que requieren atención.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotonExportar
            onExport={() => exportarRecurso("alertas")}
            onOk={setAviso}
            onError={setError}
          />
          <Link href="/configuracion?tab=notificaciones" className="btn-ghost">
            ⚙ Configurar notificaciones
          </Link>
          <button type="button" className="btn-ghost" onClick={() => Api.alertas.marcarLeidas().then(cargar)}>
            Marcar todas como leídas
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
      )}
      {aviso && (
        <p className="rounded-lg bg-sky-50 px-4 py-2 text-sm text-sky-800">ℹ️ {aviso}</p>
      )}

      {kpiCards && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {kpiCards.map((k) => (
            <div
              key={k.titulo}
              className="flex items-center gap-3.5 rounded-[14px] border border-slate-200 bg-white p-[18px] shadow-[0_2px_8px_rgba(15,23,42,.04)]"
            >
              <div
                className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-xl text-[1.3rem]"
                style={{ background: k.bg }}
              >
                {k.icono}
              </div>
              <div className="min-w-0">
                <div className="mb-0.5 text-xs text-slate-500">{k.titulo}</div>
                <div className={`text-[1.7rem] font-bold leading-none ${k.valorClass}`}>
                  {k.valor}
                </div>
                <div className={`mt-1 text-[0.7rem] ${k.subClass}`}>{k.sub}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                active
                  ? "bg-[#0F172A] text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {t.label}
              {t.badge != null && t.badge > 0 && (
                <span
                  className={`rounded-full px-1.5 text-[0.7rem] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-red-100 text-red-700"
                  }`}
                >
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          placeholder="Buscar alerta por palabra clave..."
          value={filtro.search}
          onChange={(e) => setFiltro({ ...filtro, search: e.target.value })}
        />
        <select
          className="input max-w-[180px]"
          value={filtro.estado}
          onChange={(e) => setFiltro({ ...filtro, estado: e.target.value })}
        >
          <option value="">Estado: Todas</option>
          <option value="no_leida">No leída</option>
          <option value="leida">Leída</option>
          <option value="nueva">Nueva</option>
          <option value="en_progreso">En progreso</option>
          <option value="bloqueante">Bloqueante</option>
          <option value="resuelta">Resuelta</option>
        </select>
        <select
          className="input max-w-[180px]"
          value={filtro.tipo}
          onChange={(e) => setFiltro({ ...filtro, tipo: e.target.value })}
          disabled={tab !== "todas"}
        >
          <option value="">Tipo: Todos</option>
          <option value="critica">Crítica</option>
          <option value="advertencia">Advertencia</option>
          <option value="informativa">Informativa</option>
          <option value="alta">Alta</option>
          <option value="media">Media</option>
          <option value="baja">Baja</option>
        </select>
        <select
          className="input max-w-[180px]"
          value={filtro.ambito}
          onChange={(e) => setFiltro({ ...filtro, ambito: e.target.value })}
        >
          <option value="">Ámbito: Todos</option>
          {ambitos.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <select
          className="input max-w-[220px]"
          value={filtro.contrato_id}
          onChange={(e) => setFiltro({ ...filtro, contrato_id: e.target.value })}
        >
          <option value="">Faena / Contrato: Todos</option>
          {contratos.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </div>

      {items.length === 0 ? (
        <Vacio mensaje="Sin alertas con ese filtro. Todo en orden." />
      ) : (
        <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,.04)]">
          <div className="overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Prioridad</th>
                  <th>Alerta</th>
                  <th>Tipo</th>
                  <th>Ámbito</th>
                  <th>Relacionado con</th>
                  <th>Faena / Contrato</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((a) => {
                  const sev = sevUi(a.severidad);
                  const est = estadoLectura(a);
                  const rel = relacionadoDe(a);
                  const ct = a.contrato_id ? contratoMap.get(a.contrato_id) : undefined;
                  const faenaContrato = ct
                    ? [ct.faena?.nombre, ct.nombre].filter(Boolean).join(" / ") || ct.nombre
                    : a.contrato_id
                      ? "Contrato"
                      : "—";
                  return (
                    <tr key={a.id} className={!a.leida && !a.resuelta ? "bg-[#F8FAFF]" : undefined}>
                      <td>
                        <span className="inline-flex items-center gap-1">
                          <Chip
                            estado={sev}
                            texto={`${iconoSeveridad(a.severidad)} ${SEVERIDAD_LABEL[sev] ?? sev}`}
                          />
                        </span>
                      </td>
                      <td>
                        <div className="max-w-[280px]">
                          <div className="text-sm font-semibold text-slate-900">{a.titulo}</div>
                          {a.descripcion && (
                            <div className="truncate text-[0.72rem] text-slate-500" title={a.descripcion}>
                              {a.descripcion}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <Chip estado={sev} texto={SEVERIDAD_LABEL[sev] ?? sev} />
                      </td>
                      <td className="text-sm text-slate-500">{ambitoDe(a)}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <span
                            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[0.7rem] font-bold text-white"
                            style={{ background: colorAvatar(rel) }}
                          >
                            {(rel[0] || "?").toUpperCase()}
                          </span>
                          <span className="max-w-[140px] truncate text-sm font-semibold text-slate-800">
                            {rel}
                          </span>
                        </div>
                      </td>
                      <td className="max-w-[160px] truncate text-sm text-slate-500" title={faenaContrato}>
                        {faenaContrato}
                      </td>
                      <td className="whitespace-nowrap text-sm text-slate-500">
                        {relativa(a.created_at)}
                      </td>
                      <td>
                        <Chip estado={est.clave} texto={est.texto} />
                      </td>
                      <td>
                        <div className="relative flex items-center gap-1">
                          <button
                            type="button"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                            title="Ver"
                            onClick={() => setDetalle(a)}
                          >
                            👁
                          </button>
                          <button
                            type="button"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                            title="Opciones"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuId(menuId === a.id ? null : a.id);
                            }}
                          >
                            ⋮
                          </button>
                          {menuId === a.id && (
                            <div
                              className="absolute right-0 top-8 z-20 min-w-[160px] rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {!a.leida && (
                                <button
                                  type="button"
                                  className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                                  onClick={() => marcar(a.id, { leida: true })}
                                >
                                  Marcar leída
                                </button>
                              )}
                              {a.estado !== "en_progreso" && !a.resuelta && (
                                <button
                                  type="button"
                                  className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                                  onClick={() => marcar(a.id, { estado: "en_progreso" })}
                                >
                                  En progreso
                                </button>
                              )}
                              {a.resuelta ? (
                                <button
                                  type="button"
                                  className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                                  onClick={() => marcar(a.id, { resuelta: false })}
                                >
                                  Reabrir
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="block w-full px-3 py-2 text-left text-sm font-semibold text-[#3D62F5] hover:bg-slate-50"
                                  onClick={() => marcar(a.id, { resuelta: true })}
                                >
                                  Resolver
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Paginador
            page={data.page}
            totalPaginas={data.total_pages}
            total={data.total}
            etiqueta="alertas"
            onPagina={setPage}
          />
        </div>
      )}

      <Modal abierto={!!detalle} onCerrar={() => setDetalle(null)} titulo={detalle?.titulo ?? "Alerta"}>
        {detalle && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap gap-2">
              <Chip estado={sevUi(detalle.severidad)} texto={SEVERIDAD_LABEL[sevUi(detalle.severidad)]} />
              <Chip estado={estadoLectura(detalle).clave} texto={estadoLectura(detalle).texto} />
              <Chip estado={detalle.estado} />
            </div>
            {detalle.descripcion && (
              <p className="text-slate-600">{detalle.descripcion}</p>
            )}
            <dl className="grid gap-2 text-slate-600 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-400">Origen</dt>
                <dd className="font-medium text-slate-800">{detalle.origen}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Ámbito</dt>
                <dd className="font-medium text-slate-800">{ambitoDe(detalle)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Fecha</dt>
                <dd className="font-medium text-slate-800">
                  {new Date(detalle.created_at).toLocaleString("es-CL")}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Contrato</dt>
                <dd className="font-medium text-slate-800">
                  {detalle.contrato_id
                    ? contratoMap.get(detalle.contrato_id)?.nombre ?? detalle.contrato_id
                    : "—"}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
              {!detalle.leida && (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => marcar(detalle.id, { leida: true })}
                >
                  Marcar leída
                </button>
              )}
              {detalle.resuelta ? (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => marcar(detalle.id, { resuelta: false })}
                >
                  Reabrir
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => marcar(detalle.id, { resuelta: true })}
                >
                  Resolver
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

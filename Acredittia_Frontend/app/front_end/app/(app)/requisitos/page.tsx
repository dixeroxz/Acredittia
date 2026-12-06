"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import * as Api from "@/lib/cliente";
import type {
  Ambito,
  EstadoCalc,
  Pagina,
  RequisitoFila,
  RequisitosKpis,
  TipoRequisito,
} from "@/lib/tipos";
import { Chip, Modal, Paginador, Spinner, Vacio } from "@/components/ui";
import BotonExportar from "@/components/BotonExportar";
import { exportarRecurso } from "@/lib/exportar";

const TIPO_LABEL: Record<string, string> = {
  legal: "Legal",
  medico: "Médico",
  capacitacion: "Capacitación",
  certificacion: "Certificación",
  tecnico: "Técnico",
  medioambiental: "Medioambiental",
};

const AMBITO_LABEL: Record<Ambito, string> = {
  personal: "Personal",
  equipo: "Equipos / Vehículos",
  empresa: "Empresa",
  emsipor: "EMSIPOR",
};

const ESTADO_UI: Record<EstadoCalc, { clave: string; texto: string }> = {
  ok: { clave: "ok", texto: "Activo" },
  porvenc: { clave: "porvenc", texto: "Por vencer" },
  venc: { clave: "venc", texto: "Vencido" },
  falta: { clave: "falta", texto: "Inactivo / Pendiente" },
};

const ICO_AMBITO: Record<Ambito, string> = {
  personal: "🪪",
  equipo: "🚛",
  empresa: "🏢",
  emsipor: "🚗",
};

function pctDe(parte: number, total: number) {
  if (!total) return 0;
  return Math.round((parte / total) * 100);
}

export default function RequisitosPage() {
  const [data, setData] = useState<(Pagina<RequisitoFila> & { kpis: RequisitosKpis }) | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [search, setSearch] = useState("");
  const [tipo, setTipo] = useState("");
  const [ambito, setAmbito] = useState("");
  const [estado, setEstado] = useState("");
  const [detalle, setDetalle] = useState<RequisitoFila | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);

  const cargar = useCallback(() => {
    Api.requisitos
      .listar({
        page,
        page_size: 25,
        search: search || undefined,
        tipo: tipo || undefined,
        ambito: (ambito || undefined) as Ambito | undefined,
        estado: estado || undefined,
      })
      .then(setData)
      .catch((e) => setError(Api.mensajeError(e)));
  }, [page, search, tipo, ambito, estado]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    setPage(1);
  }, [search, tipo, ambito, estado]);

  useEffect(() => {
    const close = () => setMenuId(null);
    if (menuId) {
      window.addEventListener("click", close);
      return () => window.removeEventListener("click", close);
    }
  }, [menuId]);

  const items = data ? Api.items(data) : [];
  const kpis = data?.kpis;

  const kpiCards = useMemo(() => {
    if (!kpis) return null;
    const inactivos = Math.max(
      0,
      kpis.total - kpis.activos - kpis.por_vencer_30d - kpis.vencidos,
    );
    return [
      {
        icono: "📄",
        bg: "rgba(139,92,246,.15)",
        titulo: "Total requisitos",
        valor: kpis.total,
        sub: "en tu empresa",
        subClass: "text-slate-500",
      },
      {
        icono: "✅",
        bg: "rgba(16,185,129,.15)",
        titulo: "Activos",
        valor: kpis.activos,
        sub: `${pctDe(kpis.activos, kpis.total)}% del total`,
        subClass: "text-emerald-500",
      },
      {
        icono: "⏳",
        bg: "rgba(245,158,11,.15)",
        titulo: "Por vencer (próx. 30 días)",
        valor: kpis.por_vencer_30d,
        sub: `${pctDe(kpis.por_vencer_30d, kpis.total)}% del total`,
        subClass: "text-amber-500",
      },
      {
        icono: "❌",
        bg: "rgba(239,68,68,.15)",
        titulo: "Vencidos",
        valor: kpis.vencidos,
        sub: `${pctDe(kpis.vencidos, kpis.total)}% del total`,
        subClass: "text-red-500",
      },
      {
        icono: "⏸",
        bg: "rgba(61,98,245,.12)",
        titulo: "Inactivos / Pendientes",
        valor: inactivos,
        sub: `${pctDe(inactivos, kpis.total)}% del total`,
        subClass: "text-slate-500",
      },
    ];
  }, [kpis]);

  if (!data || !kpiCards) {
    return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Requisitos</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Administra y controla los requisitos exigidos en contratos y faenas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotonExportar
            onExport={() => exportarRecurso("requisitos")}
            onOk={setAviso}
            onError={setError}
          />
          <Link href="/plantillas" className="btn-primary">
            Ver plantillas
          </Link>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
      )}
      {aviso && (
        <p className="rounded-lg bg-sky-50 px-4 py-2 text-sm text-sky-800">ℹ️ {aviso}</p>
      )}

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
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
              <div className="text-[1.7rem] font-bold leading-none text-slate-900">{k.valor}</div>
              <div className={`mt-1 text-[0.7rem] ${k.subClass}`}>{k.sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          placeholder="Buscar requisito por nombre, código o tipo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input max-w-[180px]"
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
        >
          <option value="">Tipo: Todos</option>
          {(Object.keys(TIPO_LABEL) as TipoRequisito[]).map((t) => (
            <option key={t} value={t}>
              {TIPO_LABEL[t]}
            </option>
          ))}
        </select>
        <select
          className="input max-w-[200px]"
          value={ambito}
          onChange={(e) => setAmbito(e.target.value)}
        >
          <option value="">Ámbito: Todos</option>
          {(Object.keys(AMBITO_LABEL) as Ambito[]).map((a) => (
            <option key={a} value={a}>
              {AMBITO_LABEL[a]}
            </option>
          ))}
        </select>
        <select
          className="input max-w-[200px]"
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
        >
          <option value="">Estado: Todos</option>
          <option value="ok">Activo</option>
          <option value="porvenc">Por vencer</option>
          <option value="venc">Vencido</option>
          <option value="falta">Inactivo / Pendiente</option>
        </select>
      </div>

      {items.length === 0 ? (
        <Vacio mensaje="No hay requisitos con ese filtro." />
      ) : (
        <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,.04)]">
          <div className="overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Requisito</th>
                  <th>Código</th>
                  <th>Tipo</th>
                  <th>Ámbito</th>
                  <th>Obligatorio</th>
                  <th>Aplicable a</th>
                  <th>Estado</th>
                  <th>Vigencia</th>
                  <th>Documentos asociados</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => {
                  const est = ESTADO_UI[r.estado] ?? ESTADO_UI.falta;
                  return (
                    <tr key={r.template_id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#EEF2FF] text-sm">
                            {ICO_AMBITO[r.ambito] ?? "📄"}
                          </span>
                          <span className="min-w-0">
                            <span className="block max-w-[220px] truncate text-sm font-semibold text-slate-900">
                              {r.titulo}
                            </span>
                            {r.plataforma && (
                              <span className="block text-[0.68rem] text-slate-400">
                                {r.plataforma}
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="font-mono text-sm text-slate-600">
                        {r.codigo ?? "—"}
                      </td>
                      <td>
                        {r.tipo ? (
                          <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.68rem] font-semibold text-emerald-800">
                            {TIPO_LABEL[r.tipo] ?? r.tipo}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="text-sm text-slate-600">
                        {AMBITO_LABEL[r.ambito] ?? r.ambito}
                      </td>
                      <td className="text-sm font-medium">
                        {r.obligatorio ? "Sí" : "No"}
                      </td>
                      <td className="max-w-[140px] truncate text-sm text-slate-600">
                        {r.aplica_a || "—"}
                      </td>
                      <td>
                        <Chip estado={est.clave} texto={est.texto} />
                      </td>
                      <td className="text-sm text-slate-500">
                        {r.vigencia_meses != null ? `${r.vigencia_meses} meses` : "—"}
                      </td>
                      <td className="text-sm font-semibold text-slate-800">{r.docs}</td>
                      <td>
                        <div className="relative flex items-center gap-1">
                          <button
                            type="button"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                            title="Ver"
                            onClick={() => setDetalle(r)}
                          >
                            👁
                          </button>
                          <button
                            type="button"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                            title="Opciones"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuId(menuId === r.template_id ? null : r.template_id);
                            }}
                          >
                            ⋮
                          </button>
                          {menuId === r.template_id && (
                            <div
                              className="absolute right-0 top-8 z-20 min-w-[160px] rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                                onClick={() => {
                                  setMenuId(null);
                                  setDetalle(r);
                                }}
                              >
                                Ver detalle
                              </button>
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
            etiqueta="requisitos"
            onPagina={setPage}
          />
        </div>
      )}

      <Modal
        abierto={!!detalle}
        onCerrar={() => setDetalle(null)}
        titulo={detalle?.titulo ?? "Requisito"}
        ancho="max-w-lg"
      >
        {detalle && (
          <div className="space-y-3 text-sm">
            <dl className="grid gap-2 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-400">Código</dt>
                <dd className="font-mono font-medium">{detalle.codigo ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Tipo</dt>
                <dd className="font-medium">
                  {detalle.tipo ? TIPO_LABEL[detalle.tipo] ?? detalle.tipo : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Ámbito</dt>
                <dd className="font-medium">{AMBITO_LABEL[detalle.ambito]}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Obligatorio</dt>
                <dd className="font-medium">{detalle.obligatorio ? "Sí" : "No"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Aplicable a</dt>
                <dd className="font-medium">{detalle.aplica_a || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Vigencia</dt>
                <dd className="font-medium">
                  {detalle.vigencia_meses != null
                    ? `${detalle.vigencia_meses} meses`
                    : "Sin vencimiento fijo"}
                </dd>
              </div>
            </dl>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Documentos en tu empresa
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div>
                  <div className="text-lg font-bold">{detalle.docs}</div>
                  <div className="text-xs text-slate-500">Total</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-emerald-600">{detalle.ok}</div>
                  <div className="text-xs text-slate-500">Activos</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-amber-500">{detalle.porvenc}</div>
                  <div className="text-xs text-slate-500">Por vencer</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-red-500">{detalle.venc}</div>
                  <div className="text-xs text-slate-500">Vencidos</div>
                </div>
              </div>
              {detalle.falta > 0 && (
                <div className="mt-2 text-xs text-slate-500">
                  {detalle.falta} pendiente{detalle.falta !== 1 ? "s" : ""} / sin documento
                </div>
              )}
            </div>
            <Chip
              estado={ESTADO_UI[detalle.estado].clave}
              texto={ESTADO_UI[detalle.estado].texto}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}

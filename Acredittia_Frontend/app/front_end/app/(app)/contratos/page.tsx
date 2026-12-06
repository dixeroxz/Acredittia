"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import * as Api from "@/lib/cliente";
import type { Contrato, Faena, Pagina } from "@/lib/tipos";
import ContratoVistasHover from "@/components/ContratoVistasHover";
import { Campo, Chip, Modal, Paginador, Spinner, Vacio } from "@/components/ui";
import BotonExportar from "@/components/BotonExportar";
import { hrefContratoVista } from "@/lib/contrato-vistas";
import { exportarRecurso } from "@/lib/exportar";

type EstadoVista = "activo" | "por_vencer" | "vencido" | "evaluacion";

function colorPct(pct: number) {
  if (pct >= 70) return "#10B981";
  if (pct >= 40) return "#F59E0B";
  return "#EF4444";
}

function diasHasta(iso: string | null): number | null {
  if (!iso) return null;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const t = new Date(iso.length <= 10 ? `${iso}T12:00:00` : iso);
  return Math.ceil((t.getTime() - hoy.getTime()) / 86400000);
}

/** Estado visual del HTML (Activo / Por vencer / Vencido), no solo el enum API. */
function estadoVista(c: Contrato): EstadoVista {
  if (c.estado === "terminado") return "vencido";
  const dias = diasHasta(c.fecha_termino);
  if (dias != null && dias < 0) return "vencido";
  if (dias != null && dias <= 90) return "por_vencer";
  if (c.estado === "en_evaluacion") return "evaluacion";
  return "activo";
}

function chipVista(e: EstadoVista): { clave: string; texto: string } {
  if (e === "activo") return { clave: "ok", texto: "Activo" };
  if (e === "por_vencer") return { clave: "porvenc", texto: "Por vencer" };
  if (e === "vencido") return { clave: "venc", texto: "Vencido" };
  return { clave: "proc", texto: "En evaluación" };
}

function fmtFecha(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso.length <= 10 ? `${iso}T12:00:00` : iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${d.getFullYear()}`;
}

type Kpis = {
  total: number;
  activos: number;
  porVencer: number;
  vencidos: number;
};

export default function ContratosPage() {
  const [data, setData] = useState<Pagina<Contrato> | null>(null);
  const [todos, setTodos] = useState<Contrato[]>([]);
  const [page, setPage] = useState(1);
  const [faenas, setFaenas] = useState<Faena[]>([]);
  const [modal, setModal] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [filtro, setFiltro] = useState({
    search: "",
    estadoVista: "" as "" | EstadoVista,
    faena_id: "",
  });
  const [f, setF] = useState({
    nombre: "",
    codigo: "",
    faena_id: "",
    fecha_inicio: "",
    fecha_termino: "",
  });

  const cargarLista = useCallback(() => {
    Api.contratos
      .listar({
        page,
        page_size: 25,
        sort: "nombre",
        search: filtro.search || undefined,
        faena_id: filtro.faena_id || undefined,
        // Solo estados del API; "por_vencer" se filtra en cliente.
        estado:
          filtro.estadoVista === "activo"
            ? "vigente"
            : filtro.estadoVista === "vencido"
              ? "terminado"
              : filtro.estadoVista === "evaluacion"
                ? "en_evaluacion"
                : undefined,
      })
      .then(setData)
      .catch((e) => setError(Api.mensajeError(e)));
  }, [page, filtro.search, filtro.faena_id, filtro.estadoVista]);

  const cargarTodos = useCallback(() => {
    Api.paginarTodo<Contrato>((p, ps) =>
      Api.contratos.listar({ page: p, page_size: ps, sort: "nombre" }),
    )
      .then(setTodos)
      .catch(() => {});
  }, []);

  useEffect(() => {
    cargarLista();
  }, [cargarLista]);
  useEffect(() => {
    setPage(1);
  }, [filtro]);
  useEffect(() => {
    cargarTodos();
  }, [cargarTodos, aviso]);

  useEffect(() => {
    Api.paginarTodo<Faena>((p, ps) =>
      Api.faenas.listar({ page: p, page_size: ps, activa: true }),
    )
      .then(setFaenas)
      .catch(() => {});
  }, []);

  const itemsRaw = Api.items(data);
  const items = useMemo(() => {
    if (filtro.estadoVista === "por_vencer") {
      return itemsRaw.filter((c) => estadoVista(c) === "por_vencer");
    }
    if (filtro.estadoVista === "activo") {
      // API mandó vigente; quitar los que ya están por vencer / vencidos por fecha.
      return itemsRaw.filter((c) => estadoVista(c) === "activo");
    }
    return itemsRaw;
  }, [itemsRaw, filtro.estadoVista]);

  const kpis: Kpis = useMemo(() => {
    const total = todos.length;
    let activos = 0;
    let porVencer = 0;
    let vencidos = 0;
    for (const c of todos) {
      const e = estadoVista(c);
      if (e === "activo") activos++;
      else if (e === "por_vencer") porVencer++;
      else if (e === "vencido") vencidos++;
    }
    return { total, activos, porVencer, vencidos };
  }, [todos]);

  const pct = (n: number) => (kpis.total ? Math.round((n / kpis.total) * 100) : 0);

  const grupos = Array.from(new Set(faenas.map((x) => x.grupo ?? "Otras faenas")));
  const templatePreview = f.faena_id
    ? "Se crearán automáticamente los documentos de empresa del estándar de la faena."
    : "";

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const c = await Api.contratos.crear({
        nombre: f.nombre,
        faena_id: f.faena_id,
        codigo: f.codigo || null,
        fecha_inicio: f.fecha_inicio || null,
        fecha_termino: f.fecha_termino || null,
      });
      setModal(false);
      setF({ nombre: "", codigo: "", faena_id: "", fecha_inicio: "", fecha_termino: "" });
      setAviso(`Contrato creado con ${c.documentos_creados} documentos de empresa.`);
      setPage(1);
      cargarLista();
      cargarTodos();
    } catch (err) {
      setError(Api.mensajeError(err));
    }
  };

  const eliminar = async (c: Contrato) => {
    if (
      !confirm(
        `¿Eliminar "${c.nombre}"? Se eliminará todo su personal, equipos y documentos.`,
      )
    )
      return;
    setError("");
    try {
      const r = await Api.contratos.eliminar(c.id);
      setAviso(
        `Contrato eliminado: ${r.sujetos_eliminados} sujetos y ${r.archivos_eliminados} archivos purgados.`,
      );
      cargarLista();
      cargarTodos();
    } catch (err) {
      setError(Api.mensajeError(err));
    }
  };

  if (!data) return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;

  const kpiCards = [
    {
      icono: "📋",
      bg: "rgba(61,98,245,.12)",
      titulo: "Total contratos",
      valor: kpis.total,
      sub: "de todos los contratos",
      subClass: "text-slate-500",
    },
    {
      icono: "✅",
      bg: "rgba(16,185,129,.15)",
      titulo: "Contratos activos",
      valor: kpis.activos,
      sub: `${pct(kpis.activos)}% del total`,
      subClass: "text-emerald-500",
    },
    {
      icono: "⏳",
      bg: "rgba(245,158,11,.15)",
      titulo: "Por vencer (próx. 90 días)",
      valor: kpis.porVencer,
      sub: `${pct(kpis.porVencer)}% del total`,
      subClass: "text-amber-500",
    },
    {
      icono: "❌",
      bg: "rgba(239,68,68,.15)",
      titulo: "Vencidos",
      valor: kpis.vencidos,
      sub: `${pct(kpis.vencidos)}% del total`,
      subClass: "text-red-500",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-1 text-xs font-medium text-slate-400">Proyectos</div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Contratos</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Administra todos los contratos de tu empresa en sus diferentes faenas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotonExportar
            onExport={() => exportarRecurso("contratos")}
            onOk={setAviso}
            onError={setError}
          />
          <button type="button" className="btn-primary" onClick={() => setModal(true)}>
            + Nuevo contrato
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
      )}
      {aviso && (
        <p className="rounded-lg bg-sky-50 px-4 py-2 text-sm text-sky-800">ℹ️ {aviso}</p>
      )}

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
              <div className="text-[1.7rem] font-bold leading-none text-slate-900">{k.valor}</div>
              <div className={`mt-1 text-[0.7rem] ${k.subClass}`}>{k.sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          placeholder="Buscar contrato, faena o estado..."
          value={filtro.search}
          onChange={(e) => setFiltro({ ...filtro, search: e.target.value })}
        />
        <select
          className="input max-w-[180px]"
          value={filtro.estadoVista}
          onChange={(e) =>
            setFiltro({
              ...filtro,
              estadoVista: e.target.value as "" | EstadoVista,
            })
          }
        >
          <option value="">Estado: Todos</option>
          <option value="activo">Activo</option>
          <option value="por_vencer">Por vencer</option>
          <option value="vencido">Vencido</option>
          <option value="evaluacion">En evaluación</option>
        </select>
        <select
          className="input max-w-[220px]"
          value={filtro.faena_id}
          onChange={(e) => setFiltro({ ...filtro, faena_id: e.target.value })}
        >
          <option value="">Faena: Todas</option>
          {faenas.map((fa) => (
            <option key={fa.id} value={fa.id}>
              {fa.nombre}
            </option>
          ))}
        </select>
      </div>

      {items.length === 0 ? (
        <Vacio
          mensaje="Aún no tienes contratos con ese filtro."
          cta="+ Nuevo contrato"
          onCta={() => setModal(true)}
        />
      ) : (
        <div className="overflow-visible rounded-[14px] border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,.04)]">
          <div className="overflow-x-auto overflow-y-visible">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Contrato</th>
                  <th>Faena</th>
                  <th>Inicio</th>
                  <th>Término</th>
                  <th>Estado</th>
                  <th>Cumplimiento</th>
                  <th>Personal acreditado</th>
                  <th>Equipos acreditados</th>
                  <th>Alertas</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => {
                  const ev = estadoVista(c);
                  const chip = chipVista(ev);
                  const bar = colorPct(c.stats.cumplimiento_pct);
                  const perPct =
                    c.stats.personal.total > 0
                      ? Math.round(
                          (100 * c.stats.personal.acreditados) / c.stats.personal.total,
                        )
                      : 0;
                  const eqPct =
                    c.stats.equipos.total > 0
                      ? Math.round(
                          (100 * c.stats.equipos.acreditados) / c.stats.equipos.total,
                        )
                      : 0;
                  return (
                    <tr key={c.id} className="relative">
                      <td className="relative overflow-visible">
                        <ContratoVistasHover contratoId={c.id} nombre={c.nombre}>
                          <Link
                            href={hrefContratoVista(c.id)}
                            className="font-semibold text-slate-900 hover:text-[#3D62F5]"
                          >
                            <span className="mr-1.5 text-[#3D62F5]">•</span>
                            {c.nombre}
                          </Link>
                        </ContratoVistasHover>
                        <div className="pl-3.5 text-[0.72rem] text-slate-500">
                          {c.faena.nombre}
                        </div>
                      </td>
                      <td className="text-sm text-slate-500">{c.faena.nombre}</td>
                      <td className="text-sm text-slate-500">{fmtFecha(c.fecha_inicio)}</td>
                      <td className="text-sm text-slate-500">{fmtFecha(c.fecha_termino)}</td>
                      <td>
                        <Chip estado={chip.clave} texto={chip.texto} />
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <div className="inline-block h-1.5 w-[100px] overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${c.stats.cumplimiento_pct}%`,
                                background: bar,
                              }}
                            />
                          </div>
                          <span
                            className="text-[0.78rem] font-semibold"
                            style={{ color: bar }}
                          >
                            {c.stats.cumplimiento_pct}%
                          </span>
                        </div>
                      </td>
                      <td className="text-[0.8rem]">
                        {c.stats.personal.acreditados} / {c.stats.personal.total}
                        <div className="text-[0.72rem] text-slate-500">{perPct}%</div>
                      </td>
                      <td className="text-[0.8rem]">
                        {c.stats.equipos.acreditados} / {c.stats.equipos.total}
                        <div className="text-[0.72rem] text-slate-500">{eqPct}%</div>
                      </td>
                      <td>
                        {c.stats.alertas_activas > 0 ? (
                          <Chip estado="porvenc" texto={String(c.stats.alertas_activas)} />
                        ) : (
                          <span className="text-sm text-slate-400">0</span>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <Link
                            href={hrefContratoVista(c.id)}
                            title="Ver"
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-[#3D62F5]"
                          >
                            👁
                          </Link>
                          <button
                            type="button"
                            title="Eliminar contrato"
                            onClick={() => eliminar(c)}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-4 py-3">
            <Paginador
              page={data.page}
              totalPaginas={data.total_pages}
              total={data.total}
              etiqueta="contratos"
              onPagina={setPage}
            />
          </div>
        </div>
      )}

      <Modal abierto={modal} titulo="Nuevo contrato" onCerrar={() => setModal(false)}>
        <form onSubmit={crear} className="space-y-4">
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}
          <Campo etiqueta="Nombre del contrato *">
            <input
              className="input"
              value={f.nombre}
              onChange={(e) => setF({ ...f, nombre: e.target.value })}
              required
            />
          </Campo>
          <Campo etiqueta="Código / N° contrato">
            <input
              className="input"
              placeholder="TIEX-MLP-OP-2026"
              value={f.codigo}
              onChange={(e) => setF({ ...f, codigo: e.target.value })}
            />
          </Campo>
          <Campo etiqueta="Faena *">
            <select
              className="input"
              value={f.faena_id}
              onChange={(e) => setF({ ...f, faena_id: e.target.value })}
              required
            >
              <option value="">Selecciona una faena…</option>
              {grupos.map((g) => (
                <optgroup key={g} label={g}>
                  {faenas
                    .filter((x) => (x.grupo ?? "Otras faenas") === g)
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.nombre} — {x.mandante}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo etiqueta="Fecha inicio">
              <input
                className="input"
                type="date"
                value={f.fecha_inicio}
                onChange={(e) => setF({ ...f, fecha_inicio: e.target.value })}
              />
            </Campo>
            <Campo etiqueta="Fecha término">
              <input
                className="input"
                type="date"
                value={f.fecha_termino}
                onChange={(e) => setF({ ...f, fecha_termino: e.target.value })}
              />
            </Campo>
          </div>
          {templatePreview && (
            <p className="rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-800">
              ℹ️ {templatePreview}
            </p>
          )}
          <button className="btn-primary w-full py-2.5">Crear contrato</button>
        </form>
      </Modal>
    </div>
  );
}

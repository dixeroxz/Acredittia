"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import * as Api from "@/lib/cliente";
import type { CategoriaEvento, EventoCalendario, Eventos } from "@/lib/tipos";
import { Campo, Chip, Modal, Spinner, Vacio } from "@/components/ui";
import BotonExportar from "@/components/BotonExportar";
import { exportarVencimientos } from "@/lib/exportar";

type Vista = "mes" | "semana" | "dia" | "agenda";
type CatManual = Exclude<CategoriaEvento, "vencimiento">;

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
const DIAS_CORTO = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const CAT_META: Record<
  CategoriaEvento,
  { label: string; bg: string; text: string; dot: string }
> = {
  vencimiento: {
    label: "Vencimiento",
    bg: "#fee2e2",
    text: "#b91c1c",
    dot: "#fda4af",
  },
  mantencion: {
    label: "Mantención",
    bg: "#dbeafe",
    text: "#1e40af",
    dot: "#93c5fd",
  },
  capacitacion: {
    label: "Capacitación",
    bg: "#fef3c7",
    text: "#92400e",
    dot: "#fcd34d",
  },
  administrativo: {
    label: "Administrativo",
    bg: "#e9d5ff",
    text: "#6b21a8",
    dot: "#c4b5fd",
  },
  entrega: {
    label: "Entrega",
    bg: "#dcfce7",
    text: "#166534",
    dot: "#86efac",
  },
  otro: {
    label: "Otro",
    bg: "#dcfce7",
    text: "#166534",
    dot: "#86efac",
  },
};

const CATS_MANUALES: { id: CatManual; label: string }[] = [
  { id: "mantencion", label: "Mantención" },
  { id: "capacitacion", label: "Capacitación" },
  { id: "administrativo", label: "Administrativo" },
  { id: "entrega", label: "Entrega" },
  { id: "otro", label: "Otro" },
];

function isoLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseISO(s: string) {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function startOfWeekMon(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = x.getDay();
  const offset = dow === 0 ? 6 : dow - 1;
  return addDays(x, -offset);
}

function startOfMonthGrid(year: number, month: number) {
  return startOfWeekMon(new Date(year, month, 1));
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function truncTitulo(t: string, n = 16) {
  return t.length > n ? `${t.slice(0, n)}…` : t;
}

function chipEstado(e: EventoCalendario) {
  if (e.completado) return { clave: "ok" as const, texto: "Completado" };
  if (e.estado_calc === "venc" || e.dias < 0)
    return { clave: "venc" as const, texto: "Vencido" };
  if (e.estado_calc === "porvenc" || (e.dias >= 0 && e.dias <= 30))
    return {
      clave: "porvenc" as const,
      texto: e.dias === 0 ? "Hoy" : `Vence en ${e.dias}d`,
    };
  return { clave: "ok" as const, texto: "Programado" };
}

export default function CalendarioPage() {
  const hoy = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);

  const [cursor, setCursor] = useState(() => new Date(hoy));
  const [vista, setVista] = useState<Vista>("mes");
  const [data, setData] = useState<Eventos | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [modalNuevo, setModalNuevo] = useState(false);
  const [detalle, setDetalle] = useState<EventoCalendario | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState({
    titulo: "",
    fecha: isoLocal(hoy),
    categoria: "capacitacion" as CatManual,
    descripcion: "",
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const rango = useMemo(() => {
    if (vista === "mes") {
      const start = startOfMonthGrid(year, month);
      const end = addDays(start, 41); // 6 semanas
      return { desde: isoLocal(start), hasta: isoLocal(end) };
    }
    if (vista === "semana") {
      const start = startOfWeekMon(cursor);
      return { desde: isoLocal(start), hasta: isoLocal(addDays(start, 6)) };
    }
    if (vista === "dia") {
      const s = isoLocal(cursor);
      return { desde: s, hasta: s };
    }
    // agenda: 60 días desde hoy
    return {
      desde: isoLocal(hoy),
      hasta: isoLocal(addDays(hoy, 60)),
    };
  }, [vista, year, month, cursor, hoy]);

  const cargar = useCallback(() => {
    Api.calendario
      .eventos(rango.desde, rango.hasta)
      .then(setData)
      .catch((e) => setError(Api.mensajeError(e)));
  }, [rango.desde, rango.hasta]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const items = data?.items ?? [];

  const porDia = useMemo(() => {
    const map = new Map<string, EventoCalendario[]>();
    for (const e of items) {
      const k = e.fecha.slice(0, 10);
      const arr = map.get(k) ?? [];
      arr.push(e);
      map.set(k, arr);
    }
    return map;
  }, [items]);

  const kpis = useMemo(() => {
    const lim30 = addDays(hoy, 30);
    let proxVenc = 0;
    let criticos = 0;
    let programados = 0;
    let completados = 0;
    for (const e of items) {
      const f = parseISO(e.fecha);
      if (e.categoria === "vencimiento") {
        if (f >= hoy && f <= lim30) proxVenc += 1;
        if (e.dias < 0 || e.estado_calc === "venc") criticos += 1;
      }
      const mismoMes =
        f.getFullYear() === year && f.getMonth() === month;
      if (mismoMes) {
        if (e.completado) completados += 1;
        else if (e.categoria !== "vencimiento") programados += 1;
      }
    }
    // Si estamos en agenda/semana estrecha, completar KPIs con conteos del mes visible
    return { proxVenc, criticos, programados, completados };
  }, [items, hoy, year, month]);

  // KPIs más estables: pedir también ventana 30d + mes para números del mock
  const [kpiExtra, setKpiExtra] = useState({
    proxVenc: 0,
    criticos: 0,
    programados: 0,
    completados: 0,
  });

  useEffect(() => {
    const d30 = isoLocal(addDays(hoy, 30));
    const mesIni = isoLocal(new Date(year, month, 1));
    const mesFin = isoLocal(new Date(year, month + 1, 0));
    const desdeKpi = isoLocal(addDays(hoy, -60));
    Api.calendario
      .eventos(desdeKpi, d30 > mesFin ? d30 : mesFin)
      .then((ev) => {
        const lim30 = addDays(hoy, 30);
        let proxVenc = 0;
        let criticos = 0;
        let programados = 0;
        let completados = 0;
        for (const e of ev.items) {
          const f = parseISO(e.fecha);
          if (e.categoria === "vencimiento") {
            if (f >= hoy && f <= lim30) proxVenc += 1;
            if (e.dias < 0 || e.estado_calc === "venc") criticos += 1;
          }
          if (e.fecha >= mesIni && e.fecha <= mesFin) {
            if (e.completado) completados += 1;
            else if (e.categoria !== "vencimiento") programados += 1;
          }
        }
        setKpiExtra({ proxVenc, criticos, programados, completados });
      })
      .catch(() => {});
  }, [hoy, year, month, data?.total]);

  const proximos = useMemo(() => {
    return [...items]
      .filter((e) => !e.completado)
      .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.dias - b.dias)
      .slice(0, 8);
  }, [items]);

  const diasMes = useMemo(() => {
    const start = startOfMonthGrid(year, month);
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [year, month]);

  const diasSemana = useMemo(() => {
    const start = startOfWeekMon(cursor);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [cursor]);

  const irHoy = () => setCursor(new Date(hoy));
  const prev = () => {
    if (vista === "mes") setCursor(new Date(year, month - 1, 1));
    else if (vista === "semana") setCursor(addDays(cursor, -7));
    else if (vista === "dia") setCursor(addDays(cursor, -1));
    else setCursor(addDays(cursor, -30));
  };
  const next = () => {
    if (vista === "mes") setCursor(new Date(year, month + 1, 1));
    else if (vista === "semana") setCursor(addDays(cursor, 7));
    else if (vista === "dia") setCursor(addDays(cursor, 1));
    else setCursor(addDays(cursor, 30));
  };

  const tituloPeriodo = () => {
    if (vista === "mes") return `${MESES[month]} ${year}`;
    if (vista === "semana") {
      const s = startOfWeekMon(cursor);
      const e = addDays(s, 6);
      return `${s.getDate()}–${e.getDate()} ${MESES[e.getMonth()]} ${e.getFullYear()}`;
    }
    if (vista === "dia") {
      return cursor.toLocaleDateString("es-CL", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }
    return "Próximos 60 días";
  };

  const abrirNuevo = (fecha?: string) => {
    setForm({
      titulo: "",
      fecha: fecha ?? isoLocal(cursor),
      categoria: "capacitacion",
      descripcion: "",
    });
    setModalNuevo(true);
  };

  const crearEvento = async () => {
    if (!form.titulo.trim()) {
      setError("El título es obligatorio");
      return;
    }
    setGuardando(true);
    setError("");
    try {
      await Api.calendario.crear({
        titulo: form.titulo.trim(),
        fecha: form.fecha,
        categoria: form.categoria,
        descripcion: form.descripcion.trim() || null,
      });
      setModalNuevo(false);
      setToast("Evento creado");
      cargar();
    } catch (e) {
      setError(Api.mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  const toggleCompletado = async (e: EventoCalendario) => {
    if (!e.editable || !e.id) return;
    try {
      await Api.calendario.editar(e.id, { completado: !e.completado });
      setDetalle(null);
      setToast(e.completado ? "Marcado como pendiente" : "Evento completado");
      cargar();
    } catch (err) {
      setToast(Api.mensajeError(err));
    }
  };

  const eliminarEvento = async (e: EventoCalendario) => {
    if (!e.editable || !e.id) return;
    if (!window.confirm(`¿Eliminar «${e.titulo}»?`)) return;
    try {
      await Api.calendario.eliminar(e.id);
      setDetalle(null);
      setToast("Evento eliminado");
      cargar();
    } catch (err) {
      setToast(Api.mensajeError(err));
    }
  };

  if (!data) {
    return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;
  }

  const kpiCards = [
    {
      icono: "📅",
      bg: "rgba(61,98,245,.12)",
      titulo: "Vencimientos próximos",
      valor: kpiExtra.proxVenc || kpis.proxVenc,
      sub: "en los próximos 30 días",
      subClass: "text-amber-600",
    },
    {
      icono: "⚠️",
      bg: "rgba(239,68,68,.15)",
      titulo: "Eventos críticos",
      valor: kpiExtra.criticos || kpis.criticos,
      sub: "requieren atención",
      subClass: "text-red-500",
    },
    {
      icono: "📌",
      bg: "rgba(139,92,246,.15)",
      titulo: "Eventos programados",
      valor: kpiExtra.programados || kpis.programados,
      sub: "este mes",
      subClass: "text-slate-500",
    },
    {
      icono: "✅",
      bg: "rgba(16,185,129,.15)",
      titulo: "Eventos completados",
      valor: kpiExtra.completados || kpis.completados,
      sub: "este mes",
      subClass: "text-emerald-600",
    },
  ];

  const renderEvPill = (e: EventoCalendario) => {
    const meta = CAT_META[e.categoria] ?? CAT_META.otro;
    return (
      <button
        key={`${e.id ?? e.documento_id}-${e.fecha}-${e.titulo}`}
        type="button"
        title={e.titulo}
        onClick={(ev) => {
          ev.stopPropagation();
          setDetalle(e);
        }}
        className="mb-0.5 block w-full truncate rounded px-1 py-0.5 text-left text-[0.62rem] font-semibold leading-tight"
        style={{ background: meta.bg, color: meta.text }}
      >
        {truncTitulo(e.titulo)}
      </button>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Calendario
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Visualiza y gestiona los vencimientos y eventos importantes de
            acreditaciones, requisitos y mantenciones.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotonExportar
            label="↓ Exportar calendario"
            onExport={exportarVencimientos}
            onOk={setToast}
            onError={setToast}
          />
          <button
            type="button"
            className="btn-primary"
            onClick={() => abrirNuevo()}
          >
            + Nuevo evento
          </button>
        </div>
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
      {data.truncado && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Hay más eventos en este rango de los que se pueden mostrar.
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

      <div className="grid items-start gap-4 xl:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                  onClick={prev}
                  aria-label="Anterior"
                >
                  ←
                </button>
                <button
                  type="button"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-800 hover:border-[#3D62F5] hover:text-[#3D62F5]"
                  onClick={irHoy}
                >
                  Hoy
                </button>
                <button
                  type="button"
                  className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                  onClick={next}
                  aria-label="Siguiente"
                >
                  →
                </button>
                <span className="ml-1 text-base font-bold capitalize text-slate-900">
                  {tituloPeriodo()}
                </span>
              </div>
              <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
                {(
                  [
                    ["mes", "Mes"],
                    ["semana", "Semana"],
                    ["dia", "Día"],
                    ["agenda", "Agenda"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setVista(id)}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      vista === id
                        ? "bg-white text-[#3D62F5] shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {vista === "mes" && (
              <div className="overflow-x-auto">
              <div className="min-w-[36rem]">
                <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/80">
                  {DIAS_CORTO.map((d) => (
                    <div
                      key={d}
                      className="px-2 py-2 text-center text-[0.7rem] font-bold uppercase tracking-wide text-slate-500"
                    >
                      {d}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {diasMes.map((day) => {
                    const key = isoLocal(day);
                    const evs = porDia.get(key) ?? [];
                    const fuera = day.getMonth() !== month;
                    const esHoy = sameDay(day, hoy);
                    return (
                      <div
                        key={key}
                        role="button"
                        tabIndex={0}
                        onClick={() => abrirNuevo(key)}
                        onKeyDown={(ev) => {
                          if (ev.key === "Enter") abrirNuevo(key);
                        }}
                        className={`min-h-[96px] border-b border-r border-slate-100 p-1.5 transition hover:bg-slate-50/80 ${
                          fuera ? "bg-slate-50/60" : "bg-white"
                        }`}
                      >
                        <div
                          className={`mb-1 flex h-7 w-7 items-center justify-center text-sm font-semibold ${
                            esHoy
                              ? "rounded-full bg-[#3D62F5] text-white"
                              : fuera
                                ? "text-slate-300"
                                : "text-slate-700"
                          }`}
                        >
                          {day.getDate()}
                        </div>
                        <div className="space-y-0.5">
                          {evs.slice(0, 3).map(renderEvPill)}
                          {evs.length > 3 && (
                            <div className="px-1 text-[0.6rem] text-slate-400">
                              +{evs.length - 3} más
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              </div>
            )}

            {vista === "semana" && (
              <div className="overflow-x-auto">
              <div className="min-w-[36rem]">
                <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/80">
                  {diasSemana.map((day) => (
                    <div
                      key={isoLocal(day)}
                      className="px-2 py-2 text-center text-[0.7rem] font-bold uppercase tracking-wide text-slate-500"
                    >
                      {DIAS_CORTO[day.getDay() === 0 ? 6 : day.getDay() - 1]}{" "}
                      {day.getDate()}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {diasSemana.map((day) => {
                    const key = isoLocal(day);
                    const evs = porDia.get(key) ?? [];
                    const esHoy = sameDay(day, hoy);
                    return (
                      <div
                        key={key}
                        className={`min-h-[220px] border-b border-r border-slate-100 p-2 ${
                          esHoy ? "bg-[#EEF2FF]/40" : ""
                        }`}
                        onClick={() => abrirNuevo(key)}
                        role="button"
                        tabIndex={0}
                      >
                        {evs.map(renderEvPill)}
                        {evs.length === 0 && (
                          <span className="text-[0.7rem] text-slate-300">—</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              </div>
            )}

            {vista === "dia" && (
              <div className="min-h-[280px] p-4">
                {(porDia.get(isoLocal(cursor)) ?? []).length === 0 ? (
                  <Vacio mensaje="Sin eventos este día. Haz clic en «+ Nuevo evento» para agregar uno." />
                ) : (
                  <ul className="space-y-2">
                    {(porDia.get(isoLocal(cursor)) ?? []).map((e) => {
                      const meta = CAT_META[e.categoria];
                      const st = chipEstado(e);
                      return (
                        <li key={`${e.id ?? e.documento_id}-${e.titulo}`}>
                          <button
                            type="button"
                            onClick={() => setDetalle(e)}
                            className="flex w-full items-start gap-3 rounded-xl border border-slate-200 p-3 text-left hover:border-[#3D62F5]/40"
                          >
                            <span
                              className="mt-1 h-3 w-3 shrink-0 rounded-sm"
                              style={{ background: meta.dot }}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-slate-900">
                                {e.titulo}
                              </span>
                              <span className="block text-xs text-slate-500">
                                {meta.label}
                                {e.sujeto ? ` · ${e.sujeto.nombre}` : ""}
                                {e.contrato?.faena
                                  ? ` · ${e.contrato.faena}`
                                  : ""}
                              </span>
                            </span>
                            <Chip estado={st.clave} texto={st.texto} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}

            {vista === "agenda" && (
              <div className="min-h-[280px] p-4">
                {items.length === 0 ? (
                  <Vacio mensaje="Sin eventos en los próximos 60 días." />
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {[...items]
                      .sort((a, b) => a.fecha.localeCompare(b.fecha))
                      .map((e) => {
                        const f = parseISO(e.fecha);
                        const meta = CAT_META[e.categoria];
                        const st = chipEstado(e);
                        return (
                          <li key={`${e.id ?? e.documento_id}-${e.fecha}-${e.titulo}`}>
                            <button
                              type="button"
                              onClick={() => setDetalle(e)}
                              className="flex w-full items-center gap-3 py-3 text-left hover:bg-slate-50"
                            >
                              <div
                                className="w-12 shrink-0 rounded-lg px-1 py-1.5 text-center"
                                style={{ background: meta.bg, color: meta.text }}
                              >
                                <div className="text-lg font-extrabold leading-none">
                                  {f.getDate()}
                                </div>
                                <div className="text-[0.58rem] font-bold uppercase">
                                  {MESES[f.getMonth()].slice(0, 3)}
                                </div>
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-sm font-semibold text-slate-900">
                                  {e.titulo}
                                </div>
                                <div className="truncate text-xs text-slate-500">
                                  {meta.label}
                                  {e.sujeto ? ` · ${e.sujeto.nombre}` : ""}
                                </div>
                              </div>
                              <Chip estado={st.clave} texto={st.texto} />
                            </button>
                          </li>
                        );
                      })}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-500">
            {(
              [
                "vencimiento",
                "mantencion",
                "capacitacion",
                "administrativo",
                "entrega",
              ] as CategoriaEvento[]
            ).map((c) => (
              <span key={c} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-sm"
                  style={{ background: CAT_META[c].bg }}
                />
                {c === "entrega" ? "Entrega / Otro" : CAT_META[c].label}
              </span>
            ))}
          </div>
        </div>

        <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3.5">
            <span className="text-sm font-bold text-slate-900">
              Próximos eventos
            </span>
            <button
              type="button"
              className="text-[0.72rem] font-semibold text-[#3D62F5] hover:underline"
              onClick={() => {
                setVista("agenda");
                setCursor(new Date(hoy));
              }}
            >
              Ver calendario completo →
            </button>
          </div>
          <div className="max-h-[560px] overflow-y-auto px-4">
            {proximos.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                Sin eventos próximos
              </p>
            ) : (
              proximos.map((e) => {
                const f = parseISO(e.fecha);
                const st = chipEstado(e);
                const vencido = st.clave === "venc";
                return (
                  <button
                    key={`${e.id ?? e.documento_id}-${e.fecha}-${e.titulo}`}
                    type="button"
                    onClick={() => setDetalle(e)}
                    className="flex w-full gap-3 border-b border-slate-100 py-3 text-left last:border-0 hover:bg-slate-50/80"
                  >
                    <div
                      className="min-w-[50px] shrink-0 rounded-[10px] px-2 py-2 text-center"
                      style={{
                        background: vencido ? "#fee2e2" : "#fef3c7",
                        color: vencido ? "#b91c1c" : "#92400e",
                      }}
                    >
                      <div className="text-xl font-extrabold leading-none">
                        {f.getDate()}
                      </div>
                      <div className="text-[0.58rem] font-bold uppercase">
                        {MESES[f.getMonth()].slice(0, 3)}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[0.82rem] font-semibold text-slate-900">
                        {e.titulo}
                      </div>
                      <div className="truncate text-[0.75rem] text-slate-500">
                        {e.sujeto?.nombre ?? CAT_META[e.categoria].label}
                      </div>
                      <div className="truncate text-[0.75rem] text-slate-500">
                        {e.contrato?.faena ?? e.contrato?.nombre ?? "—"}
                      </div>
                      <div className="mt-1">
                        <Chip estado={st.clave} texto={st.texto} />
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>
      </div>

      <Modal
        abierto={modalNuevo}
        titulo="Nuevo evento"
        onCerrar={() => !guardando && setModalNuevo(false)}
      >
        <div className="space-y-4">
          <Campo etiqueta="Título *">
            <input
              className="input"
              value={form.titulo}
              onChange={(e) =>
                setForm((f) => ({ ...f, titulo: e.target.value }))
              }
              disabled={guardando}
              placeholder="Ej. Capacitación SSMA"
            />
          </Campo>
          <Campo etiqueta="Fecha *">
            <input
              type="date"
              className="input"
              value={form.fecha}
              onChange={(e) =>
                setForm((f) => ({ ...f, fecha: e.target.value }))
              }
              disabled={guardando}
            />
          </Campo>
          <Campo etiqueta="Categoría">
            <select
              className="input"
              value={form.categoria}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  categoria: e.target.value as CatManual,
                }))
              }
              disabled={guardando}
            >
              {CATS_MANUALES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Descripción">
            <textarea
              className="input min-h-[80px]"
              value={form.descripcion}
              onChange={(e) =>
                setForm((f) => ({ ...f, descripcion: e.target.value }))
              }
              disabled={guardando}
            />
          </Campo>
          <p className="text-xs text-slate-500">
            Los vencimientos se proyectan desde documentos; aquí solo se anotan
            mantenciones, capacitaciones y otros eventos.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="btn-ghost"
              disabled={guardando}
              onClick={() => setModalNuevo(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={guardando}
              onClick={crearEvento}
            >
              {guardando ? "Guardando…" : "Crear evento"}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        abierto={!!detalle}
        titulo={detalle?.titulo ?? "Evento"}
        onCerrar={() => setDetalle(null)}
      >
        {detalle && (
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap gap-2">
              <span
                className="rounded-md px-2 py-0.5 text-xs font-bold"
                style={{
                  background: CAT_META[detalle.categoria].bg,
                  color: CAT_META[detalle.categoria].text,
                }}
              >
                {CAT_META[detalle.categoria].label}
              </span>
              <Chip
                estado={chipEstado(detalle).clave}
                texto={chipEstado(detalle).texto}
              />
            </div>
            <p>
              <span className="text-slate-500">Fecha: </span>
              {parseISO(detalle.fecha).toLocaleDateString("es-CL", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            {detalle.sujeto && (
              <p>
                <span className="text-slate-500">Sujeto: </span>
                {detalle.sujeto.nombre}
              </p>
            )}
            {detalle.contrato && (
              <p>
                <span className="text-slate-500">Contrato / faena: </span>
                {detalle.contrato.nombre}
                {detalle.contrato.faena ? ` · ${detalle.contrato.faena}` : ""}
              </p>
            )}
            {detalle.descripcion && (
              <p className="text-slate-600">{detalle.descripcion}</p>
            )}
            {!detalle.editable && (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
                Este vencimiento se gestiona renovando el documento, no desde el
                calendario.
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              {detalle.editable && detalle.id && (
                <>
                  <button
                    type="button"
                    className="btn-ghost text-red-600"
                    onClick={() => eliminarEvento(detalle)}
                  >
                    Eliminar
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => toggleCompletado(detalle)}
                  >
                    {detalle.completado
                      ? "Marcar pendiente"
                      : "Marcar completado"}
                  </button>
                </>
              )}
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setDetalle(null)}
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import * as Api from "@/lib/cliente";
import type {
  EstadoIntegracion,
  Integracion,
  SyncLog,
  TipoIntegracion,
} from "@/lib/tipos";
import { Campo, Chip, Modal, Spinner, Vacio } from "@/components/ui";

type LogFila = SyncLog & { nombre: string; integracion_id?: string };

type Listado = {
  items: Integracion[];
  total: number;
  kpis: Record<string, number | string | null>;
  tipos_disponibles: { tipo: string; nombre: string }[];
};

const EMPTY_ITEMS: Integracion[] = [];

const DESC: Record<string, string> = {
  siga: "Sincroniza requisitos y estados de acreditación con la plataforma SIGA (Codelco / Antofagasta Minerals).",
  workmate:
    "Conexión directa con Workmate para sincronización de personal y documentación de gran minería.",
  metacontratas:
    "Sincroniza trabajadores, equipos y documentos con la plataforma Metacontratas (BHP / Collahuasi).",
  webcontrol:
    "Conector para la plataforma Webcontrol — acreditación en faenas de energía y construcción.",
  whatsapp:
    "Envío automático de notificaciones y alertas vía WhatsApp a los contactos de tu empresa.",
  gdrive:
    "Almacenamiento y respaldo automático de documentos acreditados en Google Drive.",
};

const META: Record<string, { ico: string; color: string }> = {
  siga: { ico: "✓", color: "#e8f5e9" },
  workmate: { ico: "W", color: "#e3f2fd" },
  metacontratas: { ico: "M", color: "#f3e5f5" },
  webcontrol: { ico: "WC", color: "#fff3e0" },
  whatsapp: { ico: "📱", color: "#dcfce7" },
  gdrive: { ico: "📁", color: "#fce4ec" },
};

function metaDe(tipo: string) {
  return META[tipo] ?? { ico: "🔌", color: "#EEF2FF" };
}

function chipEstado(e: EstadoIntegracion) {
  if (e === "activa") return { clave: "ok", texto: "Activa" };
  if (e === "con_error") return { clave: "venc", texto: "Con error" };
  return { clave: "baja", texto: "Desconectada" };
}

function fmtSync(iso: string | null | undefined) {
  if (!iso) return { cuando: "Sin sincronizar", sub: "—" };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { cuando: "—", sub: "—" };
  const hoy = new Date();
  const ayer = new Date();
  ayer.setDate(hoy.getDate() - 1);
  const hora = d.toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const mismoDia = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  let cuando: string;
  if (mismoDia(d, hoy)) cuando = `Hoy ${hora}`;
  else if (mismoDia(d, ayer)) cuando = `Ayer ${hora}`;
  else
    cuando = d.toLocaleString("es-CL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  return { cuando, sub: "Automática" };
}

function fmtFechaLog(iso: string | null | undefined) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-CL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function fmtDatos(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)} k`;
  return String(n);
}

export default function IntegracionesPage() {
  const [data, setData] = useState<Listado | null>(null);
  const [logs, setLogs] = useState<LogFila[]>([]);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [detalle, setDetalle] = useState<Integracion | null>(null);
  const [detalleLogs, setDetalleLogs] = useState<SyncLog[]>([]);
  const [modalNuevo, setModalNuevo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [verTodosLogs, setVerTodosLogs] = useState(false);
  const [form, setForm] = useState({
    tipo: "" as string,
    frecuencia: "daily" as "hourly" | "daily",
  });

  const cargar = useCallback(() => {
    Api.integraciones
      .listar({ page_size: 50 })
      .then((r) => {
        setData({
          items: r.items,
          total: r.total,
          kpis: r.kpis ?? {},
          tipos_disponibles: r.tipos_disponibles ?? [],
        });
      })
      .catch((e) => setError(Api.mensajeError(e)));
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const items = data?.items ?? EMPTY_ITEMS;

  useEffect(() => {
    if (!data || items.length === 0) {
      setLogs((prev) => (prev.length === 0 ? prev : []));
      return;
    }
    let cancel = false;
    Promise.all(
      items.map(async (i) => {
        try {
          const page = await Api.integraciones.logs(i.id, {
            page: 1,
            page_size: 5,
          });
          return page.items.map((l) => ({
            ...l,
            nombre: i.nombre,
            integracion_id: i.id,
          }));
        } catch {
          return [] as LogFila[];
        }
      }),
    ).then((arrays) => {
      if (cancel) return;
      const merged = arrays
        .flat()
        .sort((a, b) =>
          (b.started_at ?? "").localeCompare(a.started_at ?? ""),
        );
      setLogs(merged);
    });
    return () => {
      cancel = true;
    };
  }, [data, items]);

  const tiposConectados = useMemo(
    () => new Set(items.map((i) => i.tipo)),
    [items],
  );

  const tiposParaCrear = useMemo(() => {
    const disponibles = data?.tipos_disponibles ?? [];
    return disponibles.filter((t) => !tiposConectados.has(t.tipo as TipoIntegracion));
  }, [data?.tipos_disponibles, tiposConectados]);

  const syncsExitosas = useMemo(
    () => items.reduce((a, i) => a + (i.syncs_exitosas ?? 0), 0),
    [items],
  );

  const registrosTotales = useMemo(
    () => items.reduce((a, i) => a + (i.registros_sincronizados ?? 0), 0),
    [items],
  );

  const logsVisibles = verTodosLogs ? logs : logs.slice(0, 6);

  const abrirDetalle = async (i: Integracion) => {
    setDetalle(i);
    setMenuId(null);
    try {
      const page = await Api.integraciones.logs(i.id, {
        page: 1,
        page_size: 10,
      });
      setDetalleLogs(page.items);
    } catch {
      setDetalleLogs([]);
    }
  };

  const abrirNuevo = () => {
    setForm({
      tipo: tiposParaCrear[0]?.tipo ?? "",
      frecuencia: "daily",
    });
    setModalNuevo(true);
  };

  const crear = async () => {
    if (!form.tipo) {
      setError("Selecciona un tipo de integración");
      return;
    }
    setGuardando(true);
    setError("");
    try {
      await Api.integraciones.crear({
        tipo: form.tipo,
        config: { frecuencia: form.frecuencia },
      });
      setModalNuevo(false);
      setToast(
        "Integración creada. Configura credenciales para poder sincronizar.",
      );
      cargar();
    } catch (e) {
      setError(Api.mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  const sincronizar = async (i: Integracion) => {
    setSyncing(i.id);
    try {
      await Api.integraciones.sincronizar(i.id);
      setToast(`Sincronización de ${i.nombre} encolada`);
      cargar();
      if (detalle?.id === i.id) await abrirDetalle(i);
    } catch (e) {
      setToast(Api.mensajeError(e));
    } finally {
      setSyncing(null);
      setMenuId(null);
    }
  };

  const cambiarEstado = async (
    i: Integracion,
    estado: "activa" | "desconectada",
  ) => {
    try {
      await Api.integraciones.editar(i.id, { estado });
      setToast(
        estado === "activa"
          ? `${i.nombre} reactivada`
          : `${i.nombre} desconectada`,
      );
      setDetalle(null);
      cargar();
    } catch (e) {
      setToast(Api.mensajeError(e));
    }
    setMenuId(null);
  };

  const eliminar = async (i: Integracion) => {
    if (!window.confirm(`¿Eliminar la integración ${i.nombre}?`)) return;
    try {
      await Api.integraciones.eliminar(i.id);
      setToast(`${i.nombre} eliminada`);
      setDetalle(null);
      cargar();
    } catch (e) {
      setToast(Api.mensajeError(e));
    }
    setMenuId(null);
  };

  if (!data) {
    return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;
  }

  const activas = Number(data.kpis.activas ?? 0);
  const ultimaSync = fmtSync(
    typeof data.kpis.ultima_sincronizacion === "string"
      ? data.kpis.ultima_sincronizacion
      : null,
  );

  const kpiCards = [
    {
      icono: "🔌",
      bg: "rgba(61,98,245,.12)",
      titulo: "Integraciones activas",
      valor: String(activas),
      sub: "conectadas",
      subClass: "text-emerald-600",
    },
    {
      icono: "🔄",
      bg: "rgba(16,185,129,.15)",
      titulo: "Sincronizaciones exitosas",
      valor: String(syncsExitosas),
      sub: "histórico acumulado",
      subClass: "text-emerald-600",
    },
    {
      icono: "⏱️",
      bg: "rgba(139,92,246,.15)",
      titulo: "Última sincronización",
      valor: ultimaSync.cuando,
      valorClass: "text-lg",
      sub: "Todas las integraciones",
      subClass: "text-slate-500",
    },
    {
      icono: "☁️",
      bg: "rgba(245,158,11,.15)",
      titulo: "Registros sincronizados",
      valor: fmtDatos(registrosTotales),
      sub: "acumulado",
      subClass: "text-slate-500",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Integraciones
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Conecta ACREDITTIA con otras herramientas y sistemas que utilizas
            en tu empresa.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          disabled={tiposParaCrear.length === 0}
          onClick={abrirNuevo}
          title={
            tiposParaCrear.length === 0
              ? "Ya tienes todos los tipos disponibles"
              : undefined
          }
        >
          + Nueva integración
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
              <div
                className={`font-extrabold tracking-tight text-slate-900 ${
                  k.valorClass ?? "text-2xl"
                }`}
              >
                {k.valor}
              </div>
              <div className={`text-xs font-semibold ${k.subClass}`}>{k.sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {items.length === 0 ? (
          <Vacio
            mensaje="Aún no hay integraciones. Conecta SIGA, Workmate u otra plataforma con «+ Nueva integración»."
            cta={tiposParaCrear.length ? "+ Nueva integración" : undefined}
            onCta={tiposParaCrear.length ? abrirNuevo : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[0.7rem] font-bold uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Integración</th>
                  <th className="px-4 py-3">Descripción</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Última sincronización</th>
                  <th className="px-4 py-3">Datos sincronizados</th>
                  <th className="px-4 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => {
                  const m = metaDe(i.tipo);
                  const st = chipEstado(i.estado);
                  const sync = fmtSync(i.ultima_sync_at);
                  return (
                    <tr
                      key={i.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-sm font-bold text-[#2448E0]"
                            style={{ background: m.color }}
                          >
                            {m.ico}
                          </div>
                          <span className="text-sm font-semibold text-slate-900">
                            {i.nombre}
                          </span>
                        </div>
                      </td>
                      <td className="max-w-[280px] px-4 py-3 text-sm text-slate-500">
                        {DESC[i.tipo] ?? "Integración externa."}
                      </td>
                      <td className="px-4 py-3">
                        <Chip estado={st.clave} texto={st.texto} />
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {sync.cuando}
                        <div className="text-xs text-slate-400">{sync.sub}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {fmtDatos(i.registros_sincronizados)} registros
                        <div className="text-xs text-slate-400">
                          {i.syncs_exitosas} syncs ok
                          {i.syncs_fallidas
                            ? ` · ${i.syncs_fallidas} errores`
                            : ""}
                        </div>
                      </td>
                      <td className="relative px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="text-sm font-semibold text-[#3D62F5] hover:underline"
                            onClick={() => abrirDetalle(i)}
                          >
                            Ver detalles
                          </button>
                          <button
                            type="button"
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                            onClick={() =>
                              setMenuId((id) => (id === i.id ? null : i.id))
                            }
                          >
                            ⋮
                          </button>
                        </div>
                        {menuId === i.id && (
                          <div className="absolute right-4 top-11 z-20 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                            <button
                              type="button"
                              className="block w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                              disabled={
                                syncing === i.id || i.estado === "desconectada"
                              }
                              onClick={() => sincronizar(i)}
                            >
                              {syncing === i.id
                                ? "Sincronizando…"
                                : "Sincronizar ahora"}
                            </button>
                            {i.estado !== "desconectada" ? (
                              <button
                                type="button"
                                className="block w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                                onClick={() =>
                                  cambiarEstado(i, "desconectada")
                                }
                              >
                                Desconectar
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="block w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                                onClick={() => cambiarEstado(i, "activa")}
                              >
                                Reactivar
                              </button>
                            )}
                            <button
                              type="button"
                              className="block w-full px-3.5 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                              onClick={() => eliminar(i)}
                            >
                              Eliminar
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[1fr_300px]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-3.5 text-[0.95rem] font-bold text-slate-900">
            Logs de sincronización recientes
          </h3>
          {logsVisibles.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              Sin corridas registradas todavía.
            </p>
          ) : (
            <>
              <div className="mb-2 hidden grid-cols-[1fr_1fr_auto_2fr] gap-3 border-b border-slate-100 pb-2 text-[0.7rem] font-bold uppercase tracking-wide text-slate-500 md:grid">
                <span>Integración</span>
                <span>Fecha y hora</span>
                <span>Estado</span>
                <span>Mensaje</span>
              </div>
              <div className="divide-y divide-slate-100">
                {logsVisibles.map((l) => (
                  <div
                    key={l.id}
                    className="grid gap-2 py-2.5 text-sm md:grid-cols-[1fr_1fr_auto_2fr] md:items-center md:gap-3"
                  >
                    <span className="font-semibold text-slate-800">
                      {l.nombre}
                    </span>
                    <span className="text-slate-500">
                      {fmtFechaLog(l.started_at)}
                    </span>
                    <Chip
                      estado={l.status === "exito" ? "ok" : "venc"}
                      texto={l.status === "exito" ? "Éxito" : "Error"}
                    />
                    <span className="text-slate-500">
                      {l.mensaje ||
                        (l.status === "exito"
                          ? `Sincronización completada. ${l.registros_procesados} registros.`
                          : "Error de sincronización")}
                    </span>
                  </div>
                ))}
              </div>
              {logs.length > 6 && (
                <div className="mt-3.5 text-center">
                  <button
                    type="button"
                    className="text-sm font-semibold text-[#3D62F5] hover:underline"
                    onClick={() => setVerTodosLogs((v) => !v)}
                  >
                    {verTodosLogs
                      ? "Ver menos ←"
                      : "Ver todos los logs →"}
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-2 text-[0.95rem] font-bold text-slate-900">
            ¿Necesitas ayuda con integraciones?
          </h3>
          <p className="mb-4 text-sm text-slate-500">
            Consulta nuestra documentación o contacta con tu equipo de soporte.
          </p>
          <button
            type="button"
            className="btn-ghost mb-2 w-full justify-center"
            onClick={() => setToast("Documentación — próximamente")}
          >
            📖 Ver documentación
          </button>
          <button
            type="button"
            className="btn-ghost w-full justify-center"
            onClick={() => setToast("Soporte — próximamente")}
          >
            💬 Contactar soporte
          </button>
        </aside>
      </div>

      <Modal
        abierto={modalNuevo}
        titulo="Nueva integración"
        onCerrar={() => !guardando && setModalNuevo(false)}
      >
        <div className="space-y-4">
          <Campo etiqueta="Plataforma / servicio *">
            <select
              className="input"
              value={form.tipo}
              onChange={(e) =>
                setForm((f) => ({ ...f, tipo: e.target.value }))
              }
              disabled={guardando}
            >
              {tiposParaCrear.length === 0 && (
                <option value="">Sin tipos disponibles</option>
              )}
              {tiposParaCrear.map((t) => (
                <option key={t.tipo} value={t.tipo}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </Campo>
          {form.tipo && (
            <p className="text-xs text-slate-500">{DESC[form.tipo]}</p>
          )}
          <Campo etiqueta="Frecuencia de sync">
            <select
              className="input"
              value={form.frecuencia}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  frecuencia: e.target.value as "hourly" | "daily",
                }))
              }
              disabled={guardando}
            >
              <option value="daily">Diaria</option>
              <option value="hourly">Cada hora</option>
            </select>
          </Campo>
          <p className="text-xs text-slate-500">
            Las credenciales se configuran en el vault; la integración puede
            quedar desconectada hasta completarlas.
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
              disabled={guardando || !form.tipo}
              onClick={crear}
            >
              {guardando ? "Creando…" : "Crear integración"}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        abierto={!!detalle}
        titulo={detalle?.nombre ?? "Integración"}
        onCerrar={() => setDetalle(null)}
        ancho="max-w-xl"
      >
        {detalle && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Chip
                estado={chipEstado(detalle.estado).clave}
                texto={chipEstado(detalle.estado).texto}
              />
              <span className="text-slate-500">
                {fmtSync(detalle.ultima_sync_at).cuando}
              </span>
            </div>
            <p className="text-slate-600">
              {DESC[detalle.tipo] ?? "Integración externa."}
            </p>
            {detalle.ultimo_error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {detalle.ultimo_error}
              </p>
            )}
            <div className="grid grid-cols-1 gap-2 text-center sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-lg font-extrabold text-slate-900">
                  {detalle.syncs_exitosas}
                </div>
                <div className="text-[0.7rem] text-slate-500">Éxitos</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-lg font-extrabold text-slate-900">
                  {detalle.syncs_fallidas}
                </div>
                <div className="text-[0.7rem] text-slate-500">Errores</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-lg font-extrabold text-slate-900">
                  {fmtDatos(detalle.registros_sincronizados)}
                </div>
                <div className="text-[0.7rem] text-slate-500">Registros</div>
              </div>
            </div>
            <div>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Últimos logs
              </h4>
              {detalleLogs.length === 0 ? (
                <p className="text-slate-400">Sin logs</p>
              ) : (
                <ul className="max-h-48 space-y-2 overflow-y-auto">
                  {detalleLogs.map((l) => (
                    <li
                      key={l.id}
                      className="rounded-lg border border-slate-100 px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Chip
                          estado={l.status === "exito" ? "ok" : "venc"}
                          texto={l.status === "exito" ? "Éxito" : "Error"}
                        />
                        <span className="text-xs text-slate-400">
                          {fmtFechaLog(l.started_at)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {l.mensaje || "—"}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setDetalle(null)}
              >
                Cerrar
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={
                  syncing === detalle.id || detalle.estado === "desconectada"
                }
                onClick={() => sincronizar(detalle)}
              >
                {syncing === detalle.id
                  ? "Sincronizando…"
                  : "Sincronizar ahora"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

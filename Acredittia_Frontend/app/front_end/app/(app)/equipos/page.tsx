"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as Api from "@/lib/cliente";
import type { Contrato, Faena, Pagina, Persona, Sujeto } from "@/lib/tipos";
import { Campo, Chip, Modal, Paginador, Spinner, Vacio } from "@/components/ui";
import BotonExportar from "@/components/BotonExportar";
import { exportarRecurso } from "@/lib/exportar";

const TIPO_ICO: Record<string, string> = {
  "Tracto-Camión": "🚛",
  Camión: "🚚",
  "Camión Pluma": "🏗️",
  "Camión Aljibe": "🚰",
  "Cama Baja": "🚜",
  Semirremolque: "🚛",
  "Rampla Plana": "🚛",
  Camioneta: "🚙",
  JEEP: "🚙",
  Bus: "🚌",
  MINIBUS: "🚐",
  Furgón: "🚐",
  Automóvil: "🚗",
  Grúa: "🏗️",
  "Grúa Horquilla": "🏗️",
  Retroexcavadora: "🚜",
  Motoniveladora: "🚜",
  Generador: "⚡",
  Remolque: "🚛",
  Otro: "🔧",
};

type ContratoFila = Persona["contratos"][number] & { estado?: string };

function iconoTipo(tipo: string | null | undefined) {
  if (!tipo) return "🔧";
  return TIPO_ICO[tipo] ?? "🔧";
}

function estadoEquipo(p: Persona): { clave: string; texto: string } {
  const contratos = p.contratos as ContratoFila[];
  const tieneVenc = contratos.some((c) => c.estado === "venc");
  if (tieneVenc) return { clave: "venc", texto: "Vencido" };
  const pv = p.proximo_vencimiento;
  if (pv && pv.dias <= 30) return { clave: "porvenc", texto: "Por vencer" };
  if (p.activos === 0 || p.faenas.length === 0) return { clave: "falta", texto: "Sin asignación" };
  if (p.cumplimiento_pct >= 70) return { clave: "ok", texto: "Acreditado" };
  return { clave: "proc", texto: "En proceso" };
}

function fmtFecha(iso: string) {
  return new Date(iso + (iso.length <= 10 ? "T12:00:00" : "")).toLocaleDateString("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function nombreEquipo(p: Persona) {
  const marcaModelo = [p.marca, p.modelo].filter(Boolean).join(" ").trim();
  if (marcaModelo) return marcaModelo;
  if (p.nombre && p.nombre !== p.patente) return p.nombre;
  return p.tipo_equipo || p.patente || "Equipo";
}

function codigoCorto(p: Persona) {
  const raw = (p.patente || p.nombre || "EQ").replace(/\W/g, "");
  return raw.slice(0, 4).toUpperCase() || "EQ";
}

type Kpis = {
  total: number;
  acreditados: number;
  porVencer: number;
  vencidos: number;
  sinAsignacion: number;
};

export default function EquiposPage() {
  const router = useRouter();
  const [data, setData] = useState<Pagina<Persona> | null>(null);
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [page, setPage] = useState(1);
  const [contratos, setContratos] = useState<Contrato[]>([]);
  const [faenas, setFaenas] = useState<Faena[]>([]);
  const [tipos, setTipos] = useState<string[]>([]);
  const [filtro, setFiltro] = useState({
    search: "",
    estado: "",
    faena_id: "",
    tipo_equipo: "",
  });
  const [modal, setModal] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [abriendo, setAbriendo] = useState<string | null>(null);
  const [f, setF] = useState({
    contrato_id: "",
    patente: "",
    tipo_equipo: "",
    marca: "",
    modelo: "",
    anio: "",
  });

  const cargar = useCallback(() => {
    Api.flota
      .listar({
        page,
        page_size: 25,
        search: filtro.search || undefined,
        estado: filtro.estado || undefined,
        faena_id: filtro.faena_id || undefined,
        tipo_equipo: filtro.tipo_equipo || undefined,
      })
      .then(setData)
      .catch((e) => setError(Api.mensajeError(e)));
  }, [page, filtro]);

  const cargarKpis = useCallback(() => {
    Promise.all([
      Api.flota.listar({ page_size: 1 }),
      Api.flota.listar({ estado: "ok", page_size: 1 }),
      Api.flota.listar({ estado: "venc", page_size: 1 }),
      Api.lista(Api.flota.listar({ page_size: 100 })),
    ])
      .then(([tot, ok, venc, muestra]) => {
        const porVencer = muestra.filter((p) => {
          const d = p.proximo_vencimiento?.dias;
          return d != null && d >= 0 && d <= 30;
        }).length;
        const sinAsignacion = muestra.filter(
          (p) => p.activos === 0 || p.faenas.length === 0,
        ).length;
        setKpis({
          total: tot.total,
          acreditados: ok.total,
          porVencer,
          vencidos: venc.total,
          sinAsignacion,
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);
  useEffect(() => {
    setPage(1);
  }, [filtro]);
  useEffect(() => {
    cargarKpis();
  }, [cargarKpis, aviso]);

  useEffect(() => {
    Api.paginarTodo<Contrato>((p, ps) => Api.contratos.listar({ page: p, page_size: ps }))
      .then(setContratos)
      .catch(() => {});
    Api.paginarTodo<Faena>((p, ps) => Api.faenas.listar({ page: p, page_size: ps }))
      .then(setFaenas)
      .catch(() => {});
    Api.catalogo
      .tiposEquipo()
      .then((r) => setTipos(Api.items(r)))
      .catch(() => {});
  }, []);

  const items = Api.items(data);

  const pct = (n: number) => {
    if (!kpis?.total) return 0;
    return Math.round((n / kpis.total) * 100);
  };

  const abrirFicha = async (p: Persona) => {
    if (!p.patente) return;
    setAbriendo(p.patente);
    setError("");
    try {
      const sujetos = await Api.lista(
        Api.equipos.listar({ search: p.patente, page_size: 20 }),
      );
      const match =
        sujetos.find((s: Sujeto) => s.patente === p.patente && s.estado !== "baja") ??
        sujetos.find((s: Sujeto) => s.patente === p.patente) ??
        sujetos[0];
      if (!match) {
        setError("No se encontró el registro del equipo.");
        return;
      }
      router.push(`/equipos/${match.id}`);
    } catch (e) {
      setError(Api.mensajeError(e));
    } finally {
      setAbriendo(null);
    }
  };

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setAviso("");
    try {
      const s = await Api.equipos.crear({
        contrato_id: f.contrato_id,
        patente: f.patente,
        tipo_equipo: f.tipo_equipo,
        marca: f.marca || null,
        modelo: f.modelo || null,
        anio: f.anio ? Number(f.anio) : null,
      });
      setModal(false);
      setF({ contrato_id: "", patente: "", tipo_equipo: "", marca: "", modelo: "", anio: "" });
      setAviso(`${s.patente} agregado con ${s.documentos_creados} documentos requeridos.`);
      setPage(1);
      cargar();
      cargarKpis();
    } catch (err) {
      setError(Api.mensajeError(err));
    }
  };

  const kpiCards = useMemo(() => {
    if (!kpis) return null;
    return [
      {
        icono: "🚛",
        bg: "rgba(61,98,245,.12)",
        titulo: "Total equipos / vehículos",
        valor: kpis.total,
        sub: "en tu empresa",
        subClass: "text-slate-500",
      },
      {
        icono: "✅",
        bg: "rgba(16,185,129,.15)",
        titulo: "Acreditados",
        valor: kpis.acreditados,
        sub: `${pct(kpis.acreditados)}% del total`,
        subClass: "text-emerald-500",
      },
      {
        icono: "⏳",
        bg: "rgba(245,158,11,.15)",
        titulo: "Por vencer (próx. 30 días)",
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
      {
        icono: "📋",
        bg: "rgba(148,163,184,.15)",
        titulo: "Sin asignación a faena",
        valor: kpis.sinAsignacion,
        sub: `${pct(kpis.sinAsignacion)}% del total`,
        subClass: "text-slate-500",
      },
    ];
  }, [kpis]);

  if (!data) return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Equipos / Vehículos
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Administra todos los equipos y vehículos acreditados de tu empresa.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotonExportar
            onExport={() => exportarRecurso("equipos")}
            onOk={setAviso}
            onError={setError}
          />
          <button type="button" className="btn-primary" onClick={() => setModal(true)}>
            + Agregar equipo / vehículo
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
      )}

      <div className="flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          placeholder="Buscar por patente, código interno o tipo..."
          value={filtro.search}
          onChange={(e) => setFiltro({ ...filtro, search: e.target.value })}
        />
        <select
          className="input max-w-[180px]"
          value={filtro.estado}
          onChange={(e) => setFiltro({ ...filtro, estado: e.target.value })}
        >
          <option value="">Estado: Todos</option>
          <option value="ok">Acreditado</option>
          <option value="proc">En proceso</option>
          <option value="venc">Vencido</option>
          <option value="falta">Pendiente</option>
          <option value="baja">De baja</option>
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
        <select
          className="input max-w-[200px]"
          value={filtro.tipo_equipo}
          onChange={(e) => setFiltro({ ...filtro, tipo_equipo: e.target.value })}
        >
          <option value="">Tipo: Todos</option>
          {tipos.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {items.length === 0 ? (
        <Vacio mensaje="No hay equipos con ese filtro." />
      ) : (
        <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,.04)]">
          <div className="overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Equipo / Vehículo</th>
                  <th>Patente / ID</th>
                  <th>Tipo</th>
                  <th>Modelo / Marca</th>
                  <th>Faenas asignadas</th>
                  <th>Estado</th>
                  <th>Vencimiento próximo</th>
                  <th>Certificaciones principales</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => {
                  const est = estadoEquipo(p);
                  const pv = p.proximo_vencimiento;
                  const faenasTxt = p.faenas.join(", ");
                  const marcaModelo = [p.marca, p.modelo].filter(Boolean).join(" ") || "—";
                  return (
                    <tr key={p.patente ?? p.nombre}>
                      <td>
                        <button
                          type="button"
                          onClick={() => abrirFicha(p)}
                          className="flex items-center gap-2.5 text-left"
                        >
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[#EEF2FF] text-[1.1rem]">
                            {iconoTipo(p.tipo_equipo)}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-semibold text-[#3D62F5] hover:underline">
                              {nombreEquipo(p)}
                            </span>
                            <span className="block text-[0.72rem] text-slate-500">
                              Código: {codigoCorto(p)}
                            </span>
                          </span>
                        </button>
                      </td>
                      <td className="font-mono text-sm font-semibold text-[#0891B2]">
                        {p.patente ?? "—"}
                      </td>
                      <td className="text-sm text-slate-500">{p.tipo_equipo ?? "—"}</td>
                      <td className="text-sm">{marcaModelo}</td>
                      <td className="text-sm">
                        {p.faenas.length} faena{p.faenas.length !== 1 ? "s" : ""}
                        <div
                          className="max-w-[120px] truncate text-[0.72rem] text-slate-500"
                          title={faenasTxt}
                        >
                          {faenasTxt || "—"}
                        </div>
                      </td>
                      <td>
                        <Chip estado={est.clave} texto={est.texto} />
                      </td>
                      <td>
                        {pv ? (
                          <div>
                            <div
                              className={`text-[0.75rem] font-semibold ${
                                est.clave === "venc"
                                  ? "text-red-500"
                                  : est.clave === "porvenc"
                                    ? "text-amber-500"
                                    : "text-slate-800"
                              }`}
                            >
                              {fmtFecha(pv.vence)}
                            </div>
                            <div className="text-[0.72rem] text-slate-500">
                              {pv.dias < 0
                                ? `hace ${Math.abs(pv.dias)} días`
                                : `en ${pv.dias} días`}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          {p.certificaciones_principales.length === 0 && (
                            <span className="text-[0.78rem] text-slate-400">—</span>
                          )}
                          {p.certificaciones_principales.map((c) => (
                            <span
                              key={c.titulo}
                              className="inline-block max-w-[7.5rem] truncate rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[0.7rem] font-semibold text-[#2448E0]"
                              title={c.titulo}
                            >
                              {c.titulo.slice(0, 12)}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Ver"
                            disabled={abriendo === p.patente}
                            onClick={() => abrirFicha(p)}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-[#3D62F5] disabled:opacity-50"
                          >
                            👁
                          </button>
                          <button
                            type="button"
                            title="Opciones"
                            onClick={() => window.alert("Más opciones — próximamente")}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          >
                            ⋮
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
              etiqueta="equipos"
              onPagina={setPage}
            />
          </div>
        </div>
      )}

      <Modal
        abierto={modal}
        titulo="Agregar equipo / vehículo"
        onCerrar={() => setModal(false)}
      >
        <form onSubmit={crear} className="space-y-4">
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}
          <Campo etiqueta="Contrato *">
            <select
              className="input"
              value={f.contrato_id}
              onChange={(e) => setF({ ...f, contrato_id: e.target.value })}
              required
            >
              <option value="">Selecciona…</option>
              {contratos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} — {c.faena.nombre}
                </option>
              ))}
            </select>
          </Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo etiqueta="Patente *">
              <input
                className="input uppercase"
                placeholder="ABCD-12"
                value={f.patente}
                onChange={(e) => setF({ ...f, patente: e.target.value.toUpperCase() })}
                required
              />
            </Campo>
            <Campo etiqueta="Tipo *">
              <select
                className="input"
                value={f.tipo_equipo}
                onChange={(e) => setF({ ...f, tipo_equipo: e.target.value })}
                required
              >
                <option value="">Selecciona…</option>
                {tipos.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Campo>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Campo etiqueta="Marca">
              <input
                className="input"
                value={f.marca}
                onChange={(e) => setF({ ...f, marca: e.target.value })}
              />
            </Campo>
            <Campo etiqueta="Modelo">
              <input
                className="input"
                value={f.modelo}
                onChange={(e) => setF({ ...f, modelo: e.target.value })}
              />
            </Campo>
            <Campo etiqueta="Año">
              <input
                className="input"
                type="number"
                min={1990}
                max={2030}
                value={f.anio}
                onChange={(e) => setF({ ...f, anio: e.target.value })}
              />
            </Campo>
          </div>
          <p className="rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-800">
            ℹ️ Se instanciarán los requisitos de equipo del contrato y de la faena.
          </p>
          <button className="btn-primary w-full py-2.5">Agregar equipo / vehículo</button>
        </form>
      </Modal>
    </div>
  );
}

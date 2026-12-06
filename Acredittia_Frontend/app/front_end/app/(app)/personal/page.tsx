"use client";

import { useCallback, useEffect, useMemo, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import * as Api from "@/lib/cliente";
import type { Cargo, Contrato, Faena, Pagina, Persona, Sujeto } from "@/lib/tipos";
import { Campo, Chip, Modal, Paginador, Spinner, Vacio } from "@/components/ui";
import BotonExportar from "@/components/BotonExportar";
import { exportarRecurso } from "@/lib/exportar";
import {
  cargarMultiContrato,
  cargarReusoDocs,
  guardarMultiContrato,
  guardarReusoDocs,
} from "@/lib/front-only";

/** Normaliza como el backend (`checklist.resolver_cargo`) para casar el texto. */
const normalizar = (s: string) =>
  s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const AVATAR_COLORS = [
  "#3D62F5", "#0E9384", "#8A63D2", "#C1663A", "#0891B2", "#059669", "#B45309", "#7C3AED",
];

function colorAvatar(nombre: string) {
  let h = 0;
  for (let i = 0; i < nombre.length; i++) h = (h + nombre.charCodeAt(i) * 17) % AVATAR_COLORS.length;
  return AVATAR_COLORS[h];
}

function iniciales(nombre: string) {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

type ContratoPersona = Persona["contratos"][number] & {
  estado?: string;
  contrato_estado?: string;
};

function estadoPersona(p: Persona): { clave: string; texto: string } {
  const contratos = p.contratos as ContratoPersona[];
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

type Kpis = {
  total: number;
  acreditados: number;
  porVencer: number;
  vencidos: number;
  sinAsignacion: number;
};

export default function PersonalPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <PersonalPageInner />
    </Suspense>
  );
}

function PersonalPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const cargoFromUrl = searchParams.get("cargo_id") ?? "";
  const [data, setData] = useState<Pagina<Persona> | null>(null);
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [page, setPage] = useState(1);
  const [contratos, setContratos] = useState<Contrato[]>([]);
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [faenas, setFaenas] = useState<Faena[]>([]);
  const [filtro, setFiltro] = useState({
    search: "",
    estado: "",
    faena_id: "",
    cargo_id: cargoFromUrl,
  });

  useEffect(() => {
    if (cargoFromUrl) setFiltro((prev) => ({ ...prev, cargo_id: cargoFromUrl }));
  }, [cargoFromUrl]);

  const [modal, setModal] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [abriendo, setAbriendo] = useState<string | null>(null);
  const [f, setF] = useState({
    contrato_id: "",
    nombre: "",
    rut: "",
    cargo: "",
    es_conductor: false,
  });
  const [multiMap, setMultiMap] = useState<Record<string, string[]>>({});
  const [reusoMap, setReusoMap] = useState<Record<string, string[]>>({});
  const [gestionar, setGestionar] = useState<Persona | null>(null);
  const [selContratos, setSelContratos] = useState<string[]>([]);
  const [selDocs, setSelDocs] = useState<string[]>([]);

  useEffect(() => {
    setMultiMap(cargarMultiContrato());
    setReusoMap(cargarReusoDocs());
  }, []);

  const cargar = useCallback(() => {
    Api.personas
      .listar({
        page,
        page_size: 25,
        search: filtro.search || undefined,
        estado: filtro.estado || undefined,
        faena_id: filtro.faena_id || undefined,
        cargo_id: filtro.cargo_id || undefined,
      })
      .then(setData)
      .catch((e) => setError(Api.mensajeError(e)));
  }, [page, filtro]);

  const cargarKpis = useCallback(() => {
    Promise.all([
      Api.personas.listar({ page_size: 1 }),
      Api.personas.listar({ estado: "ok", page_size: 1 }),
      Api.personas.listar({ estado: "venc", page_size: 1 }),
      Api.personas.listar({ sin_asignacion: true, page_size: 1 }),
      Api.lista(Api.personas.listar({ page_size: 100 })),
    ])
      .then(([tot, ok, venc, sin, muestra]) => {
        const porVencer = muestra.filter((p) => {
          const d = p.proximo_vencimiento?.dias;
          return d != null && d >= 0 && d <= 30;
        }).length;
        setKpis({
          total: tot.total,
          acreditados: ok.total,
          porVencer,
          vencidos: venc.total,
          sinAsignacion: sin.total,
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
    Api.paginarTodo<Cargo>((p, ps) => Api.cargos.listar({ page: p, page_size: ps, activo: true }))
      .then(setCargos)
      .catch(() => {});
    Api.paginarTodo<Faena>((p, ps) => Api.faenas.listar({ page: p, page_size: ps }))
      .then(setFaenas)
      .catch(() => {});
  }, []);

  const items = Api.items(data);

  const pct = (n: number) => {
    if (!kpis?.total) return 0;
    return Math.round((n / kpis.total) * 100);
  };

  const abrirFicha = async (p: Persona) => {
    if (!p.rut) return;
    setAbriendo(p.rut);
    setError("");
    try {
      const sujetos = await Api.lista(
        Api.personal.listar({ search: p.rut, page_size: 20 }),
      );
      const match =
        sujetos.find((s: Sujeto) => s.rut === p.rut && s.estado !== "baja") ??
        sujetos.find((s: Sujeto) => s.rut === p.rut) ??
        sujetos[0];
      if (!match) {
        setError("No se encontró el registro del trabajador.");
        return;
      }
      router.push(`/personal/${match.id}`);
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
    const texto = f.cargo.trim();
    const conocido = cargos.find((c) => normalizar(c.nombre) === normalizar(texto));
    try {
      const s = await Api.personal.crear({
        contrato_id: f.contrato_id,
        nombre: f.nombre,
        rut: f.rut,
        es_conductor: f.es_conductor,
        ...(conocido ? { cargo_id: conocido.id } : texto ? { cargo: texto } : {}),
      });
      setModal(false);
      setF({ contrato_id: "", nombre: "", rut: "", cargo: "", es_conductor: false });
      const partes = [`${s.documentos_creados} documentos creados`];
      if (s.cargo_creado) {
        partes.push(
          `se creó el cargo «${s.cargo}» en el catálogo de la empresa: conviene clasificarlo`,
        );
        Api.paginarTodo<Cargo>((p, ps) => Api.cargos.listar({ page: p, page_size: ps, activo: true }))
          .then(setCargos)
          .catch(() => {});
      }
      if (s.expediente_emsipor_creado) partes.push("se abrió el expediente EMSIPOR");
      setAviso(`${s.nombre} agregado: ${partes.join("; ")}.`);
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
        icono: "👥",
        bg: "rgba(61,98,245,.12)",
        titulo: "Total personal",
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
      {/* Cabecera de vista (HTML view-head) */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Personal</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Gestiona y supervisa a todo el personal acreditado de tu empresa en sus diferentes
            faenas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotonExportar
            onExport={() => exportarRecurso("personal")}
            onOk={setAviso}
            onError={setError}
          />
          <button type="button" className="btn-primary" onClick={() => setModal(true)}>
            + Agregar personal
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
      )}
      {aviso && (
        <p className="rounded-lg bg-sky-50 px-4 py-2 text-sm text-sky-800">ℹ️ {aviso}</p>
      )}

      {/* KPIs */}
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

      {/* Filtros */}
      <div className="flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          placeholder="Buscar por nombre, RUT o cargo..."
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
          className="input max-w-[220px]"
          value={filtro.cargo_id}
          onChange={(e) => setFiltro({ ...filtro, cargo_id: e.target.value })}
        >
          <option value="">Cargo: Todos</option>
          {cargos.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      {items.length === 0 ? (
        <Vacio mensaje="No hay trabajadores con ese filtro." />
      ) : (
        <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,.04)]">
          <div className="overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Trabajador</th>
                  <th>RUT</th>
                  <th>Cargo</th>
                  <th>Faenas asignadas</th>
                  <th>Estado</th>
                  <th>Vencimiento próximo</th>
                  <th>Certificaciones principales</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => {
                  const est = estadoPersona(p);
                  const pv = p.proximo_vencimiento;
                  const clave = p.rut || p.nombre;
                  const extras = multiMap[clave] ?? [];
                  const extrasNombres = extras
                    .map((cid) => contratos.find((c) => c.id === cid))
                    .filter(Boolean)
                    .map((c) => `${c!.nombre} (${c!.faena.nombre})`);
                  const todosContratos = [
                    ...p.contratos.map((c) => `${c.nombre} · ${c.faena}`),
                    ...extrasNombres,
                  ];
                  const faenasTxt = [...p.faenas, ...extrasNombres].join(", ");
                  const nContratos = p.contratos.length + extras.length;
                  return (
                    <tr key={p.rut ?? p.nombre}>
                      <td>
                        <button
                          type="button"
                          onClick={() => abrirFicha(p)}
                          className="flex items-center gap-2.5 text-left"
                        >
                          <span
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[0.72rem] font-bold text-white"
                            style={{ background: colorAvatar(p.nombre) }}
                          >
                            {iniciales(p.nombre)}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-semibold text-slate-900 hover:text-[#3D62F5]">
                              {p.nombre}
                            </span>
                            <span className="block text-[0.72rem] text-slate-500">{p.rut}</span>
                          </span>
                        </button>
                      </td>
                      <td className="font-mono text-xs text-slate-500">{p.rut ?? "—"}</td>
                      <td className="text-sm">{p.cargo ?? "—"}</td>
                      <td className="text-sm">
                        {nContratos} contrato{nContratos !== 1 ? "s" : ""}
                        <div
                          className="max-w-[160px] truncate text-[0.72rem] text-slate-500"
                          title={todosContratos.join(" · ") || faenasTxt}
                        >
                          {todosContratos.join(" · ") || faenasTxt || "—"}
                        </div>
                        {extras.length > 0 && (
                          <span className="mt-0.5 inline-block rounded bg-violet-50 px-1.5 py-0.5 text-[10px] font-bold text-violet-700">
                            Multi-contrato
                          </span>
                        )}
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
                                : `${pv.dias} días`}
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
                          {p.certificaciones_principales.map((c) => {
                            const docKey = `${clave}|${c.titulo}`;
                            const reusado = (reusoMap[docKey] ?? []).length;
                            return (
                              <span
                                key={c.titulo}
                                className="inline-block max-w-[7.5rem] truncate rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[0.7rem] font-semibold text-[#2448E0]"
                                title={reusado ? `${c.titulo} · reutilizado en ${reusado} contratos` : c.titulo}
                              >
                                {c.titulo.slice(0, 14)}
                                {reusado > 0 ? ` ·×${reusado}` : ""}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Ver"
                            disabled={abriendo === p.rut}
                            onClick={() => abrirFicha(p)}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-[#3D62F5] disabled:opacity-50"
                          >
                            👁
                          </button>
                          <button
                            type="button"
                            title="Asignar contratos y reutilizar docs"
                            onClick={() => {
                              const key = p.rut || p.nombre;
                              const ya = new Set([
                                ...p.contratos.map((c) => c.id),
                                ...(multiMap[key] ?? []),
                              ]);
                              setSelContratos([...ya]);
                              setSelDocs(p.certificaciones_principales.map((c) => c.titulo));
                              setGestionar(p);
                            }}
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            <Paginador
              page={data.page}
              totalPaginas={data.total_pages}
              total={data.total}
              etiqueta="trabajadores"
              onPagina={setPage}
            />
          </div>
        </div>
      )}

      <Modal abierto={modal} titulo="Agregar personal" onCerrar={() => setModal(false)}>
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
          <Campo etiqueta="Nombre completo *">
            <input
              className="input"
              value={f.nombre}
              onChange={(e) => setF({ ...f, nombre: e.target.value })}
              required
            />
          </Campo>
          <Campo etiqueta="RUT *">
            <input
              className="input"
              placeholder="12.345.678-5"
              value={f.rut}
              onChange={(e) => setF({ ...f, rut: e.target.value })}
              required
            />
          </Campo>
          <Campo etiqueta="Cargo">
            <input
              className="input"
              list="lista-cargos"
              placeholder="Conductor Nacional"
              value={f.cargo}
              onChange={(e) => setF({ ...f, cargo: e.target.value })}
            />
            <datalist id="lista-cargos">
              {cargos.map((c) => (
                <option key={c.id} value={c.nombre}>
                  {c.requiere_emsipor ? "Requiere EMSIPOR" : c.categoria}
                </option>
              ))}
            </datalist>
            <span className="mt-1 block text-xs text-slate-500">
              Elige uno del catálogo o escribe uno nuevo: si no existe se creará y te lo
              avisaremos para clasificarlo.
            </span>
          </Campo>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={f.es_conductor}
              onChange={(e) => setF({ ...f, es_conductor: e.target.checked })}
            />
            Es conductor (requiere Licencia Interna de Mina — agrega 9 documentos EMSIPOR)
          </label>
          <p className="rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-800">
            ℹ️ Se instanciarán los requisitos de personal del contrato y del cargo
            {f.es_conductor ? ", más los 9 documentos EMSIPOR" : ""}. El cargo también puede
            exigir el expediente EMSIPOR por sí solo.
          </p>
          <button className="btn-primary w-full py-2.5">Agregar personal</button>
        </form>
      </Modal>

      <Modal
        abierto={!!gestionar}
        titulo={gestionar ? `Contratos y documentos — ${gestionar.nombre}` : ""}
        onCerrar={() => setGestionar(null)}
      >
        {gestionar && (
          <div className="space-y-4 text-sm">
            <p className="text-slate-500">
              Una persona puede estar en varios contratos. Marca los contratos destino y,
              si quieres, reutiliza sus documentos ya cargados en todos ellos.
            </p>
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Contratos asignados
              </div>
              <div className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2">
                {contratos.map((c) => {
                  const on = selContratos.includes(c.id);
                  return (
                    <label key={c.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => {
                          setSelContratos((prev) =>
                            on ? prev.filter((x) => x !== c.id) : [...prev, c.id],
                          );
                        }}
                      />
                      <span>
                        <span className="font-semibold text-slate-800">{c.nombre}</span>
                        <span className="ml-1 text-xs text-slate-500">{c.faena.nombre}</span>
                      </span>
                    </label>
                  );
                })}
                {contratos.length === 0 && (
                  <p className="px-2 py-3 text-xs text-slate-400">No hay contratos cargados.</p>
                )}
              </div>
            </div>
            {gestionar.certificaciones_principales.length > 0 && (
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                  Reutilizar documentos en los contratos marcados
                </div>
                <div className="space-y-1 rounded-xl border border-slate-200 p-2">
                  {gestionar.certificaciones_principales.map((doc) => {
                    const on = selDocs.includes(doc.titulo);
                    return (
                      <label key={doc.titulo} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => {
                            setSelDocs((prev) =>
                              on ? prev.filter((x) => x !== doc.titulo) : [...prev, doc.titulo],
                            );
                          }}
                        />
                        <span className="font-medium text-slate-800">{doc.titulo}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-ghost" onClick={() => setGestionar(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  const key = gestionar.rut || gestionar.nombre;
                  const apiIds = new Set(gestionar.contratos.map((c) => c.id));
                  const extras = selContratos.filter((cid) => !apiIds.has(cid));
                  const nextMulti = { ...multiMap, [key]: extras };
                  setMultiMap(nextMulti);
                  guardarMultiContrato(nextMulti);

                  const nextReuso = { ...reusoMap };
                  for (const titulo of gestionar.certificaciones_principales.map((d) => d.titulo)) {
                    const docKey = `${key}|${titulo}`;
                    if (selDocs.includes(titulo) && selContratos.length > 0) {
                      nextReuso[docKey] = [...selContratos];
                    } else {
                      delete nextReuso[docKey];
                    }
                  }
                  setReusoMap(nextReuso);
                  guardarReusoDocs(nextReuso);
                  setGestionar(null);
                  setAviso(
                    extras.length > 0 || selDocs.length > 0
                      ? "Asignación multi-contrato y reuso de documentos guardados en este navegador."
                      : "Asignación actualizada.",
                  );
                }}
              >
                Guardar
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

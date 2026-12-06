"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as Api from "@/lib/cliente";
import type { Cargo, CategoriaCargo, RequisitosCargo } from "@/lib/tipos";
import { Campo, Chip, Modal, Spinner, Vacio } from "@/components/ui";
import BotonExportar from "@/components/BotonExportar";
import { exportarCsv } from "@/lib/exportar";

const CAT_LABEL: Record<CategoriaCargo, string> = {
  conduccion: "Conducción",
  operacion: "Operación",
  supervision: "Supervisión / Prevención",
  mantencion: "Mantención",
  administracion: "Administración",
  otro: "Otro",
};

const CAT_STYLE: Record<string, { bg: string; fg: string }> = {
  conduccion: { bg: "#ede9fe", fg: "#5b21b6" },
  supervision: { bg: "#dbeafe", fg: "#1e40af" },
  operacion: { bg: "#dcfce7", fg: "#166534" },
  mantencion: { bg: "#ffedd5", fg: "#9a3412" },
  administracion: { bg: "#e0f2fe", fg: "#075985" },
  otro: { bg: "#f1f5f9", fg: "#475569" },
};

function estadoDe(pct: number): { clave: string; texto: string } {
  if (pct >= 70) return { clave: "ok", texto: "Al día" };
  if (pct >= 40) return { clave: "porvenc", texto: "Atención" };
  return { clave: "venc", texto: "Crítico" };
}

function barColor(pct: number) {
  if (pct >= 70) return "#10B981";
  if (pct >= 40) return "#F59E0B";
  return "#EF4444";
}

export default function CargosPage() {
  const router = useRouter();
  const [cargos, setCargos] = useState<Cargo[] | null>(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [search, setSearch] = useState("");
  const [categoria, setCategoria] = useState("");
  const [menuId, setMenuId] = useState<string | null>(null);
  const [modalNuevo, setModalNuevo] = useState(false);
  const [detalle, setDetalle] = useState<RequisitosCargo | null>(null);
  const [cargandoDet, setCargandoDet] = useState(false);
  const [f, setF] = useState({
    nombre: "",
    categoria: "operacion" as CategoriaCargo,
    requiere_emsipor: false,
  });

  const cargar = useCallback(() => {
    Api.paginarTodo<Cargo>((p, ps) =>
      Api.cargos.listar({
        page: p,
        page_size: ps,
        activo: true,
        search: search || undefined,
        categoria: categoria || undefined,
      }),
    )
      .then(setCargos)
      .catch((e) => setError(Api.mensajeError(e)));
  }, [search, categoria]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    const close = () => setMenuId(null);
    if (menuId) {
      window.addEventListener("click", close);
      return () => window.removeEventListener("click", close);
    }
  }, [menuId]);

  const kpis = useMemo(() => {
    if (!cargos) return null;
    const trabajadores = cargos.reduce((a, c) => a + c.trabajadores, 0);
    const conEmsipor = cargos.filter((c) => c.requiere_emsipor).length;
    const avg = cargos.length
      ? Math.round(cargos.reduce((a, c) => a + c.cumplimiento_pct, 0) / cargos.length)
      : 0;
    return {
      total: cargos.length,
      trabajadores,
      conEmsipor,
      avg,
    };
  }, [cargos]);

  const abrirDetalle = async (c: Cargo) => {
    setError("");
    setCargandoDet(true);
    setDetalle(null);
    try {
      setDetalle(await Api.cargos.requisitos(c.id));
    } catch (e) {
      setError(Api.mensajeError(e));
    } finally {
      setCargandoDet(false);
    }
  };

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setAviso("");
    try {
      const creado = await Api.cargos.crear({
        nombre: f.nombre.trim(),
        categoria: f.categoria,
        requiere_emsipor: f.requiere_emsipor,
      });
      setModalNuevo(false);
      setF({ nombre: "", categoria: "operacion", requiere_emsipor: false });
      setAviso(`Cargo «${creado.nombre}» creado.`);
      cargar();
    } catch (err) {
      setError(Api.mensajeError(err));
    }
  };

  const desactivar = async (c: Cargo) => {
    setError("");
    setMenuId(null);
    try {
      await Api.cargos.eliminar(c.id);
      setAviso(`Cargo «${c.nombre}» desactivado.`);
      cargar();
    } catch (err) {
      setError(Api.mensajeError(err));
    }
  };

  if (!cargos || !kpis) {
    return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;
  }

  const kpiCards = [
    {
      icono: "🪪",
      bg: "rgba(61,98,245,.12)",
      titulo: "Cargos catalogados",
      valor: kpis.total,
      sub: "en tu dotación",
      subClass: "text-slate-500",
    },
    {
      icono: "👥",
      bg: "rgba(139,92,246,.15)",
      titulo: "Trabajadores asignados",
      valor: kpis.trabajadores,
      sub: "en todos los cargos",
      subClass: "text-slate-500",
    },
    {
      icono: "🚗",
      bg: "rgba(91,33,182,.15)",
      titulo: "Cargos con EMSIPOR",
      valor: kpis.conEmsipor,
      sub: "requieren licencia interna de mina",
      subClass: "text-slate-500",
    },
    {
      icono: "✅",
      bg: "rgba(16,185,129,.15)",
      titulo: "Cumplimiento promedio",
      valor: `${kpis.avg}%`,
      sub: "por cargo",
      subClass: "text-emerald-500",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Cargos</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Catálogo de cargos operativos y sus requisitos documentales.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotonExportar
            onExport={async () => exportarCsv(
              "cargos",
              ["Nombre", "Categoría", "Trabajadores", "EMSIPOR", "Cumplimiento %"],
              (cargos ?? []).map((c) => [
                c.nombre, c.categoria, c.trabajadores,
                c.requiere_emsipor ? "Sí" : "No", c.cumplimiento_pct,
              ]),
            )}
            onOk={setAviso}
            onError={setError}
          />
          <button type="button" className="btn-primary" onClick={() => setModalNuevo(true)}>
            + Nuevo cargo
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
          placeholder="Buscar cargo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input max-w-[220px]"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          <option value="">Categoría: Todas</option>
          {(Object.keys(CAT_LABEL) as CategoriaCargo[]).map((k) => (
            <option key={k} value={k}>
              {CAT_LABEL[k]}
            </option>
          ))}
        </select>
      </div>

      {cargos.length === 0 ? (
        <Vacio mensaje="No hay cargos con ese filtro." />
      ) : (
        <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,.04)]">
          <div className="overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Cargo</th>
                  <th>Categoría</th>
                  <th>Trabajadores</th>
                  <th>Requisitos aplicables</th>
                  <th>Cumplimiento</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cargos.map((c) => {
                  const est = estadoDe(c.cumplimiento_pct);
                  const style = CAT_STYLE[c.categoria] ?? CAT_STYLE.otro;
                  const nReq = c.requisitos.length;
                  return (
                    <tr key={c.id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm"
                            style={{ background: style.bg }}
                          >
                            🪪
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-slate-900">
                              {c.nombre}
                            </span>
                            {c.es_global && (
                              <span className="text-[0.68rem] text-slate-400">Catálogo global</span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className="inline-block rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold"
                          style={{ background: style.bg, color: style.fg }}
                        >
                          {CAT_LABEL[c.categoria] ?? c.categoria}
                        </span>
                      </td>
                      <td className="text-sm font-semibold">{c.trabajadores}</td>
                      <td className="text-sm text-slate-500">
                        {nReq} documento{nReq !== 1 ? "s" : ""}
                        {c.requiere_emsipor && (
                          <span className="ml-1 font-semibold text-violet-700">(+EMSIPOR)</span>
                        )}
                      </td>
                      <td>
                        <div className="flex min-w-[120px] items-center gap-2">
                          <span className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                            <span
                              className="block h-full rounded-full"
                              style={{
                                width: `${c.cumplimiento_pct}%`,
                                background: barColor(c.cumplimiento_pct),
                              }}
                            />
                          </span>
                          <span
                            className="text-[0.78rem] font-semibold"
                            style={{ color: barColor(c.cumplimiento_pct) }}
                          >
                            {c.cumplimiento_pct}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <Chip estado={est.clave} texto={est.texto} />
                      </td>
                      <td>
                        <div className="relative flex items-center gap-1">
                          <button
                            type="button"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                            title="Ver requisitos"
                            onClick={() => abrirDetalle(c)}
                          >
                            👁
                          </button>
                          <button
                            type="button"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                            title="Opciones"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuId(menuId === c.id ? null : c.id);
                            }}
                          >
                            ⋮
                          </button>
                          {menuId === c.id && (
                            <div
                              className="absolute right-0 top-8 z-20 min-w-[170px] rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                                onClick={() => {
                                  setMenuId(null);
                                  router.push(`/personal?cargo_id=${c.id}`);
                                }}
                              >
                                Ver personal
                              </button>
                              <button
                                type="button"
                                className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                                onClick={() => {
                                  setMenuId(null);
                                  abrirDetalle(c);
                                }}
                              >
                                Ver requisitos
                              </button>
                              {!c.es_global && (
                                <button
                                  type="button"
                                  className="block w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-slate-50"
                                  onClick={() => desactivar(c)}
                                >
                                  Desactivar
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
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
            <span>
              Mostrando 1 a {cargos.length} de {cargos.length} cargos
            </span>
            <span className="text-[#3D62F5]">10 por página</span>
          </div>
        </div>
      )}

      <Modal abierto={modalNuevo} onCerrar={() => setModalNuevo(false)} titulo="Nuevo cargo">
        <form className="space-y-3" onSubmit={crear}>
          <Campo etiqueta="Nombre">
            <input
              className="input"
              value={f.nombre}
              onChange={(e) => setF({ ...f, nombre: e.target.value })}
              required
              placeholder="Ej. Conductor Nacional"
            />
          </Campo>
          <Campo etiqueta="Categoría">
            <select
              className="input"
              value={f.categoria}
              onChange={(e) => setF({ ...f, categoria: e.target.value as CategoriaCargo })}
            >
              {(Object.keys(CAT_LABEL) as CategoriaCargo[]).map((k) => (
                <option key={k} value={k}>
                  {CAT_LABEL[k]}
                </option>
              ))}
            </select>
          </Campo>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={f.requiere_emsipor}
              onChange={(e) => setF({ ...f, requiere_emsipor: e.target.checked })}
            />
            Requiere EMSIPOR (licencia interna de mina)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setModalNuevo(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Crear cargo
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        abierto={!!detalle || cargandoDet}
        onCerrar={() => {
          setDetalle(null);
          setCargandoDet(false);
        }}
        titulo={detalle ? `Requisitos · ${detalle.cargo.nombre}` : "Requisitos"}
        ancho="max-w-xl"
      >
        {cargandoDet && <Spinner texto="Cargando requisitos..." />}
        {detalle && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap gap-2">
              {detalle.cargo.requiere_emsipor && (
                <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-800">
                  EMSIPOR
                </span>
              )}
              {detalle.cargo.es_global && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  Global
                </span>
              )}
            </div>
            <div>
              <h4 className="mb-2 font-semibold text-slate-800">
                Documentos personales ({detalle.personal.length})
              </h4>
              <ul className="space-y-1.5">
                {detalle.personal.map((r) => (
                  <li
                    key={r.template_id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
                  >
                    <span>{r.titulo}</span>
                    <span className="text-xs text-slate-400">
                      {r.obligatorio ? "Obligatorio" : "Opcional"}
                    </span>
                  </li>
                ))}
                {detalle.personal.length === 0 && (
                  <li className="text-slate-500">Sin requisitos personales.</li>
                )}
              </ul>
            </div>
            {detalle.emsipor.length > 0 && (
              <div>
                <h4 className="mb-2 font-semibold text-violet-800">
                  EMSIPOR ({detalle.emsipor.length})
                </h4>
                <ul className="space-y-1.5">
                  {detalle.emsipor.map((r) => (
                    <li
                      key={r.template_id}
                      className="flex items-center justify-between rounded-lg bg-violet-50 px-3 py-2"
                    >
                      <span>{r.titulo}</span>
                      <span className="text-xs text-violet-500">
                        {r.obligatorio ? "Obligatorio" : "Opcional"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setDetalle(null);
                router.push(`/personal?cargo_id=${detalle.cargo.id}`);
              }}
            >
              Ver personal de este cargo
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

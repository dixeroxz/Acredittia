"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import * as Api from "@/lib/cliente";
import type { Faena } from "@/lib/tipos";
import { Chip, Spinner, Vacio } from "@/components/ui";
import BotonExportar from "@/components/BotonExportar";
import { exportarCsv } from "@/lib/exportar";

type EstadoMandante = { clave: string; texto: string };

type FilaMandante = {
  key: string;
  mandante: string;
  grupo: string | null;
  color: string;
  faenas: Faena[];
  contratos: number;
  personalEquipos: number;
  docsOk: number;
  docsTotal: number;
  cumplimientoPct: number;
  estado: EstadoMandante;
};

const AVATAR_FALLBACK = [
  "#3D62F5", "#0E9384", "#8A63D2", "#C1663A", "#0891B2", "#B45309", "#7C3AED",
];

function colorAvatar(seed: string, preferred: string | null) {
  if (preferred) return preferred;
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h + seed.charCodeAt(i) * 17) % AVATAR_FALLBACK.length;
  return AVATAR_FALLBACK[h];
}

function estadoDe(contratos: number, pct: number): EstadoMandante {
  if (contratos === 0) return { clave: "baja", texto: "Sin contratos" };
  if (pct >= 70) return { clave: "ok", texto: "Al día" };
  if (pct >= 40) return { clave: "porvenc", texto: "Atención" };
  return { clave: "venc", texto: "Crítico" };
}

function agruparMandantes(faenas: Faena[]): FilaMandante[] {
  const map = new Map<string, FilaMandante>();

  for (const f of faenas) {
    const key = f.grupo?.trim() || f.mandante;
    let row = map.get(key);
    if (!row) {
      row = {
        key,
        mandante: f.mandante,
        grupo: f.grupo,
        color: colorAvatar(f.mandante, f.color),
        faenas: [],
        contratos: 0,
        personalEquipos: 0,
        docsOk: 0,
        docsTotal: 0,
        cumplimientoPct: 0,
        estado: { clave: "baja", texto: "Sin contratos" },
      };
      map.set(key, row);
    }
    row.faenas.push(f);
    row.contratos += f.stats.contratos;
    row.personalEquipos += f.stats.personal + f.stats.equipos;
    row.docsOk += f.stats.docs_ok;
    row.docsTotal += f.stats.docs_total;
    if (!row.color && f.color) row.color = f.color;
    // Preferir nombre de mandante más “largo” / canónico si varía
    if (f.mandante.length > row.mandante.length) row.mandante = f.mandante;
  }

  return Array.from(map.values())
    .map((r) => {
      const pct = r.docsTotal ? Math.round((r.docsOk / r.docsTotal) * 100) : 0;
      return {
        ...r,
        cumplimientoPct: pct,
        estado: estadoDe(r.contratos, pct),
      };
    })
    .sort((a, b) => a.mandante.localeCompare(b.mandante, "es"));
}

function barColor(pct: number) {
  if (pct >= 70) return "#10B981";
  if (pct >= 40) return "#F59E0B";
  return "#EF4444";
}

export default function MandantesPage() {
  const router = useRouter();
  const [faenas, setFaenas] = useState<Faena[] | null>(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [search, setSearch] = useState("");
  const [estado, setEstado] = useState("");
  const [menuId, setMenuId] = useState<string | null>(null);

  useEffect(() => {
    Api.paginarTodo<Faena>((p, ps) => Api.faenas.listar({ page: p, page_size: ps }))
      .then(setFaenas)
      .catch((e) => setError(Api.mensajeError(e)));
  }, []);

  useEffect(() => {
    const close = () => setMenuId(null);
    if (menuId) {
      window.addEventListener("click", close);
      return () => window.removeEventListener("click", close);
    }
  }, [menuId]);

  const filas = useMemo(() => (faenas ? agruparMandantes(faenas) : []), [faenas]);

  const filtradas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return filas.filter((m) => {
      if (estado && m.estado.texto !== estado) return false;
      if (!q) return true;
      const hay =
        m.mandante.toLowerCase().includes(q) ||
        (m.grupo ?? "").toLowerCase().includes(q) ||
        m.faenas.some((f) => f.nombre.toLowerCase().includes(q));
      return hay;
    });
  }, [filas, search, estado]);

  const kpis = useMemo(() => {
    let totFaenas = 0;
    let totContratos = 0;
    let docsOk = 0;
    let docsTot = 0;
    let personalEquipos = 0;
    for (const m of filas) {
      totFaenas += m.faenas.length;
      totContratos += m.contratos;
      docsOk += m.docsOk;
      docsTot += m.docsTotal;
      personalEquipos += m.personalEquipos;
    }
    return {
      mandantes: filas.length,
      faenas: totFaenas,
      contratos: totContratos,
      cumplimiento: docsTot ? Math.round((docsOk / docsTot) * 100) : 0,
      personalEquipos,
    };
  }, [filas]);

  if (!faenas) {
    return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;
  }

  const kpiCards = [
    {
      icono: "🏢",
      bg: "rgba(61,98,245,.12)",
      titulo: "Mandantes",
      valor: kpis.mandantes,
      sub: "empresas mandantes",
      subClass: "text-slate-500",
    },
    {
      icono: "🏔️",
      bg: "rgba(148,163,184,.15)",
      titulo: "Faenas asociadas",
      valor: kpis.faenas,
      sub: "en todos los mandantes",
      subClass: "text-slate-500",
    },
    {
      icono: "📋",
      bg: "rgba(61,98,245,.15)",
      titulo: "Contratos vigentes",
      valor: kpis.contratos,
      sub: "activos hoy",
      subClass: "text-slate-500",
    },
    {
      icono: "✅",
      bg: "rgba(16,185,129,.15)",
      titulo: "Cumplimiento promedio",
      valor: `${kpis.cumplimiento}%`,
      sub: `${kpis.personalEquipos} personas/equipos`,
      subClass: "text-emerald-500",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Mandantes</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Empresas mandantes y grupos mineros que administran las faenas donde operas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotonExportar
            onExport={async () => exportarCsv(
              "mandantes",
              ["Mandante", "Grupo", "Faenas", "Contratos", "Personal/Equipos", "Docs OK", "Docs total", "Cumplimiento %"],
              filtradas.map((m) => [
                m.mandante, m.grupo, m.faenas.length, m.contratos,
                m.personalEquipos, m.docsOk, m.docsTotal, m.cumplimientoPct,
              ]),
            )}
            onOk={setAviso}
            onError={setError}
          />
          <button type="button" className="btn-primary" onClick={() => router.push("/faenas")}>
            + Nueva faena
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
          placeholder="Buscar mandante o grupo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input max-w-[180px]"
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
        >
          <option value="">Estado: Todos</option>
          <option value="Al día">Al día</option>
          <option value="Atención">Atención</option>
          <option value="Crítico">Crítico</option>
          <option value="Sin contratos">Sin contratos</option>
        </select>
      </div>

      {filtradas.length === 0 ? (
        <Vacio mensaje="No hay mandantes con ese filtro." />
      ) : (
        <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,.04)]">
          <div className="overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Mandante</th>
                  <th>Faenas</th>
                  <th>Contratos</th>
                  <th>Personal + equipos</th>
                  <th>Cumplimiento</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtradas.map((m) => {
                  const primera = m.faenas[0];
                  return (
                    <tr key={m.key}>
                      <td>
                        <button
                          type="button"
                          className="flex items-center gap-3 text-left"
                          onClick={() => router.push("/faenas")}
                        >
                          <span
                            className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[10px] text-base font-bold text-white"
                            style={{
                              background: `linear-gradient(135deg, ${m.color}, #0F172A)`,
                            }}
                          >
                            {(m.mandante[0] || "?").toUpperCase()}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-slate-900">
                              {m.mandante}
                            </span>
                            <span className="block text-[0.72rem] text-slate-500">
                              {m.grupo ?? "—"}
                            </span>
                          </span>
                        </button>
                      </td>
                      <td>
                        <div className="flex max-w-[320px] flex-wrap gap-1.5">
                          {m.faenas.map((f) => (
                            <Link
                              key={f.id}
                              href="/faenas"
                              className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[0.72rem] font-semibold text-slate-700 transition hover:border-[#3D62F5]/40 hover:text-[#3D62F5]"
                              title={f.nombre}
                            >
                              {f.nombre}
                            </Link>
                          ))}
                        </div>
                      </td>
                      <td className="text-sm font-semibold text-[#0F172A]">{m.contratos}</td>
                      <td className="text-sm">{m.personalEquipos}</td>
                      <td>
                        <div className="flex min-w-[140px] items-center gap-2 text-sm">
                          <span className="font-semibold">
                            {m.docsOk}
                          </span>
                          <span className="text-slate-400">/ {m.docsTotal}</span>
                          <span className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                            <span
                              className="block h-full rounded-full"
                              style={{
                                width: `${m.cumplimientoPct}%`,
                                background: barColor(m.cumplimientoPct),
                              }}
                            />
                          </span>
                          <span className="text-[0.78rem] font-semibold text-slate-500">
                            {m.cumplimientoPct}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <Chip estado={m.estado.clave} texto={m.estado.texto} />
                      </td>
                      <td>
                        <div className="relative flex items-center gap-1">
                          <button
                            type="button"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                            title="Ver faenas"
                            onClick={() => router.push("/faenas")}
                          >
                            👁
                          </button>
                          <button
                            type="button"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                            title="Opciones"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuId(menuId === m.key ? null : m.key);
                            }}
                          >
                            ⋮
                          </button>
                          {menuId === m.key && (
                            <div
                              className="absolute right-0 top-8 z-20 min-w-[160px] rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                                onClick={() => {
                                  setMenuId(null);
                                  router.push("/faenas");
                                }}
                              >
                                Ver faenas
                              </button>
                              {primera && (
                                <button
                                  type="button"
                                  className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                                  onClick={() => {
                                    setMenuId(null);
                                    router.push(`/contratos?faena=${primera.id}`);
                                  }}
                                >
                                  Ver contratos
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
              Mostrando 1 a {filtradas.length} de {filtradas.length} mandantes
            </span>
            <span className="text-[#3D62F5]">10 por página</span>
          </div>
        </div>
      )}
    </div>
  );
}

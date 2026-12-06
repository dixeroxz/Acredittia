"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import * as Api from "@/lib/cliente";
import type { Ambito, Faena, PlantillaRequisito } from "@/lib/tipos";
import { Spinner, Vacio } from "@/components/ui";
import BotonExportar from "@/components/BotonExportar";
import { exportarCsv } from "@/lib/exportar";

type AmbitoMeta = {
  key: Ambito;
  cat: string;
  sub: string;
  color: string;
  tc: string;
  platDefault: string;
};

const AMBITOS: AmbitoMeta[] = [
  {
    key: "empresa",
    cat: "🏢 Empresa",
    sub: "Por contrato",
    color: "#dbeafe",
    tc: "#1e40af",
    platDefault: "SIGA",
  },
  {
    key: "personal",
    cat: "👤 Personal",
    sub: "Por trabajador",
    color: "#dcfce7",
    tc: "#166534",
    platDefault: "SIGA",
  },
  {
    key: "equipo",
    cat: "🚛 Equipo / Vehículo",
    sub: "Por unidad",
    color: "#fef3c7",
    tc: "#92400e",
    platDefault: "SIGA",
  },
  {
    key: "emsipor",
    cat: "🪪 EMSIPOR conductores",
    sub: "Licencia interna de mina",
    color: "#ede9fe",
    tc: "#5b21b6",
    platDefault: "EMSIPOR",
  },
];

function plantillaId(p: PlantillaRequisito) {
  return p.template_id ?? p.id ?? p.titulo;
}

export default function PlantillasPage() {
  const [plantillas, setPlantillas] = useState<PlantillaRequisito[] | null>(null);
  const [faenas, setFaenas] = useState<Faena[]>([]);
  const [faenaId, setFaenaId] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [tab, setTab] = useState<Ambito>("empresa");

  const cargar = useCallback(() => {
    Api.paginarTodo<PlantillaRequisito>((p, ps) =>
      Api.requisitos.plantillas({
        page: p,
        page_size: ps,
        faena_id: faenaId || undefined,
      }),
    )
      .then(setPlantillas)
      .catch((e) => setError(Api.mensajeError(e)));
  }, [faenaId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    Api.paginarTodo<Faena>((p, ps) => Api.faenas.listar({ page: p, page_size: ps }))
      .then((list) => {
        setFaenas(list);
        if (!faenaId && list.length === 1) setFaenaId(list[0].id);
      })
      .catch(() => {});
  }, [faenaId]);

  const faenaSel = faenas.find((f) => f.id === faenaId);
  const faenaLabel = faenaSel?.nombre ?? (faenas[0]?.nombre ?? "tus faenas");

  const porAmbito = useMemo(() => {
    const map: Record<Ambito, PlantillaRequisito[]> = {
      empresa: [],
      personal: [],
      equipo: [],
      emsipor: [],
    };
    (plantillas ?? []).forEach((p) => {
      if (map[p.ambito]) map[p.ambito].push(p);
    });
    return map;
  }, [plantillas]);

  const kpis = useMemo(() => {
    const items = plantillas ?? [];
    const ambitosActivos = AMBITOS.filter((a) => porAmbito[a.key].length > 0).length;
    const totDocs = items.length;
    const totObl = items.filter((p) => p.obligatorio).length;
    const totOpt = totDocs - totObl;
    const pctObl = totDocs ? Math.round((totObl / totDocs) * 100) : 0;
    return {
      plantillas: ambitosActivos || (items.length ? AMBITOS.length : 0),
      totDocs,
      totObl,
      totOpt,
      pctObl,
    };
  }, [plantillas, porAmbito]);

  if (!plantillas) {
    return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;
  }

  const kpiCards = [
    {
      icono: "📐",
      bg: "rgba(61,98,245,.12)",
      titulo: "Plantillas",
      valor: kpis.plantillas,
      sub: `activas — ${faenaLabel}`,
      subClass: "text-slate-500",
    },
    {
      icono: "📑",
      bg: "rgba(148,163,184,.15)",
      titulo: "Documentos totales",
      valor: kpis.totDocs,
      sub: `entre las ${kpis.plantillas || 4} plantillas`,
      subClass: "text-slate-500",
    },
    {
      icono: "❗",
      bg: "rgba(239,68,68,.15)",
      titulo: "Obligatorios",
      valor: kpis.totObl,
      sub: `${kpis.pctObl}% del total`,
      subClass: "text-red-500",
    },
    {
      icono: "🧩",
      bg: "rgba(148,163,184,.15)",
      titulo: "Opcionales",
      valor: kpis.totOpt,
      sub: `${100 - kpis.pctObl}% del total`,
      subClass: "text-slate-500",
    },
  ];

  const activo = AMBITOS.find((a) => a.key === tab)!;
  const lista = porAmbito[tab];
  const nObl = lista.filter((r) => r.obligatorio).length;
  const platChip =
    lista.find((r) => r.plataforma)?.plataforma ?? activo.platDefault;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Plantillas de requisitos
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Documentos exigidos por {faenaLabel} para empresa, personal, equipos y
            conductores (EMSIPOR).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BotonExportar
            onExport={async () => exportarCsv(
              "plantillas",
              ["Ámbito", "Título", "Obligatorio", "Plataforma"],
              plantillas.map((p) => [
                p.ambito, p.titulo, p.obligatorio ? "Sí" : "No", p.plataforma,
              ]),
            )}
            onOk={setAviso}
            onError={setError}
          />
          <button
            type="button"
            className="btn-primary"
            onClick={() =>
              window.alert(
                "Nueva plantilla — el catálogo maestro lo administra Acredittia desde Admin.",
              )
            }
          >
            + Nueva plantilla
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
      )}
      {aviso && (
        <p className="rounded-lg bg-sky-50 px-4 py-2 text-sm text-sky-800">ℹ️ {aviso}</p>
      )}

      <div className="flex flex-wrap gap-3">
        <select
          className="input max-w-[280px]"
          value={faenaId}
          onChange={(e) => setFaenaId(e.target.value)}
        >
          <option value="">Faena: Todas (estándar + propias)</option>
          {faenas.map((f) => (
            <option key={f.id} value={f.id}>
              {f.nombre} — {f.mandante}
            </option>
          ))}
        </select>
      </div>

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

      {/* Tabs por ámbito + lista (como el mock visual) */}
      <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {AMBITOS.map((a) => {
              const n = porAmbito[a.key].length;
              const on = tab === a.key;
              return (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => setTab(a.key)}
                  className={`rounded-lg px-3.5 py-2 text-[0.78rem] font-bold transition ${
                    on ? "" : "text-slate-500 hover:bg-slate-50"
                  }`}
                  style={
                    on
                      ? { background: a.color, color: a.tc }
                      : undefined
                  }
                >
                  {a.cat}
                  <span className="ml-1.5 font-semibold opacity-70">({n})</span>
                </button>
              );
            })}
            <span className="ml-1 rounded-lg bg-sky-50 px-2.5 py-1 text-[0.72rem] font-semibold text-sky-700">
              📡 Plataforma {platChip}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">
              {lista.length} documentos · {nObl} obligatorios
            </span>
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={() => window.alert("Editar plantilla — próximamente")}
            >
              ✎ Editar
            </button>
          </div>
        </div>

        <div className="px-4 py-1">
          <div className="mb-2 mt-3 flex items-center gap-2 px-1 text-[0.78rem] text-slate-500">
            <span
              className="rounded-lg px-3 py-1.5 text-[0.78rem] font-bold"
              style={{ background: activo.color, color: activo.tc }}
            >
              {activo.cat}
            </span>
            <span>{activo.sub}</span>
          </div>

          {lista.length === 0 ? (
            <div className="py-8">
              <Vacio mensaje="No hay documentos en esta plantilla para la faena seleccionada." />
            </div>
          ) : (
            <ul>
              {lista.map((r) => {
                const plat = r.plataforma || activo.platDefault;
                return (
                  <li
                    key={plantillaId(r)}
                    className="flex items-center justify-between gap-3 border-b border-slate-100 py-2.5 last:border-0"
                  >
                    <span className="min-w-0 text-[0.83rem] text-slate-800">
                      {r.titulo}
                      {r.codigo && (
                        <span className="ml-2 font-mono text-[0.68rem] text-slate-400">
                          {r.codigo}
                        </span>
                      )}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[0.62rem] font-semibold text-sky-700">
                        📡 {plat}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${
                          r.obligatorio
                            ? "bg-red-50 text-red-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {r.obligatorio ? "Obligatorio" : "Opcional"}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Resumen de las 4 plantillas */}
      <div className="grid gap-4 md:grid-cols-2">
        {AMBITOS.map((a) => {
          const reqs = porAmbito[a.key];
          const obl = reqs.filter((r) => r.obligatorio).length;
          return (
            <button
              key={a.key}
              type="button"
              onClick={() => setTab(a.key)}
              className={`rounded-[14px] border bg-white p-4 text-left shadow-[0_2px_8px_rgba(15,23,42,.04)] transition hover:border-[#3D62F5]/40 ${
                tab === a.key ? "border-[#3D62F5]" : "border-slate-200"
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span
                  className="rounded-lg px-3 py-1.5 text-[0.78rem] font-bold"
                  style={{ background: a.color, color: a.tc }}
                >
                  {a.cat}
                </span>
                <span className="text-xs text-slate-500">
                  {reqs.length} docs · {obl} obl.
                </span>
              </div>
              <p className="text-xs text-slate-500">{a.sub}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

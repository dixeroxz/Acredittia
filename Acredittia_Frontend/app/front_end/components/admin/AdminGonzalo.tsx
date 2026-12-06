"use client";

import { useMemo, useState } from "react";
import { AUDITORIA_SEED, BUSQUEDA_SEED, SAAS_SEED, SALUD_SEED } from "@/lib/front-only";

type Tab = "busqueda" | "saas" | "salud" | "auditoria";

export default function AdminGonzalo() {
  const [tab, setTab] = useState<Tab>("saas");
  const [q, setQ] = useState("");
  const [soloSensible, setSoloSensible] = useState(false);

  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return BUSQUEDA_SEED;
    return BUSQUEDA_SEED.filter((h) => `${h.tipo} ${h.nombre} ${h.extra}`.toLowerCase().includes(t));
  }, [q]);

  const logs = soloSensible ? AUDITORIA_SEED.filter((a) => a.sensible) : AUDITORIA_SEED;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-[1.1rem] font-semibold text-slate-800">Operación de la plataforma</h2>
        <p className="text-sm text-slate-500">Búsqueda global, métricas SaaS, salud de clientes y auditoría.</p>
      </div>
      <div className="flex flex-wrap gap-1 rounded-[10px] bg-slate-100 p-0.5">
        {([
          ["saas", "Métricas SaaS"],
          ["busqueda", "Buscador global"],
          ["salud", "Salud de clientes"],
          ["auditoria", "Auditoría"],
        ] as const).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${tab === id ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "saas" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <Kpi label="Empresas activas" valor={String(SAAS_SEED.empresasActivas)} />
            <Kpi label="Usuarios activos" valor={String(SAAS_SEED.usuariosActivos)} />
            <Kpi label="Sesiones del mes" valor={String(SAAS_SEED.sesionesMes)} />
            <Kpi label="Minutos de uso (prom.)" valor={String(SAAS_SEED.minutosPromedio)} />
            <Kpi label="Documentos procesados" valor={String(SAAS_SEED.docsProcesados)} />
            <Kpi label="Clientes con baja actividad" valor={String(SAAS_SEED.bajaActividad)} />
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <table className="tabla">
              <thead><tr><th>Mes</th><th>Empresas</th><th>Usuarios</th><th>Documentos</th></tr></thead>
              <tbody>
                {SAAS_SEED.evolucion.map((m) => (
                  <tr key={m.mes}>
                    <td className="font-semibold">{m.mes}</td>
                    <td>{m.empresas}</td>
                    <td>{m.usuarios}</td>
                    <td>{m.docs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "busqueda" && (
        <div className="space-y-3">
          <input className="input w-full" placeholder="Buscar empresa, contrato, trabajador o usuario…"
            value={q} onChange={(e) => setQ(e.target.value)} />
          <p className="text-xs text-slate-400">El resultado respeta el aislamiento: un admin no ve documentos sensibles en el listado.</p>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <table className="tabla">
              <thead><tr><th>Tipo</th><th>Nombre</th><th>Detalle</th></tr></thead>
              <tbody>
                {hits.map((h) => (
                  <tr key={h.nombre}>
                    <td><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">{h.tipo}</span></td>
                    <td className="font-semibold text-slate-800">{h.nombre}</td>
                    <td className="text-sm text-slate-500">{h.extra}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "salud" && (
        <div className="space-y-2">
          {SALUD_SEED.map((s) => (
            <article key={s.empresa} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <div className="font-semibold text-slate-800">{s.empresa}</div>
                <div className="text-sm text-slate-500">{s.motivo}</div>
                <div className="mt-1 text-xs text-slate-400">{s.contratos} contratos · {s.vencidos} vencidos</div>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                s.nivel === "critica" ? "bg-rose-50 text-rose-700"
                  : s.nivel === "alta" ? "bg-amber-50 text-amber-800"
                  : "bg-sky-50 text-sky-800"
              }`}>{s.nivel}</span>
            </article>
          ))}
        </div>
      )}

      {tab === "auditoria" && (
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={soloSensible} onChange={(e) => setSoloSensible(e.target.checked)} />
            Solo accesos a información sensible
          </label>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="tabla">
              <thead><tr><th>Cuándo</th><th>Quién</th><th>Acción</th><th>Detalle</th><th></th></tr></thead>
              <tbody>
                {logs.map((a) => (
                  <tr key={a.id}>
                    <td className="whitespace-nowrap text-xs text-slate-500">{a.cuando}</td>
                    <td className="text-sm">{a.quien}</td>
                    <td className="font-semibold text-slate-800">{a.accion}</td>
                    <td className="text-sm text-slate-600">{a.detalle}</td>
                    <td>{a.sensible && <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">sensible</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

function Kpi({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="text-[0.7rem] font-bold uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-0.5 text-lg font-bold text-slate-800">{valor}</div>
    </div>
  );
}

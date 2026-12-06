"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import * as Api from "@/lib/cliente";
import type {
  AcreditacionesEstado,
  ActividadFila,
  Alerta,
  CumplimientoContrato,
  DocumentoFila,
  Kpis,
  ProximoVencimiento,
  Tendencia,
} from "@/lib/tipos";
import { Chip, Spinner } from "@/components/ui";
import ContratoVistasHover from "@/components/ContratoVistasHover";
import { hrefContratoVista } from "@/lib/contrato-vistas";

function colorPct(pct: number) {
  if (pct >= 70) return "#10B981";
  if (pct >= 40) return "#F59E0B";
  return "#EF4444";
}

function chipEstadoContrato(estado: string) {
  if (estado === "vigente") return { estado: "ok" as const, texto: "Activo" };
  if (estado === "en_evaluacion") return { estado: "porvenc" as const, texto: "En evaluación" };
  return { estado: "venc" as const, texto: "Terminado" };
}

function hrefPendiente(d: DocumentoFila) {
  if (d.dueno?.tipo === "trabajador") return `/personal/${d.dueno.id}`;
  if (d.dueno?.tipo === "equipo") return `/equipos/${d.dueno.id}`;
  if (d.dueno?.tipo === "contrato") return hrefContratoVista(d.dueno.id);
  if (d.contrato_id) return hrefContratoVista(d.contrato_id);
  return "/alertas";
}

function haceCuanto(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const min = Math.floor(ms / 60000);
  if (min < 1) return "Ahora";
  if (min < 60) return `hace ${min} m`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  if (d === 1) return "Ayer";
  if (d < 7) return `hace ${d} d`;
  return new Date(iso).toLocaleDateString("es-CL", { day: "2-digit", month: "short" });
}

function iconoActividad(tipo: string) {
  if (tipo.includes("acred") || tipo.includes("ok")) return "✅";
  if (tipo.includes("venc") || tipo.includes("alerta")) return "⚠️";
  if (tipo.includes("doc") || tipo.includes("upload")) return "📄";
  return "📋";
}

function DonutKpi({ pct }: { pct: number }) {
  const r = 22;
  const c = 26;
  const circ = 2 * Math.PI * r;
  const dash = Math.min(pct / 100, 1) * circ;
  const color = colorPct(pct);
  return (
    <div className="relative grid h-[52px] w-[52px] shrink-0 place-items-center">
      <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden>
        <circle cx={c} cy={c} r={r} fill="none" stroke="rgba(15,23,42,.08)" strokeWidth="5" />
        <circle
          cx={c}
          cy={c}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${c} ${c})`}
        />
      </svg>
      <span className="absolute text-[0.72rem] font-bold" style={{ color }}>
        {pct}%
      </span>
    </div>
  );
}

function DonutEstados({
  acreditados,
  pendientes,
  vencidos,
  total,
}: AcreditacionesEstado) {
  const tot = total || 1;
  const r = 52;
  const C = 2 * Math.PI * r;
  const segs: [string, number][] = [
    ["#3f8f5b", acreditados],
    ["#d68a2e", pendientes],
    ["#c0392b", vencidos],
  ];
  let off = 0;
  return (
    <div className="relative h-[140px] w-[140px] shrink-0">
      <svg width="140" height="140" viewBox="0 0 170 170" aria-hidden>
        <circle cx="85" cy="85" r={r} fill="none" stroke="#eee5da" strokeWidth="18" />
        {segs.map(([col, v]) => {
          const len = (v / tot) * C;
          const el = (
            <circle
              key={col}
              cx="85"
              cy="85"
              r={r}
              fill="none"
              stroke={col}
              strokeWidth="18"
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={-off}
              transform="rotate(-90 85 85)"
            />
          );
          off += len;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-tight">
        <div>
          <div className="text-xl font-extrabold text-slate-900">{total}</div>
          <div className="text-[0.7rem] text-slate-500">Total</div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  icono,
  titulo,
  valor,
  sub,
  subOk,
  donut,
}: {
  icono?: string;
  titulo: string;
  valor: ReactNode;
  sub?: string;
  subOk?: boolean;
  donut?: number;
}) {
  return (
    <div className="flex items-center gap-3.5 rounded-[14px] border border-slate-200 bg-white p-[18px] shadow-[0_2px_8px_rgba(15,23,42,.04)]">
      {donut !== undefined ? (
        <DonutKpi pct={donut} />
      ) : (
        <div className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-xl bg-[rgba(61,98,245,.12)] text-[1.3rem]">
          {icono}
        </div>
      )}
      <div className="min-w-0">
        <div className="mb-0.5 text-xs text-slate-500">{titulo}</div>
        <div className="text-[1.7rem] font-bold leading-none text-slate-900">{valor}</div>
        {sub && (
          <div className={`mt-1 text-[0.7rem] ${subOk ? "text-emerald-500" : "text-slate-500"}`}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

function Panel({
  titulo,
  sub,
  accion,
  children,
  className = "",
  bodyClass = "",
}: {
  titulo: string;
  sub?: string;
  accion?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClass?: string;
}) {
  return (
    <section
      className={`overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,.04)] ${className}`}
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900">{titulo}</h3>
          {sub && <p className="mt-0.5 text-[0.78rem] text-slate-500">{sub}</p>}
        </div>
        {accion}
      </div>
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

export default function Dashboard() {
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [cumpl, setCumpl] = useState<CumplimientoContrato[]>([]);
  const [acred, setAcred] = useState<AcreditacionesEstado | null>(null);
  const [feed, setFeed] = useState<ActividadFila[]>([]);
  const [venc, setVenc] = useState<ProximoVencimiento[]>([]);
  const [tend, setTend] = useState<Tendencia | null>(null);
  const [pendientes, setPendientes] = useState<DocumentoFila[]>([]);
  const [pendTotal, setPendTotal] = useState(0);
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [alertasTotal, setAlertasTotal] = useState(0);

  useEffect(() => {
    Api.dashboard.kpis().then(setKpis).catch(() => {});
    Api.lista(Api.dashboard.cumplimientoContratos({ page_size: 100 }))
      .then(setCumpl)
      .catch(() => {});
    Api.dashboard.acreditacionesEstado().then(setAcred).catch(() => {});
    Api.lista(Api.dashboard.actividad({ page_size: 8 })).then(setFeed).catch(() => {});
    Api.lista(Api.dashboard.proximosVencimientos({ page_size: 10 }))
      .then(setVenc)
      .catch(() => {});
    Api.dashboard.tendencia({ periodo: "mes" }).then(setTend).catch(() => {});

    Api.documentos
      .listar({ estado_calc: "falta", obligatorio: true, page_size: 5 })
      .then((p) => {
        setPendientes(Api.items(p));
        setPendTotal(p.total);
      })
      .catch(() => {});

    Api.alertas
      .listar({ solo_activas: true, page_size: 5 })
      .then((p) => {
        setAlertas(Api.items(p));
        setAlertasTotal(p.total);
      })
      .catch(() => {});
  }, []);

  if (!kpis) return <Spinner />;

  const delta = tend?.delta_pct;
  const subCumpl =
    delta === undefined
      ? tend?.nota ?? "Sin histórico comparable"
      : `${delta >= 0 ? "+" : ""}${delta}% vs. mes anterior`;

  return (
    <div className="space-y-5">
      {/* 5 KPIs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          icono="📋"
          titulo="Contratos activos"
          valor={kpis.contratos_activos}
          sub={`de ${kpis.contratos_activos} contratos totales`}
        />
        <KpiCard
          icono="🏔️"
          titulo="Faenas activas"
          valor={kpis.faenas_activas}
          sub={`de ${kpis.faenas_activas} faenas totales`}
        />
        <KpiCard
          icono="👥"
          titulo="Personal acreditado"
          valor={kpis.personal.acreditados}
          sub={`de ${kpis.personal.total} trabajadores`}
          subOk
        />
        <KpiCard
          icono="🚛"
          titulo="Equipos acreditados"
          valor={kpis.equipos.acreditados}
          sub={`de ${kpis.equipos.total} equipos`}
          subOk
        />
        <KpiCard
          titulo="Cumplimiento general"
          valor={`${kpis.cumplimiento_general_pct}%`}
          sub={subCumpl}
          subOk={delta === undefined ? undefined : delta >= 0}
          donut={kpis.cumplimiento_general_pct}
        />
      </div>

      {/* Banner Vigía */}
      <div className="mb-1 flex items-center gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5">
        <span className="text-lg" aria-hidden>
          🛡️
        </span>
        <p className="text-[0.8rem] text-emerald-800">
          <b>Vigía IA activo</b> — cada documento que se sube en cualquier contrato se revisa al
          instante, sin cola de validación manual.
        </p>
      </div>

      {/* Acciones pendientes */}
      <Panel
        titulo="Acciones pendientes"
        sub="Documentos que faltan por cargar — resuélvelos desde aquí."
        accion={
          <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
            {pendTotal} pendiente{pendTotal !== 1 ? "s" : ""}
          </span>
        }
        bodyClass="divide-y divide-slate-100"
      >
        {pendientes.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">
            ✅ No hay documentos pendientes por cargar
          </p>
        ) : (
          pendientes.map((d) => (
            <div key={d.id} className="flex items-center gap-3 px-5 py-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-red-50 text-sm">
                📄
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-slate-900">
                  {d.dueno?.nombre ?? d.titulo}
                </div>
                <div className="truncate text-[0.76rem] text-slate-500">
                  {d.dueno ? `${d.titulo} · ` : ""}
                  sin cargar
                  {d.obligatorio ? " · obligatorio" : ""}
                </div>
              </div>
              <Link
                href={hrefPendiente(d)}
                className="shrink-0 rounded-lg border border-slate-300 px-3.5 py-1.5 text-[0.74rem] font-semibold text-slate-700 transition hover:border-[#3D62F5] hover:text-[#3D62F5]"
              >
                Subsanar
              </Link>
            </div>
          ))
        )}
        {pendTotal > 5 && (
          <div className="px-5 py-3 text-center">
            <Link href="/alertas" className="text-sm font-semibold text-[#3D62F5] hover:underline">
              Ver los {pendTotal} pendientes →
            </Link>
          </div>
        )}
      </Panel>

      {/* Cumplimiento + Alertas */}
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Panel
          titulo="Cumplimiento por contrato"
          accion={
            <Link href="/contratos" className="text-sm font-semibold text-[#3D62F5] hover:underline">
              Ver todos los contratos →
            </Link>
          }
          bodyClass="overflow-x-auto"
        >
          <table className="tabla">
            <thead>
              <tr>
                <th>Contrato / Faena</th>
                <th>Estado</th>
                <th>Cumplimiento</th>
                <th>Personal</th>
                <th>Equipos</th>
                <th>Alertas</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {cumpl.map((c) => {
                const bar = colorPct(c.cumplimiento_pct);
                const chip = chipEstadoContrato(c.estado);
                return (
                  <tr key={c.id}>
                    <td className="relative overflow-visible">
                      <ContratoVistasHover contratoId={c.id} nombre={c.nombre}>
                        <Link
                          className="font-semibold text-slate-900 hover:text-[#3D62F5]"
                          href={hrefContratoVista(c.id)}
                        >
                          {c.nombre}
                        </Link>
                      </ContratoVistasHover>
                      <div className="text-[0.72rem] text-slate-500">{c.faena}</div>
                    </td>
                    <td>
                      <Chip estado={chip.estado} texto={chip.texto} />
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <div className="inline-block h-1.5 w-[100px] overflow-hidden rounded-full bg-slate-200 align-middle">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${c.cumplimiento_pct}%`, background: bar }}
                          />
                        </div>
                        <span className="text-[0.78rem] font-semibold" style={{ color: bar }}>
                          {c.cumplimiento_pct}%
                        </span>
                      </div>
                    </td>
                    <td className="text-[0.8rem]">
                      {c.personal.acreditados} / {c.personal.total}
                    </td>
                    <td className="text-[0.8rem]">
                      {c.equipos.acreditados} / {c.equipos.total}
                    </td>
                    <td>
                      {c.alertas_activas > 0 ? (
                        <Chip estado="porvenc" texto={String(c.alertas_activas)} />
                      ) : (
                        <span className="text-slate-400">0</span>
                      )}
                    </td>
                    <td>
                      <Link
                        href={hrefContratoVista(c.id)}
                        title="Ver"
                        className="text-base text-slate-400 hover:text-[#3D62F5]"
                      >
                        👁
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {cumpl.length === 0 && (
            <p className="p-5 text-sm text-slate-500">
              Aún no tienes contratos.{" "}
              <Link href="/contratos" className="text-[#3D62F5] underline">
                Crea el primero
              </Link>
              .
            </p>
          )}
        </Panel>

        <Panel
          titulo="Alertas importantes"
          accion={
            <Link href="/alertas" className="text-sm font-semibold text-[#3D62F5] hover:underline">
              Ver todas ({alertasTotal}) →
            </Link>
          }
          bodyClass="px-4"
        >
          {alertas.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">✅ Sin alertas activas</p>
          ) : (
            alertas.map((a) => {
              const critica = a.severidad === "critica" || a.severidad === "alta";
              return (
                <Link
                  key={a.id}
                  href="/alertas"
                  className="flex gap-3 border-b border-slate-100 py-3 last:border-0 hover:bg-slate-50/80"
                >
                  <div
                    className={`grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[9px] text-base ${
                      critica ? "bg-[#fbe3e0] text-[#c0392b]" : "bg-[#fbeed2] text-[#b07d28]"
                    }`}
                  >
                    {critica ? "⚠️" : "⏰"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="block truncate text-[0.9rem] font-semibold text-slate-900">
                      {a.titulo}
                    </div>
                    <div className="truncate text-[0.8rem] text-slate-500">
                      {a.descripcion || a.plataforma || "Requiere atención"}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 self-center text-xs font-semibold ${
                      critica ? "text-red-500" : "text-amber-500"
                    }`}
                  >
                    Revisar
                  </span>
                </Link>
              );
            })
          )}
        </Panel>
      </div>

      {/* Bottom 3 */}
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-[14px] border border-slate-200 bg-white p-[18px] shadow-[0_2px_8px_rgba(15,23,42,.04)]">
          <h3 className="mb-3.5 text-[0.95rem] font-bold text-slate-900">
            Acreditaciones por estado
          </h3>
          {acred ? (
            <div className="flex flex-wrap items-center gap-4">
              <DonutEstados {...acred} />
              <div className="min-w-0 flex-1 space-y-1">
                {(
                  [
                    ["Acreditado", acred.acreditados, "#3f8f5b"],
                    ["Pendiente", acred.pendientes, "#d68a2e"],
                    ["Vencido", acred.vencidos, "#c0392b"],
                  ] as const
                ).map(([label, n, col]) => {
                  const pct = acred.total ? Math.round((n / acred.total) * 100) : 0;
                  return (
                    <div
                      key={label}
                      className="flex items-center justify-between py-1 text-[0.8rem]"
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className="inline-block h-2 w-2 rounded-full"
                          style={{ background: col }}
                        />
                        {label}
                      </span>
                      <span className="font-bold">
                        {n}{" "}
                        <span className="font-normal text-slate-400">{pct}%</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400">Sin datos</p>
          )}
        </section>

        <section className="rounded-[14px] border border-slate-200 bg-white p-[18px] shadow-[0_2px_8px_rgba(15,23,42,.04)]">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="text-[0.95rem] font-bold text-slate-900">Actividad reciente</h3>
            <Link href="/alertas" className="text-[0.78rem] font-semibold text-[#3D62F5] hover:underline">
              Ver toda →
            </Link>
          </div>
          {feed.length === 0 ? (
            <p className="py-6 text-sm text-slate-400">Sin actividad reciente.</p>
          ) : (
            feed.slice(0, 5).map((a) => (
              <div
                key={a.id}
                className="flex gap-2.5 border-b border-slate-100 py-2.5 last:border-0"
              >
                <div className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-lg bg-slate-100 text-sm">
                  {iconoActividad(a.tipo)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[0.82rem] font-semibold text-slate-900">
                    {a.descripcion}
                  </div>
                  <div className="truncate text-[0.72rem] text-slate-500">
                    {a.usuario?.nombre || a.modulo}
                  </div>
                </div>
                <div className="shrink-0 whitespace-nowrap text-[0.7rem] text-slate-400">
                  {haceCuanto(a.created_at)}
                </div>
              </div>
            ))
          )}
        </section>

        <section className="rounded-[14px] border border-slate-200 bg-white p-[18px] shadow-[0_2px_8px_rgba(15,23,42,.04)]">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="text-[0.95rem] font-bold text-slate-900">Próximos vencimientos</h3>
            <Link href="/calendario" className="text-[0.78rem] font-semibold text-[#3D62F5] hover:underline">
              Ver calendario →
            </Link>
          </div>
          {venc.length === 0 ? (
            <p className="py-6 text-sm text-slate-400">Sin vencimientos próximos</p>
          ) : (
            venc.slice(0, 4).map((v) => {
              const d = new Date(v.vence);
              const day = d.toLocaleDateString("es-CL", { day: "2-digit" });
              const mon = d
                .toLocaleDateString("es-CL", { month: "short" })
                .toUpperCase()
                .replace(".", "");
              const vencido = v.estado_calc === "venc" || v.dias < 0;
              return (
                <div
                  key={v.documento_id}
                  className="flex items-center gap-3 border-b border-slate-100 py-2.5 last:border-0"
                >
                  <div className="w-11 shrink-0 text-center">
                    <div className="text-[1.1rem] font-extrabold text-[#3D62F5]">{day}</div>
                    <div className="text-[0.62rem] text-slate-500">{mon}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[0.82rem] font-semibold text-slate-900">
                      {v.titulo}
                    </div>
                    <div className="truncate text-[0.72rem] text-slate-500">
                      {v.sujeto || "Documento"}
                    </div>
                  </div>
                  <Chip
                    estado={vencido ? "venc" : "porvenc"}
                    texto={vencido ? "Vencido" : `Vence en ${v.dias}d`}
                  />
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}

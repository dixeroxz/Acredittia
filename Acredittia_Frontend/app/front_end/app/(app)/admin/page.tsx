"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import * as Api from "@/lib/cliente";
import type { AdminStats, Empresa } from "@/lib/tipos";
import { Spinner } from "@/components/ui";
import { HeaderUserChrome } from "@/components/AppHeader";
import AdminGonzalo from "@/components/admin/AdminGonzalo";

export default function AdminPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<Empresa[] | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const cargar = useCallback(() => {
    Api.paginarTodo<Empresa>((p, ps) => Api.admin.empresas({ page: p, page_size: ps }))
      .then(setCompanies)
      .catch((e) => setError(Api.mensajeError(e)));
    Api.admin.stats().then(setStats).catch((e) => setError(Api.mensajeError(e)));
  }, []);

  useEffect(() => {
    if (Api.currentUser()?.role !== "admin") {
      router.replace("/dashboard");
      return;
    }
    sessionStorage.clear();
    cargar();
  }, [cargar, router]);

  const conAviso = async (accion: () => Promise<string>) => {
    setError("");
    setAviso("");
    try {
      setAviso(await accion());
      cargar();
    } catch (e) {
      setError(Api.mensajeError(e));
    }
  };

  const aprobar = (c: Empresa) =>
    conAviso(async () => {
      await Api.admin.aprobar(c.id);
      return `${c.nombre} aprobada.`;
    });

  const rechazar = (c: Empresa) => {
    const reason = prompt("Motivo del rechazo:");
    if (!reason) return;
    conAviso(async () => {
      await Api.admin.rechazar(c.id, reason);
      return `${c.nombre} rechazada.`;
    });
  };

  const resetDemo = (c: Empresa, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`¿Reiniciar los datos de demo de "${c.nombre}"? Es irreversible.`)) return;
    conAviso(async () => {
      const r = await Api.admin.resetDemo(c.id);
      return r.nota;
    });
  };

  const impersonar = (c: Empresa) => {
    if (c.status !== "approved") return;
    sessionStorage.setItem("impersonar", c.id);
    sessionStorage.setItem("impersonar_nombre", c.nombre);
    router.push("/dashboard");
  };

  if (!companies || !stats) {
    return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;
  }

  const pendientes = companies.filter((c) => c.status === "pending");
  const activas = companies.filter((c) => c.status === "approved");
  const otras = companies.filter((c) => c.status !== "pending" && c.status !== "approved");

  return (
    <div className="-mx-4 -mt-4 min-h-[calc(100vh-0px)] bg-[#F8FAFC] md:-mx-8 md:-mt-6">
      {/* Hero — mockup index.html .admin-header (chrome incluido) */}
      <header className="border-b border-[#1E3A5F] bg-gradient-to-br from-[#080E1C] to-[#0F172A] px-4 py-7 pl-16 md:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[rgba(61,98,245,0.3)] bg-[rgba(61,98,245,0.15)] px-3 py-1 text-[0.75rem] font-bold tracking-wider text-[#3D62F5]">
              🛡️ ADMIN · ACREDITTIA
            </div>
            <h1 className="text-[1.6rem] font-extrabold tracking-tight text-white">
              Panel Admin
            </h1>
            <p className="mt-1 text-[0.9rem] text-slate-400">
              Vista global de empresas y acreditaciones en ACREDITTIA.
            </p>
          </div>
          <HeaderUserChrome tone="dark" />
        </div>
      </header>

      <div className="space-y-7 px-6 py-7 md:px-8">
        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-950/40 px-4 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
        {aviso && (
          <p className="rounded-xl border border-sky-500/30 bg-sky-950/30 px-4 py-2 text-sm text-sky-200">
            ℹ️ {aviso}
          </p>
        )}

        {/* KPIs — .admin-stats / .astat */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard valor={stats.aprobadas} etiqueta="Empresas activas" />
          <StatCard
            valor={stats.pendientes}
            etiqueta="Solicitudes pendientes"
            highlight={stats.pendientes > 0}
          />
          <StatCard
            valor={stats.sujetos_total}
            etiqueta="Trabajadores en plataforma"
            sub={`${stats.personal.total} personas · ${stats.equipos.total} equipos`}
          />
          <StatCard
            valor={`${stats.faenas_activas}`}
            etiqueta="Faenas integradas"
            sub={`${stats.faenas_activas}/${stats.faenas_total} activas`}
          />
        </div>

        {/* Pendientes */}
        {pendientes.length > 0 && (
          <section className="rounded-xl border border-amber-500 bg-[#1a2a1a] p-5">
            <h2 className="mb-4 flex flex-wrap items-center gap-2 text-base font-semibold text-amber-400">
              ⏳ Solicitudes pendientes de aprobación
              <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[0.78rem] font-bold text-black">
                {pendientes.length}
              </span>
            </h2>
            <div className="space-y-2.5">
              {pendientes.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center gap-3.5 rounded-[10px] border border-[#1E3A5F] bg-[#0F1E2F] px-4 py-3.5"
                >
                  <div className="min-w-0 flex-1 sm:min-w-[180px]">
                    <div className="text-[0.92rem] font-semibold text-slate-100">{c.nombre}</div>
                    <div className="mt-0.5 text-[0.78rem] text-slate-500">
                      {c.rut || "Sin RUT"} · {c.email}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => aprobar(c)}
                      className="rounded-lg bg-green-600 px-4 py-1.5 text-[0.82rem] font-semibold text-white transition hover:bg-green-500"
                    >
                      ✓ Aprobar
                    </button>
                    <button
                      type="button"
                      onClick={() => rechazar(c)}
                      className="rounded-lg border border-red-500 bg-transparent px-3.5 py-1.5 text-[0.82rem] font-semibold text-red-500 transition hover:bg-red-500/10"
                    >
                      ✕ Rechazar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Empresas activas — .company-grid */}
        <section>
          <h2 className="mb-4 text-[1.1rem] font-semibold text-slate-800">Empresas activas</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {activas.map((c) => (
              <CompanyCard
                key={c.id}
                empresa={c}
                onOpen={() => impersonar(c)}
                onResetDemo={(e) => resetDemo(c, e)}
              />
            ))}
            {otras.map((c) => (
              <CompanyCard key={c.id} empresa={c} />
            ))}
            <div className="flex min-h-[160px] flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[#1E3A5F] bg-[#0F172A] p-5 text-center">
              <div className="text-3xl text-[#6B8FFF]">➕</div>
              <p className="text-[0.9rem] leading-snug text-slate-500">
                Nuevas empresas pueden
                <br />
                registrarse desde el landing
              </p>
            </div>
          </div>
        </section>

        {/* Resumen extra (datos que ya teníamos) */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MiniStat label="Contratos totales" value={stats.contratos_total} />
          <MiniStat label="Cumplimiento promedio" value={`${stats.cumplimiento_promedio}%`} />
          <MiniStat label="Cumplimiento global" value={`${stats.cumplimiento_global_pct}%`} />
          <MiniStat label="Rechazadas" value={stats.rechazadas} />
          <MiniStat
            label="Documentos al día"
            value={`${stats.documentos_ok}/${stats.documentos_total}`}
          />
          <MiniStat
            label="Personal acreditado"
            value={`${stats.personal.acreditados}/${stats.personal.total}`}
          />
          <MiniStat
            label="Equipos acreditados"
            value={`${stats.equipos.acreditados}/${stats.equipos.total}`}
          />
          <MiniStat label="Plantillas activas" value={stats.plantillas_activas} />
        </div>

        <AdminGonzalo />
      </div>
    </div>
  );
}

function StatCard({
  valor,
  etiqueta,
  sub,
  highlight,
}: {
  valor: ReactNode;
  etiqueta: string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-[14px] border border-[#1E3A5F] bg-[#0F172A] p-5">
      <span
        className={`block text-[2rem] font-black leading-none ${
          highlight ? "text-amber-400" : "text-[#3D62F5]"
        }`}
      >
        {valor}
      </span>
      <span className="mt-1 block text-[0.82rem] text-slate-500">{etiqueta}</span>
      {sub && <span className="mt-0.5 block text-[0.7rem] text-slate-600">{sub}</span>}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="text-[0.7rem] font-bold uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-0.5 text-lg font-bold text-slate-800">{value}</div>
    </div>
  );
}

function CompanyCard({
  empresa: c,
  onOpen,
  onResetDemo,
}: {
  empresa: Empresa;
  onOpen?: () => void;
  onResetDemo?: (e: React.MouseEvent) => void;
}) {
  const clickable = c.status === "approved" && !!onOpen;
  const statusLabel =
    c.status === "approved" ? "Activa" : c.status === "rejected" ? "Rechazada" : c.status;
  const statusClass =
    c.status === "approved"
      ? "bg-emerald-500/15 text-emerald-400"
      : c.status === "rejected"
        ? "bg-red-500/15 text-red-400"
        : "bg-slate-500/15 text-slate-400";

  return (
    <div
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (clickable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onOpen?.();
        }
      }}
      className={`rounded-2xl border border-[#1E3A5F] bg-[#0F172A] p-[22px] transition ${
        clickable
          ? "cursor-pointer hover:border-[#3D62F5] hover:shadow-[0_8px_24px_rgba(61,98,245,0.15)]"
          : ""
      }`}
    >
      <div className="mb-3.5 flex items-center gap-3.5">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[13px] bg-gradient-to-br from-[#3D62F5] to-[#6B8FFF] text-[1.3rem] text-white">
          🏢
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[1.05rem] font-semibold text-slate-100">
            {c.nombre}
            {c.es_demo && (
              <span className="ml-2 rounded bg-indigo-500/20 px-1.5 py-0.5 text-[0.65rem] font-bold text-indigo-300">
                demo
              </span>
            )}
          </h3>
          <div className="truncate text-[0.82rem] text-slate-500">
            {c.rut || "Sin RUT"} · {c.email}
          </div>
        </div>
        <span className={`shrink-0 rounded-xl px-2.5 py-0.5 text-[0.72rem] font-bold ${statusClass}`}>
          {statusLabel}
        </span>
      </div>

      <div className="mb-2.5 flex flex-wrap gap-4 text-[0.82rem] text-slate-500">
        <span>📁 {c.contratos} contratos</span>
        <span>
          📄 {c.docs_total > 0 ? `${c.docs_ok}/${c.docs_total} docs` : "sin docs"}
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-md bg-slate-800">
        <div
          className="h-full rounded-md bg-gradient-to-r from-[#3D62F5] to-[#6B8FFF]"
          style={{ width: `${Math.min(100, Math.max(0, c.cumplimiento_pct))}%` }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-[0.78rem] text-slate-500">
        <span>Cumplimiento</span>
        <span className="font-bold text-[#3D62F5]">
          {c.docs_total > 0 ? `${c.cumplimiento_pct}%` : "—"}
        </span>
      </div>

      {clickable && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#1E3A5F] pt-3">
          <span className="text-[0.78rem] font-semibold text-[#6B8FFF]">Ver como empresa →</span>
          {c.es_demo && onResetDemo && (
            <button
              type="button"
              onClick={onResetDemo}
              className="ml-auto text-[0.72rem] text-slate-500 underline hover:text-slate-300"
            >
              Reiniciar demo
            </button>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import type { Ejemplo } from "@/lib/tipos";

/** Visor de documento modelo: el PDF (o la ficha) a la izquierda y la guía a la derecha. */
export function VisorEjemplo({ ejemplo, onCerrar }: { ejemplo: Ejemplo | null; onCerrar: () => void }) {
  if (!ejemplo) return null;
  const notas = (ejemplo.notas ?? []).map((n) => n.replace(/^✓\s*/, ""));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-6" onClick={onCerrar}>
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50">📄</div>
            <div className="min-w-0">
              <div className="truncate font-bold text-slate-800">Ejemplo: {ejemplo.nombre}</div>
              <div className="truncate text-xs text-slate-500">
                Documento modelo{ejemplo.referencia ? ` · ${ejemplo.referencia}` : ""}
              </div>
            </div>
          </div>
          <button type="button" onClick={onCerrar} className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500 hover:text-slate-800">✕</button>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[1fr_320px]">
          <div className="flex min-h-[360px] flex-col border-b border-slate-200 lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between bg-slate-800 px-4 py-2">
              <span className="truncate text-[11px] font-bold uppercase tracking-wide text-slate-300">
                Documento de ejemplo · {ejemplo.nombre}
              </span>
              <span className="rounded bg-[#3D62F5] px-2 py-0.5 text-[10px] font-bold text-white">DEMO</span>
            </div>
            {ejemplo.pdf_url ? (
              <iframe src={ejemplo.pdf_url} title={ejemplo.nombre} className="h-[68vh] w-full flex-1 bg-slate-700" />
            ) : (
              <div className="flex-1 overflow-auto bg-slate-600 p-6">
                <article className="mx-auto max-w-lg bg-white px-8 py-10 shadow-lg">
                  <h4 className="text-center text-sm font-bold uppercase tracking-wide text-slate-800">{ejemplo.nombre}</h4>
                  {ejemplo.referencia && <p className="mt-1 text-center text-xs text-slate-500">{ejemplo.referencia}</p>}
                  <div className="mt-8 space-y-2 text-sm">
                    {(ejemplo.campos_clave ?? []).map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 border-b border-slate-100 py-1.5">
                        <span className="font-medium text-slate-700">{k}</span>
                        <span className="text-right text-slate-500">{v}</span>
                      </div>
                    ))}
                    {(ejemplo.campos_clave ?? []).length === 0 && (
                      <p className="text-center text-sm text-slate-500">Este ejemplo no tiene un archivo PDF cargado.</p>
                    )}
                  </div>
                </article>
              </div>
            )}
          </div>

          <aside className="overflow-y-auto bg-white p-4">
            {notas.length > 0 && (
              <div className="mb-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3">
                <div className="mb-2 text-sm font-bold text-emerald-700">Qué debe incluir</div>
                {notas.map((n) => (
                  <div key={n} className="mb-1 flex gap-2 text-xs text-emerald-800">
                    <span>✓</span><span>{n}</span>
                  </div>
                ))}
              </div>
            )}
            {ejemplo.tip && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <div className="mb-1 text-sm font-bold text-amber-800">Recomendación ACREDITTIA</div>
                <p className="text-xs leading-relaxed text-amber-900">{ejemplo.tip}</p>
              </div>
            )}
            <button type="button" className="btn-primary mt-4 w-full" onClick={onCerrar}>Entendido →</button>
          </aside>
        </div>
      </div>
    </div>
  );
}

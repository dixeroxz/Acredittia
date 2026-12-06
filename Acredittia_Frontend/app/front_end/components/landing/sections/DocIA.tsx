"use client";

import { useEffect, useState } from "react";
import SecLabel from "../SecLabel";

const SCENARIOS = [
  {
    tab: "Cédula de Identidad",
    label: "Cédula de Identidad",
    conf: 98,
    status: "Documento válido",
    statusCls: "bg-emerald-100 text-emerald-800",
    action: "Datos extraídos correctamente. Listo para asociar al trabajador.",
    fields: [
      ["Nombre", "RODRIGO ANDRÉS PÉREZ SOTO"],
      ["RUT", "16.234.567-8"],
      ["Nacionalidad", "Chilena"],
      ["Vigencia", "15/03/2031"],
    ],
    bad: false,
  },
  {
    tab: "Examen de Salud",
    label: "Examen ocupacional",
    conf: 94,
    status: "Vigente · altura geográfica",
    statusCls: "bg-emerald-100 text-emerald-800",
    action: "Vencimiento fijado automáticamente. Alerta programada 15 días antes.",
    fields: [
      ["Trabajador", "Rodrigo Pérez S."],
      ["Tipo", "Examen de altura"],
      ["Emisor", "Mutual Los Andes"],
      ["Vence", "11/03/2026"],
    ],
    bad: false,
  },
  {
    tab: "Documento con error",
    label: "Revisión técnica",
    conf: 41,
    status: "Requiere corrección",
    statusCls: "bg-red-100 text-red-800",
    action: "RUT ilegible y sello incompleto. Se notificó al encargado por correo.",
    fields: [
      ["Patente", "LXDY88"],
      ["RUT", "ilegible / cortado"],
      ["Sello taller", "no detectado"],
      ["Calidad escaneo", "baja"],
    ],
    bad: true,
  },
];

export default function DocIA() {
  const [idx, setIdx] = useState(0);
  const s = SCENARIOS[idx];

  useEffect(() => {
    const id = window.setInterval(() => setIdx((i) => (i + 1) % SCENARIOS.length), 5000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F8FAFF] via-[#EEF2FF] to-[#F8FAFF] px-[6%] py-20 sm:py-24">
      <div className="mx-auto max-w-[820px] text-center">
        <SecLabel>DETECCIÓN CON IA</SecLabel>
        <h2 className="font-display mt-3.5 text-[1.9rem] font-black leading-snug text-[#0F172A] sm:text-[2.3rem]">
          Sube el documento. La IA hace el resto.
        </h2>
        <p className="mx-auto mt-4 max-w-[660px] text-[1.02rem] leading-relaxed text-slate-500">
          Carnet, examen ocupacional, licencia, póliza — la IA lee el documento, extrae los datos, fija el vencimiento y
          detecta si algo no calza.
        </p>
      </div>

      <div className="mx-auto mt-9 flex max-w-[700px] flex-wrap justify-center gap-2.5">
        {SCENARIOS.map((sc, i) => (
          <button
            key={sc.tab}
            type="button"
            onClick={() => setIdx(i)}
            className={`rounded-full border px-4 py-2 text-[0.78rem] font-bold transition ${
              i === idx ? "border-[#0F172A] bg-[#0F172A] text-white" : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            {sc.tab}
          </button>
        ))}
      </div>

      <div className="wf-laptop-float mx-auto mt-9 grid max-w-[980px] gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-[20px] bg-[#0F172A] p-5 shadow-[0_30px_70px_-20px_rgba(15,23,42,.35)]">
          <div className="mb-3.5 flex items-center gap-2">
            <span className="wf-livedot h-1.5 w-1.5 rounded-full bg-[#25D366]" />
            <span className="text-[0.66rem] font-bold uppercase tracking-wider text-slate-400">{s.label}</span>
          </div>
          <div className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-800/80 p-6">
            <div className="doc-scan-line absolute left-[6%] right-[6%] h-[3px]" />
            <div className="space-y-3">
              <div className="h-3 w-2/3 rounded bg-slate-600/80" />
              <div className="h-3 w-full rounded bg-slate-600/50" />
              <div className="h-3 w-5/6 rounded bg-slate-600/50" />
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="h-16 rounded-lg bg-slate-700/60" />
                <div className="h-16 rounded-lg bg-slate-700/60" />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-[0_20px_50px_-20px_rgba(15,23,42,.15)] sm:p-6">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <div className="text-[0.68rem] font-bold uppercase tracking-wider text-slate-400">Confianza IA</div>
              <div className="font-display text-[1.5rem] font-black text-[#0F172A]">{s.conf}%</div>
            </div>
            <span className={`rounded-lg px-3 py-2 text-[0.78rem] font-extrabold ${s.statusCls}`}>{s.status}</span>
          </div>
          <div className="mb-3.5 h-2 overflow-hidden rounded bg-slate-200">
            <div
              className={`h-full rounded transition-all duration-700 ${s.bad ? "bg-red-500" : "bg-[#3D62F5]"}`}
              style={{ width: `${s.conf}%` }}
            />
          </div>
          <div className="mb-3.5 flex min-h-[150px] flex-col gap-2">
            {s.fields.map(([k, v], i) => (
              <div
                key={k}
                className={`doc-field flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[0.78rem] ${
                  s.bad && i > 0 ? "border-red-300 bg-red-50" : "border-slate-200 bg-[#F8FAFF]"
                }`}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <span className="w-28 shrink-0 font-bold text-slate-500">{k}</span>
                <span className="font-semibold text-[#0F172A]">{v}</span>
              </div>
            ))}
          </div>
          <div className="rounded-xl bg-[#0F172A] p-3.5">
            <div className="mb-1 text-[0.62rem] font-extrabold uppercase tracking-wider text-[#8BAAFF]">Acción</div>
            <p className="m-0 text-[0.78rem] leading-relaxed text-slate-200">{s.action}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

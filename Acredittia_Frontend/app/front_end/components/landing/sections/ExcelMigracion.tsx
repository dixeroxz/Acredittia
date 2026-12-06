"use client";

import { useEffect, useState } from "react";
import SecLabel from "../SecLabel";

const TABS = [
  "Sube tu Excel",
  "La IA lee tus datos",
  "Integra tu listado a ACREDITTIA",
  "Usa la plataforma, no el Excel",
];

export default function ExcelMigracion() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setStep((s) => (s + 1) % 4), 5500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="bg-white px-[6%] py-16 sm:py-20">
      <div className="mx-auto max-w-[1100px]">
        <div className="text-center">
          <SecLabel>MIGRACIÓN CON IA</SecLabel>
          <h2 className="font-display mt-3 text-[1.9rem] font-black text-[#0F172A] sm:text-[2.2rem]">
            Del Excel de siempre, a ACREDITTIA — con IA.
          </h2>
          <p className="mx-auto mt-4 max-w-[680px] text-base text-slate-500">
            Sube el mismo Excel que ya usas y la IA crea tu nómina inicial y sus requisitos. Tu equipo trabaja conectado,
            con recordatorios automáticos.
          </p>
        </div>

        <div className="mx-auto mt-10 flex max-w-[920px] flex-wrap justify-center gap-2">
          {TABS.map((t, i) => (
            <button
              key={t}
              type="button"
              onClick={() => setStep(i)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[0.78rem] font-bold ${
                i === step ? "bg-[#3D62F5] text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              <span
                className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[0.68rem] font-black ${
                  i === step ? "bg-white/25" : "bg-slate-900/8"
                }`}
              >
                {i + 1}
              </span>
              {t}
            </button>
          ))}
        </div>

        <div className="mx-auto mt-7 max-w-[920px] overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-[0_30px_70px_-20px_rgba(15,23,42,.15)]">
          <div className="flex items-center gap-2.5 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-slate-200 bg-slate-100" />
              <span className="h-2.5 w-2.5 rounded-full border border-slate-200 bg-slate-100" />
              <span className="h-2.5 w-2.5 rounded-full border border-slate-200 bg-slate-100" />
            </div>
            <span className="text-[0.72rem] text-slate-400">🔒 acredittia.cl · Importar datos</span>
          </div>
          <div className="min-h-[320px] p-6 sm:p-7">
            {step === 0 && (
              <div>
                <div className="mb-5 flex items-center gap-4 rounded-2xl border-2 border-dashed border-slate-200 bg-[#F8FAFF] p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-xs font-black text-emerald-800">
                    XLS
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[0.92rem] font-extrabold text-[#0F172A]">contratos_personal_equipos.xlsx</div>
                    <div className="text-[0.78rem] text-slate-500">Arrastra tu Excel aquí o haz clic para subir</div>
                  </div>
                  <span className="hidden whitespace-nowrap rounded-lg bg-emerald-100 px-2.5 py-1 text-[0.68rem] font-bold text-emerald-700 sm:inline">
                    3 hojas · 156 filas
                  </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full border-collapse text-[0.76rem]">
                    <thead>
                      <tr className="bg-emerald-50 text-left text-emerald-900">
                        {["Nombre", "RUT", "Cargo", "Examen Altura", "Patente"].map((h) => (
                          <th key={h} className="border-r border-emerald-100 px-2.5 py-2 font-bold last:border-0">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ["Rodrigo Pérez S.", "16.234.567-8", "Operador", "11-03-2026", "LXDY88"],
                        ["Marcela Torres", "15.887.432-1", "Supervisora", "30-06-2026", "—"],
                        ["Francisco Águila", "17.221.098-4", "Chofer", "05-05-2026", "RPDC68"],
                      ].map((row) => (
                        <tr key={row[0]} className="border-t border-slate-200">
                          {row.map((c) => (
                            <td key={c} className="border-r border-slate-200 px-2.5 py-2 last:border-0">
                              {c}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {["Nómina de trabajadores", "Equipos y patentes", "Requisitos por persona/equipo", "Requisitos de empresa"].map(
                    (x) => (
                      <div key={x} className="flex gap-2 rounded-xl border border-slate-200 bg-[#F8FAFF] px-3.5 py-3 text-[0.8rem] font-bold text-[#0F172A]">
                        <span className="text-emerald-600">✓</span>
                        {x}
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <div className="relative mb-4 overflow-hidden rounded-xl border border-slate-200">
                  <div className="doc-scan-line absolute left-0 right-0 z-[2] h-0.5" />
                  <table className="w-full border-collapse text-[0.76rem]">
                    <thead>
                      <tr className="bg-[#EEF2FF] text-left">
                        {["Nombre ✓", "RUT ✓", "Examen ✓", "Patente ✓"].map((h) => (
                          <th key={h} className="border-r border-slate-200 px-2.5 py-2 font-bold text-[#0F172A] last:border-0">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {["Rodrigo Pérez S.", "Marcela Torres", "Francisco Águila"].map((n) => (
                        <tr key={n} className="border-t border-slate-200">
                          <td className="px-2.5 py-2">{n} <span className="text-emerald-600">✓</span></td>
                          <td className="px-2.5 py-2">map ✓</td>
                          <td className="px-2.5 py-2">vigencia ✓</td>
                          <td className="px-2.5 py-2">equipo ✓</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-[180px] flex-1">
                    <div className="h-1.5 overflow-hidden rounded bg-slate-200">
                      <div className="h-full w-full rounded bg-gradient-to-r from-[#3D62F5] to-emerald-500" />
                    </div>
                    <div className="mt-1.5 text-[0.72rem] text-slate-500">Leyendo con IA... 100%</div>
                  </div>
                  <span className="rounded-lg bg-emerald-100 px-3 py-1.5 text-[0.72rem] font-bold text-emerald-700">
                    156 registros · 0 intervención manual
                  </span>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl font-black text-emerald-700">
                  ✓
                </div>
                <div className="text-[1.05rem] font-black text-[#0F172A]">156 registros integrados a ACREDITTIA</div>
                <p className="mx-auto mt-2 max-w-[480px] text-[0.84rem] leading-relaxed text-slate-500">
                  Tu listado ya no vive en un Excel — ahora es parte de tu plataforma de acreditación.
                </p>
                <div className="mt-6 grid grid-cols-3 gap-3.5">
                  {[
                    ["28", "Trabajadores"],
                    ["14", "Equipos"],
                    ["114", "Requisitos"],
                  ].map(([n, l]) => (
                    <div key={l} className="rounded-[14px] border border-slate-200 bg-[#F8FAFF] p-4 text-center">
                      <div className="text-[1.6rem] font-black text-[#0F172A]">{n}</div>
                      <div className="mt-0.5 text-[0.74rem] text-slate-500">{l}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <p className="mb-4 text-[0.86rem] text-slate-500">
                  Esto es lo que ves ahora en ACREDITTIA — en vez de revisar tu Excel a mano.
                </p>
                <div className="mb-4 grid grid-cols-3 gap-3.5">
                  {[
                    ["12", "Vencidos", "bg-red-50 border-red-200 text-red-600"],
                    ["34", "Por vencer", "bg-amber-50 border-amber-200 text-amber-700"],
                    ["110", "Vigentes", "bg-emerald-50 border-emerald-200 text-emerald-600"],
                  ].map(([n, l, c]) => (
                    <div key={l} className={`rounded-[14px] border p-4 text-center ${c}`}>
                      <div className="text-[1.6rem] font-black">{n}</div>
                      <div className="mt-0.5 text-[0.74rem] opacity-80">{l}</div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-2">
                  <div className="rounded-[10px] border border-slate-200 px-3.5 py-2.5 text-[0.8rem] font-bold text-[#0F172A]">
                    ⚠ Revisión técnica LXDY88 vencida — detectado hace 3 días
                  </div>
                  <div className="rounded-[10px] border border-slate-200 px-3.5 py-2.5 text-[0.8rem] font-bold text-[#0F172A]">
                    ⏱ Examen de altura de Rodrigo P. — vence en 12 días
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";

const STEPS = [
  { t: "Detecta vencimiento en 5 días", d: "Examen de altura de Rodrigo, contrato Los Pelambres", trigger: true },
  { t: "Contacta al trabajador por WhatsApp", d: "Le avisa del vencimiento y pide confirmar hora" },
  { t: "Agenda hora en Mutual Los Andes", d: "Esperando confirmación del trabajador" },
  { t: "Valida el documento nuevo con IA", d: "" },
  { t: "Actualiza el contrato en la plataforma", d: "" },
];

const NOW = [
  "Revisando vencimientos de todos los contratos activos.",
  "Enviando WhatsApp a Rodrigo con la alerta y el link para agendar.",
  "Coordinando hora disponible en Mutual Los Andes.",
  "La IA está revisando el documento nuevo que subió Rodrigo.",
  "Actualizando el estado del contrato en la plataforma.",
];

export default function FlujoVivo() {
  const [idx, setIdx] = useState(0);
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    const step = window.setInterval(() => {
      setIdx((i) => (i + 1) % STEPS.length);
      setSecs(0);
    }, 2600);
    const tick = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => {
      window.clearInterval(step);
      window.clearInterval(tick);
    };
  }, []);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F8FAFF] via-[#EEF2FF] to-[#F8FAFF] px-[6%] pb-0 pt-24">
      <div className="landing-grid-mask pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-[820px] text-center">
        <span className="inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-slate-500">
          <span className="wf-livedot inline-block h-1.5 w-1.5 rounded-full bg-[#25D366]" />
          VE UN FLUJO EN VIVO
        </span>
        <h2 className="font-display mt-4 text-[2rem] font-black leading-tight text-[#0F172A] sm:text-[2.4rem]">
          Mira a un Agente IA trabajar
        </h2>
        <p className="mx-auto mt-4 max-w-[640px] text-[1.05rem] leading-relaxed text-slate-500">
          Un examen ocupacional vence en 5 días. Un Agente Acreditador IA detecta la alerta, contacta al trabajador,
          agenda la hora, valida el documento y deja el contrato al día.
        </p>
      </div>

      <div className="wf-laptop-float relative mx-auto mt-16 max-w-[920px]">
        <div className="rounded-[22px_22px_4px_4px] border border-white/8 bg-[#0B1220] px-4 pb-2 pt-4 shadow-[0_50px_100px_-20px_rgba(15,23,42,.4)] [transform:rotateX(12deg)] [transform-origin:bottom_center] sm:[transform:rotateX(24deg)]">
          <div className="mx-auto mb-2.5 h-1.5 w-1.5 rounded-full bg-slate-700" />
          <div className="overflow-hidden rounded-[10px] bg-white px-4 py-5 sm:px-5 sm:py-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-[0.72rem] font-bold text-[#0F172A]">
                <span className="inline-flex items-center gap-1 text-emerald-600">
                  <span className="wf-livedot h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  EN VIVO
                </span>
                <span className="text-slate-300">·</span>
                <span>Vencimiento examen de altura — Rodrigo P.</span>
                <span className="font-semibold text-slate-400">· hace {secs} segundos</span>
              </div>
              <span className="rounded-full bg-[#EEF2FF] px-2.5 py-1 text-[0.62rem] font-extrabold tracking-wider text-[#3D62F5]">
                AUTOMÁTICO
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-[1.15fr_.85fr]">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFF] p-3.5">
                <div className="mb-2.5 text-[0.62rem] font-extrabold uppercase tracking-wider text-slate-400">
                  Qué está haciendo el agente
                </div>
                <div className="flex flex-col gap-2">
                  {STEPS.map((step, n) => {
                    const state = n < idx ? "done" : n === idx ? "active" : "pending";
                    return (
                      <div
                        key={step.t}
                        className={`flex gap-2 rounded-lg px-2.5 py-2 transition ${
                          state === "done"
                            ? "border border-slate-200 bg-white"
                            : state === "active"
                              ? "border border-[#3D62F5]/25 bg-[#EEF2FF]"
                              : "opacity-50"
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {state === "done" && <span className="font-black text-emerald-600">✓</span>}
                          {state === "active" && <span className="wf-ring-spin block h-3.5 w-3.5 rounded-full border-2 border-[#3D62F5] border-t-transparent" />}
                          {state === "pending" && <span className="block h-3.5 w-3.5 rounded-full border border-slate-300" />}
                        </span>
                        <div>
                          <div className="text-[0.74rem] font-bold text-[#0F172A]">
                            {step.t}
                            {step.trigger && (
                              <span className="ml-1.5 rounded-lg bg-emerald-100 px-1.5 py-0.5 text-[0.55rem] font-extrabold text-emerald-800">
                                DISPARADOR
                              </span>
                            )}
                          </div>
                          {step.d && <div className="mt-0.5 text-[0.68rem] text-slate-500">{step.d}</div>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFF] p-3.5">
                  <div className="mb-2 text-[0.62rem] font-extrabold uppercase tracking-wider text-slate-400">
                    La alerta que lo gatilló
                  </div>
                  <div className="flex gap-2">
                    <div className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-[#3D62F5] text-[0.65rem] font-extrabold text-white">
                      AC
                    </div>
                    <div>
                      <div className="text-[0.72rem] font-extrabold text-[#0F172A]">ACREDITTIA · monitoreo 24/7</div>
                      <div className="mt-0.5 text-[0.68rem] leading-relaxed text-slate-500">
                        Examen de altura vence en 5 días — Rodrigo P., contrato Los Pelambres.
                      </div>
                    </div>
                  </div>
                </div>
                <div className="min-h-[78px] rounded-xl bg-[#0F172A] p-3.5">
                  <div className="mb-1.5 text-[0.62rem] font-extrabold uppercase tracking-wider text-[#8BAAFF]">Ahora mismo</div>
                  <p className="m-0 text-[0.74rem] leading-relaxed text-slate-200">{NOW[idx]}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-4 border-t border-slate-200 pt-3.5 text-[0.62rem] font-bold tracking-wide text-slate-400">
              <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-slate-300" />PENDIENTE</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#3D62F5]" />EN PROCESO</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />LISTO</span>
            </div>
          </div>
        </div>
        <div className="mx-[3%] h-2 rounded-b-sm bg-gradient-to-b from-[#050810] to-slate-800" />
        <div className="rounded-b-[22px] bg-gradient-to-b from-slate-300 to-slate-400 pt-0.5 shadow-[0_40px_70px_-20px_rgba(15,23,42,.35)]">
          <div className="rounded-b-[20px] bg-gradient-to-b from-slate-800 to-[#0B1220] px-6 py-5">
            <div className="mx-auto mb-3.5 h-2 max-w-[420px] rounded-sm bg-slate-700" />
            <div className="mx-auto h-[50px] w-[120px] rounded-lg border border-white/6 bg-gradient-to-b from-slate-900 to-[#0B1220]" />
          </div>
        </div>
        <div className="h-10" />
      </div>
    </section>
  );
}

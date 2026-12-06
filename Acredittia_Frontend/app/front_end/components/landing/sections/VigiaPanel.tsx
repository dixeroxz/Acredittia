"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LogoMark from "../LogoMark";

const SCENARIOS = [
  {
    tab: "Exámenes",
    act2d: "Examen de altura vence en 5 días — Rodrigo P., Los Pelambres.",
    tag1: "contrato · flp01",
    tag2: "riesgo · altura",
    act3d: "Su examen anterior está vencido hace 5 días.",
    act4d: "Envió la alerta y opciones de hora médica a Rodrigo por WhatsApp.",
    act5d: "Mutual Los Andes tiene hora disponible mañana a las 9:00 AM.",
    act6icon: "⚠",
    act6color: "#DC2626",
    act6t: "Escalado — necesita revisión",
    act6d: "Rodrigo no confirmó en 24h, así que se detuvo y avisó al encargado del contrato.",
  },
  {
    tab: "Cursos",
    act2d: "Curso de espacios confinados vence en 7 días — Marcela T., Centinela.",
    tag1: "contrato · cen03",
    tag2: "curso · espacios confinados",
    act3d: "Su certificación vence el 12/08/2026 y es requisito obligatorio del contrato.",
    act4d: "Envió la alerta y las próximas fechas de curso disponibles a Marcela por WhatsApp.",
    act5d: "OTEC Prevenir tiene cupo el jueves 14/08 a las 08:30 AM en Antofagasta.",
    act6icon: "✓",
    act6color: "#16A34A",
    act6t: "Curso agendado",
    act6d: "Marcela confirmó el cupo. Se agendó el curso y se notificó al encargado del contrato.",
  },
  {
    tab: "Hoja de vida",
    act2d: "Hoja de vida desactualizada (+90 días) — Francisco A., El Teniente.",
    tag1: "contrato · tnt02",
    tag2: "doc · hoja de vida",
    act3d: "La ficha fue emitida hace 94 días; SUCAL exige actualización cada 90 días.",
    act4d: "Pidió a Francisco enviar su hoja de vida actualizada por WhatsApp.",
    act5d: "Francisco envió el documento; la IA validó formato, firma y vigencia.",
    act6icon: "✓",
    act6color: "#16A34A",
    act6t: "Actualizado — sin pendientes",
    act6d: "Hoja de vida cargada y validada. Contrato al día, sin necesidad de intervención humana.",
  },
];

export default function VigiaPanel() {
  const [idx, setIdx] = useState(0);
  const s = SCENARIOS[idx];

  useEffect(() => {
    const id = window.setInterval(() => setIdx((i) => (i + 1) % SCENARIOS.length), 6500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#EEF1F5] via-[#E4EAF5] to-[#DCE6F5] px-[6%] pb-0 pt-[88px]">
      <div className="pointer-events-none absolute bottom-0 left-[-10%] h-[220px] w-[55%] rounded-[40%_60%_0_0/100%_100%_0_0] bg-[#8BAAFF] opacity-35" />
      <div className="pointer-events-none absolute bottom-0 left-[20%] h-[280px] w-[60%] rounded-[40%_60%_0_0/100%_100%_0_0] bg-[#3D62F5] opacity-30" />
      <div className="pointer-events-none absolute bottom-0 right-[-15%] h-[240px] w-[60%] rounded-[40%_60%_0_0/100%_100%_0_0] bg-[#1E3A8A] opacity-28" />

      <div className="relative mx-auto grid max-w-[1280px] items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3D62F5]/15 bg-white py-1.5 pl-2 pr-3.5 shadow-[0_4px_14px_rgba(15,23,42,.06)]">
            <span className="flex h-[22px] w-[22px] items-center justify-center rounded-md bg-[#3D62F5]">
              <LogoMark className="h-3 w-3" fill="#fff" />
            </span>
            <span className="text-[0.78rem] font-bold text-[#0F172A]">9 faenas ya en producción</span>
          </span>
          <h2 className="font-display mt-5 text-[2.2rem] font-black leading-[1.08] text-[#0F172A] sm:text-[3rem]">
            Acreditación con IA, sin transformar tu equipo.
          </h2>
          <p className="mt-5 max-w-[480px] text-[1.05rem] leading-relaxed text-slate-600">
            ACREDITTIA despliega Agentes Acreditadores IA que trabajan dentro de las plataformas que ya usas —
            Workmate, SIGA, Metacontratas — revisando documentos, contactando trabajadores y actualizando tus contratos.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-flex rounded-full bg-[#3D62F5] px-7 py-3.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(61,98,245,.35)] hover:bg-[#2448E0]"
          >
            Empezar gratis →
          </Link>
        </div>

        <div className="overflow-hidden rounded-[20px] border border-slate-200/80 bg-white shadow-[0_40px_90px_-20px_rgba(15,23,42,.25)]">
          <div className="flex items-center gap-2.5 border-b border-slate-200 px-5 py-3.5 text-[0.78rem] text-slate-400">
            <LogoMark className="h-3.5 w-3.5" />
            <span>Agentes IA</span>
            <span>/</span>
            <span className="font-bold text-[#0F172A]">Agente Acreditador</span>
          </div>
          <div className="grid md:grid-cols-[0.85fr_1.15fr]">
            <div className="flex flex-col gap-4 border-r border-slate-200 p-5">
              <div>
                <div className="mb-1 text-[0.65rem] font-bold text-slate-400">#AA-01</div>
                <h3 className="text-[1.05rem] font-black text-[#0F172A]">Agente Acreditador IA</h3>
                <p className="mt-1.5 text-[0.78rem] leading-relaxed text-slate-500">
                  Detecta vencimientos, contacta al trabajador y actualiza el contrato antes de que llegue a garita.
                </p>
              </div>
              <div className="flex gap-2">
                <span className="rounded-lg bg-[#3D62F5] px-3.5 py-1.5 text-[0.75rem] font-bold text-white">▶ Ejecutar</span>
                <span className="rounded-lg bg-slate-100 px-3.5 py-1.5 text-[0.75rem] font-bold text-[#0F172A]">Editar</span>
              </div>
              <div className="space-y-2 border-t border-slate-200 pt-3 text-[0.78rem]">
                <div className="flex justify-between"><span className="text-slate-400">Alertas esta semana</span><b>11</b></div>
                <div className="flex justify-between"><span className="text-slate-400">Esperando confirmación</span><b>1</b></div>
                <div className="flex justify-between"><span className="text-slate-400">Estado</span><b className="text-emerald-600">Activo</b></div>
                <div className="flex justify-between"><span className="text-slate-400">Cadencia</span><b>Todos los días 08:00</b></div>
              </div>
              <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-3">
                {["Workmate", "SIGA", "WhatsApp"].map((x) => (
                  <span key={x} className="rounded-md bg-slate-100 px-2 py-1 text-[0.68rem] font-semibold text-slate-600">{x}</span>
                ))}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="mb-3.5 flex flex-wrap gap-4 border-b border-slate-200 pb-2.5 text-[0.76rem] font-bold text-slate-400">
                <span className="-mb-[11px] border-b-2 border-[#3D62F5] pb-2 text-[#0F172A]">Actividad</span>
                <span>Chat</span>
                <span>Ejecuciones</span>
              </div>
              <div className="mb-3.5 flex flex-wrap gap-1.5">
                {SCENARIOS.map((sc, i) => (
                  <button
                    key={sc.tab}
                    type="button"
                    onClick={() => setIdx(i)}
                    className={`rounded-full px-3 py-1.5 text-[0.68rem] font-bold ${
                      i === idx ? "bg-[#3D62F5] text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {sc.tab}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-3.5">
                {[
                  { t: "Ejecución iniciada · 08:00 AM", d: "Revisión diaria de vencimientos en todos los contratos activos.", ok: true },
                  { t: "Alerta detectada · 08:01 AM", d: s.act2d, ok: true, tags: [s.tag1, s.tag2] },
                  { t: "Dato · 08:02 AM", d: s.act3d, ok: true },
                  { t: "Contactó al trabajador · 08:03 AM", d: s.act4d, ok: true },
                  { t: "Hallazgo · 09:00 AM", d: s.act5d, ok: true },
                  { t: `${s.act6t} · 9:15 AM`, d: s.act6d, ok: s.act6icon === "✓", color: s.act6color, icon: s.act6icon },
                ].map((row) => (
                  <div key={row.t} className="flex gap-2.5">
                    <span className="shrink-0 font-black" style={{ color: row.color ?? (row.ok ? "#16A34A" : "#DC2626") }}>
                      {row.icon ?? "✓"}
                    </span>
                    <div>
                      <div className="text-[0.8rem] font-bold text-[#0F172A]" style={row.color ? { color: row.color } : undefined}>
                        {row.t}
                      </div>
                      <div className="mt-0.5 text-[0.76rem] text-slate-500">{row.d}</div>
                      {row.tags && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {row.tags.map((tag) => (
                            <span key={tag} className="rounded-md border border-slate-200 bg-[#F8FAFF] px-2 py-0.5 text-[0.65rem] text-slate-600">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="h-16" />
    </section>
  );
}

import SecLabel from "../SecLabel";

const TRAD = [
  "Cobro millonario por cada proceso, sin precio fijo ni transparencia",
  "Sin seguimiento una vez terminado el proceso",
  "No te avisan cuando un estándar cambia",
  "Si agregas una faena nueva, pagas otro proceso completo",
  "Sin visibilidad en tiempo real del estado",
  "Dependes de una persona que puede renunciar u olvidar",
  "Tu equipo debe perseguir uno por uno a cada trabajador",
];

const ACRED = [
  "Suscripción mensual fija — acredita cuantas faenas necesites",
  "Seguimiento 24/7 con alertas automáticas de vencimientos",
  "La IA detecta cuando el mandante actualiza estándares",
  "Agrega nuevas faenas en cualquier momento",
  "Dashboard en tiempo real de personas, equipos y empresa",
  "La IA nunca renuncia, nunca olvida y no repite errores",
  "Agentes IA escriben y llaman directo al trabajador por WhatsApp",
];

export default function Comparativa() {
  return (
    <section className="bg-gradient-to-br from-[#F8FAFF] to-[#EEF2FF] px-[6%] py-16 sm:py-20">
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-12 text-center">
          <SecLabel>COMPARATIVA</SecLabel>
          <h2 className="font-display mt-3 text-[1.9rem] font-black text-[#0F172A] sm:text-[2.2rem]">
            Las empresas acreditadoras cobran por proceso
            <br />
            y te dejan solo cuando termina.
          </h2>
          <p className="mx-auto mt-4 max-w-[660px] text-base text-slate-500">
            ACREDITTIA no es un servicio puntual — es la plataforma donde tu departamento de acreditación opera
            permanentemente.
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-3xl border-2 border-slate-200 bg-white p-8 sm:p-9">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-500 to-orange-500" />
            <div className="mb-6">
              <div className="font-black text-slate-800">Empresa Acreditadora Tradicional</div>
              <div className="text-[0.78rem] text-slate-400">El modelo que usan hoy miles de contratistas</div>
            </div>
            <div className="flex flex-col gap-3.5">
              {TRAD.map((x) => (
                <div key={x} className="flex gap-3 text-[0.88rem] leading-relaxed text-slate-500">
                  <span className="shrink-0 text-red-500">✕</span>
                  {x}
                </div>
              ))}
            </div>
            <div className="mt-7 rounded-xl bg-red-50 p-4 text-center">
              <div className="text-[1.5rem] font-black text-red-500">$$$$ por proceso</div>
              <div className="mt-1 text-[0.8rem] text-slate-400">Sin seguimiento, sin plataforma</div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border-2 border-[#8BAAFF]/30 bg-gradient-to-br from-[#0F172A] to-slate-800 p-8 sm:p-9">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#3D62F5] to-[#8BAAFF]" />
            <div className="mb-6">
              <div className="font-black text-slate-100">ACREDITTIA</div>
              <div className="text-[0.78rem] text-slate-500">Suscripción mensual, inteligencia permanente</div>
            </div>
            <div className="flex flex-col gap-3.5">
              {ACRED.map((x) => (
                <div key={x} className="flex gap-3 text-[0.88rem] leading-relaxed text-slate-400">
                  <span className="shrink-0 text-emerald-400">✓</span>
                  {x}
                </div>
              ))}
            </div>
            <div className="mt-7 rounded-xl border border-[#8BAAFF]/20 bg-[#3D62F5]/15 p-4 text-center">
              <div className="text-[1.5rem] font-black text-[#8BAAFF]">Suscripción mensual</div>
              <div className="mt-1 text-[0.8rem] text-slate-500">Acreditaciones ilimitadas + IA siempre activa</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

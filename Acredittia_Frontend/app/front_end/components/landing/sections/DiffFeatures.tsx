import SecLabel from "../SecLabel";

const FEATURES = [
  { t: "Agentes Acreditadores IA", d: "Cada trabajador tiene un agente que le escribe por WhatsApp, correo o lo llama. Tu equipo deja de perseguir choferes uno por uno." },
  { t: "Un panel para todas tus faenas", d: "Centraliza cada proyecto con visibilidad total: estado por faena, personas, equipos y vencimientos en tiempo real." },
  { t: "Integración completa de cada faena", d: "Conocemos formularios, formatos, correos del mandante y flujos de aprobación de principio a fin." },
  { t: "Laboratorios autorizados por faena", d: "Te mostramos Mutual, ACHS u otros autorizados y te conectamos para agendar certificados aceptados." },
  { t: "Ejemplos y tips por requisito", d: "Ejemplos reales de documentos aprobados, formato correcto y errores más comunes que generan observaciones." },
  { t: "Talleres autorizados para inspección visual", d: "Te mostramos talleres autorizados y te conectamos para coordinar la revisión que el mandante requiere." },
  { t: "Conexión con empresas de estándar de equipos", d: "Si tu maquinaria necesita adaptaciones, te conectamos con empresas especializadas en el estándar del mandante." },
  { t: "Seguimiento inteligente, siempre activo", d: "Monitorea vencimientos, cambios de estándares y nuevas exigencias. Te avisa con tiempo para no perder vigencia." },
];

export default function DiffFeatures() {
  return (
    <section className="bg-white px-[6%] py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-12 text-center">
          <SecLabel>INTELIGENCIA APLICADA</SecLabel>
          <h2 className="font-display mt-3 text-[1.9rem] font-black text-[#0F172A] sm:text-[2.2rem]">
            Todo lo que necesita un departamento
            <br />
            de acreditación — en una sola plataforma.
          </h2>
          <p className="mx-auto mt-4 max-w-[660px] text-base text-slate-500">
            Diseñado para empresas proveedoras que operan en varias faenas y necesitan visibilidad, control y
            automatización — sin aumentar el equipo.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <article key={f.t} className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-[0_4px_20px_rgba(15,23,42,.04)]">
              <div className="flex h-28 items-end bg-gradient-to-br from-[#0F172A] to-[#1E3A5F] px-5 pb-4">
                <span className="font-display text-2xl font-black text-white/25">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="px-5 pb-6 pt-5">
                <h3 className="text-[1.05rem] font-extrabold text-[#0F172A]">{f.t}</h3>
                <p className="mt-2.5 text-[0.88rem] leading-relaxed text-slate-500">{f.d}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

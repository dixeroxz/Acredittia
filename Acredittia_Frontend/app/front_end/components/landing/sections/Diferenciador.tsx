const CARDS = [
  { n: "01", t: "Procesos completos", d: "Conocemos el flujo de principio a fin — cómo se inicia, quién aprueba, qué formulario va en qué etapa." },
  { n: "02", t: "Formatos y formularios", d: "Sabemos exactamente qué formato acepta cada faena, qué campos son obligatorios y cómo deben venir los documentos." },
  { n: "03", t: "Contactos y correos", d: "Tenemos los contactos reales del mandante para gestionar observaciones, correcciones y aprobaciones." },
  { n: "04", t: "IA con contexto real", d: "La IA no adivina — tiene el conocimiento de un especialista que trabajó dentro de la faena." },
];

export default function Diferenciador() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#080E1C] via-[#0F172A] to-[#162240] px-[6%] py-[72px]">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=1600&q=80')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[rgba(8,14,28,.94)] via-[rgba(15,23,42,.9)] to-[rgba(22,34,64,.94)]" />
      <div className="relative z-[1] mx-auto max-w-[960px] text-center">
        <span className="mb-4 block text-[0.7rem] font-bold uppercase tracking-[0.14em] text-cyan-400">
          LO QUE NOS DIFERENCIA
        </span>
        <h2 className="font-display text-[2rem] font-black leading-tight text-slate-100 sm:text-[2.4rem]">
          No somos una IA que lee un manual.
          <br />
          <span className="text-cyan-400">Integramos la faena al 100%.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-[720px] text-[1.05rem] leading-relaxed text-slate-400">
          Trabajamos con profesionales del área para entender el flujo completo de cada faena: plataformas, procesos,
          formularios, formatos, correos y contactos del mandante.
        </p>
        <div className="mt-12 grid gap-5 text-left sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((c) => (
            <div key={c.n} className="rounded-2xl border border-[#8BAAFF]/15 bg-white/5 p-5 sm:p-6">
              <div className="font-display mb-2.5 text-[1.7rem] font-black text-cyan-400/40">{c.n}</div>
              <h4 className="text-[0.95rem] font-bold text-slate-100">{c.t}</h4>
              <p className="mt-2 text-[0.82rem] leading-relaxed text-slate-500">{c.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

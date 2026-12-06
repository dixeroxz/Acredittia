import SecLabel from "../SecLabel";

const ROLES = [
  {
    t: "Al jefe de acreditaciones",
    d: "Visualiza todos los contratos en un solo panel: cumplimiento, pendientes y % de acreditación por faena en tiempo real.",
  },
  {
    t: "Al administrador de contrato",
    d: "Maneja la acreditación de su contrato sin apurar trabajadores ni revisar vencimientos uno por uno.",
  },
  {
    t: "Al trabajador",
    d: "Tiene su propio Agente IA que le solicita documentos y le recuerda lo vigente, directo por WhatsApp.",
    dark: true,
  },
];

export default function QuienAyudamos() {
  return (
    <section className="bg-white px-[6%] py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-12 text-center">
          <SecLabel>A QUIÉN AYUDAMOS</SecLabel>
          <h2 className="font-display mt-3 text-[1.9rem] font-black text-[#0F172A] sm:text-[2.2rem]">
            Todos ganan cuando la acreditación funciona.
          </h2>
          <p className="mx-auto mt-4 max-w-[680px] text-base text-slate-500">
            La acreditación pasa por la faena, quien lidera acreditaciones, el administrador de contrato y el trabajador.
            ACREDITTIA está pensado para que todos ganen.
          </p>
        </div>

        <div className="relative mx-auto mb-6 max-w-[1000px] overflow-hidden rounded-[22px] px-8 py-9 sm:px-10">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-35"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[rgba(15,23,42,.94)] to-[rgba(30,58,95,.9)]" />
          <div className="relative z-[1]">
            <h3 className="text-[1.2rem] font-black text-slate-100">A las faenas y mandantes</h3>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-slate-400">
              Ayudamos a que sus empresas proveedoras acrediten más fácil, más claro y con muchos menos errores.{" "}
              <b className="text-slate-100">Si un proveedor no está acreditado, la faena no opera</b> — y ahí pierden
              todos.
            </p>
          </div>
        </div>

        <div className="mx-auto grid max-w-[1000px] gap-5 sm:grid-cols-3">
          {ROLES.map((r) => (
            <article
              key={r.t}
              className={`rounded-[20px] border p-7 transition hover:-translate-y-1 ${
                r.dark
                  ? "border-[#8BAAFF]/20 bg-gradient-to-br from-[#0F172A] to-[#1E3A5F] hover:shadow-[0_16px_40px_rgba(37,211,102,.2)]"
                  : "border-slate-200 bg-[#F8FAFF] hover:shadow-[0_16px_40px_rgba(61,98,245,.1)]"
              }`}
            >
              <div className={`mb-4 h-[52px] w-[52px] rounded-[14px] ${r.dark ? "bg-white/10" : "bg-[#3D62F5]/15"}`} />
              <h3 className={`text-[1.05rem] font-extrabold ${r.dark ? "text-slate-100" : "text-[#0F172A]"}`}>{r.t}</h3>
              <p className={`mt-2.5 text-[0.88rem] leading-relaxed ${r.dark ? "text-slate-400" : "text-slate-500"}`}>
                {r.d}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

import SecLabel from "../SecLabel";

const PROVIDERS = [
  { name: "Mutual Los Andes", meta: "Autorizado · Los Pelambres", cta: "Agendar →", bg: "bg-emerald-100", initial: "ML" },
  { name: "Talleres Rectifica S.A.", meta: "Autorizado · Centinela", cta: "Coordinar →", bg: "bg-violet-100", initial: "TR" },
  { name: "EquipEstándar SpA", meta: "Autorizado · El Teniente", cta: "Solicitar →", bg: "bg-red-100", initial: "EE" },
];

export default function RedAutorizada() {
  return (
    <section id="red-autorizada" className="scroll-mt-24 bg-gradient-to-b from-white to-[#F8FAFF] px-[6%] py-[84px]">
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-2 lg:gap-14">
        <div>
          <SecLabel className="text-amber-600">RED DE PROVEEDORES AUTORIZADOS</SecLabel>
          <h2 className="font-display mt-3.5 text-[1.9rem] font-black leading-snug text-[#0F172A] sm:text-[2.3rem]">
            No busques por tu cuenta.
            <br />
            Te conectamos con quien ya está autorizado.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-500">
            Cada faena exige proveedores autorizados. ACREDITTIA sabe exactamente cuáles son en cada faena y te conecta
            directo — sin buscar, sin llamar uno por uno.
          </p>
          <div className="mt-7 flex flex-col gap-4.5">
            {[
              { t: "Laboratorios autorizados por faena", d: "Mutual, ACHS u otros: te mostramos cuáles están autorizados y te conectamos para agendar." },
              { t: "Talleres autorizados para inspección visual", d: "Te conectamos con talleres autorizados por esa faena para coordinar la revisión." },
              { t: "Empresas de estándar de equipos", d: "Si tu maquinaria necesita adaptaciones, te conectamos con empresas especializadas." },
            ].map((f) => (
              <div key={f.t}>
                <b className="text-[0.95rem] text-[#0F172A]">{f.t}</b>
                <p className="mt-1 text-[0.85rem] leading-relaxed text-slate-500">{f.d}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[22px] border border-slate-200 bg-white p-5 shadow-[0_24px_64px_rgba(30,58,95,.1)] sm:p-6">
          <div className="mb-3.5 border-b border-slate-200 pb-3.5 text-[0.78rem] font-bold uppercase tracking-wider text-slate-500">
            Proveedores autorizados cerca de ti
          </div>
          <div className="flex flex-col gap-2.5">
            {PROVIDERS.map((p) => (
              <div key={p.name} className="flex items-center gap-3.5 rounded-[14px] bg-[#F8FAFF] px-3.5 py-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-xs font-black text-[#0F172A] ${p.bg}`}>
                  {p.initial}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[0.88rem] font-extrabold text-[#0F172A]">{p.name}</div>
                  <div className="text-[0.75rem] font-bold text-emerald-700">✓ {p.meta}</div>
                </div>
                <span className="whitespace-nowrap text-[0.75rem] font-bold text-[#3D62F5]">{p.cta}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

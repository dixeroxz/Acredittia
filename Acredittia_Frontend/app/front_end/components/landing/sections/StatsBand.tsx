import SecLabel from "../SecLabel";

const NUMS = [
  { n: "100%", s: "Integración completa de cada faena: procesos, plataformas, formularios y contactos" },
  { n: "-80%", s: "Reducción del equipo de acreditación gracias a la IA" },
  { n: "1 sola", s: "Plataforma donde gestionas todas tus faenas activas" },
  { n: "24/7", s: "Monitoreo automático de vencimientos y estados" },
];

export default function StatsBand() {
  return (
    <section className="bg-[#F8FAFF] px-[6%] py-14 sm:py-16">
      <div className="mx-auto grid max-w-[1100px] items-center gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-[60px]">
        <div>
          <SecLabel>POR QUÉ ACREDITTIA</SecLabel>
          <h2 className="font-display mt-3 text-[1.9rem] font-black leading-tight text-[#0F172A] sm:text-[2.2rem]">
            No somos una IA que lee un manual.
            <br />
            Integramos la faena al 100%.
          </h2>
          <p className="mt-3.5 text-[1.02rem] leading-relaxed text-slate-500">
            Trabajamos con profesionales del rubro para integrar cada faena de forma completa: plataformas, procesos,
            formularios, formatos y contactos del mandante. Nuestros Agentes IA contactan a cada trabajador por WhatsApp
            y llamada para que los documentos pendientes se resuelvan solos.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {NUMS.map((x) => (
            <div key={x.n}>
              <b className="font-display block text-[2rem] font-black text-[#3D62F5]">{x.n}</b>
              <span className="mt-1 block text-[0.85rem] leading-snug text-slate-500">{x.s}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

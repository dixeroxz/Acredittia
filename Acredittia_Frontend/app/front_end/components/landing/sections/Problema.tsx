const STATS = [
  { n: "240.000+", s: "Trabajadores contratistas en faenas mineras chilenas — más de 3x la dotación propia (SERNAGEOMIN)" },
  { n: "8.000+", s: "Empresas proveedoras activas en la minería chilena que enfrentan este mismo problema" },
  { n: "3-4", s: "Personas dedicadas solo a gestionar acreditación en una contratista con varios contratos activos" },
  { n: "CLP 1,2-1,8M", s: "Cuesta cada encargado de acreditación al mes — sin garantía de que no se le escape un documento" },
];

export default function Problema() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#080E1C] via-[#0F172A] to-[#162240] px-[6%] py-16 sm:py-20">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=80')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[rgba(8,14,28,.94)] via-[rgba(15,23,42,.9)] to-[rgba(22,34,64,.94)]" />
      <div className="relative z-[1] mx-auto max-w-[960px] text-center">
        <span className="mb-4 block text-[0.7rem] font-bold uppercase tracking-[0.14em] text-cyan-400">EL PROBLEMA</span>
        <h2 className="font-display text-[2rem] font-black leading-tight text-slate-100 sm:text-[2.4rem]">
          Atrapados entre el Excel y un equipo de 3 a 4 personas.
        </h2>
        <p className="mx-auto mt-5 max-w-[720px] text-[1.05rem] leading-relaxed text-slate-400">
          Cada faena exige un proceso distinto, en una plataforma distinta, con requisitos que cambian sin aviso. O armas
          un equipo interno que solo persigue papeles, o pagas por proceso a una acreditadora tradicional.
        </p>
        <div className="mx-auto mt-12 grid max-w-[920px] gap-5 text-left sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.n} className="rounded-2xl border border-[#8BAAFF]/15 bg-white/5 p-5 sm:p-6">
              <div className="mb-2 text-[1.5rem] font-black text-white sm:text-[1.7rem]">{s.n}</div>
              <p className="m-0 text-[0.82rem] leading-relaxed text-slate-500">{s.s}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import SecLabel from "../SecLabel";

const FEATS = [
  { t: "Estudia todos los manuales y estándares", d: "Lee los manuales de cada faena y mapea 100% de los requisitos — de plataforma y de terreno." },
  { t: "Lee cada documento que subes", d: "Extrae vencimientos, fechas, RUTs y datos clave. Tú solo subes el archivo." },
  { t: "Detecta antigüedad máxima de vehículos", d: "Lee el Padrón y verifica si el equipo cumple la antigüedad máxima de cada faena." },
  { t: "Requisitos de terreno: Pértiga, Radio y más", d: "Conoce los estándares físicos de cada faena — no solo para plataforma, sino para entrar a terreno." },
  { t: "Alertas automáticas de vencimiento", d: "Lee la fecha de cada certificado y te avisa con anticipación." },
];

export default function IADark() {
  return (
    <section id="ia-flow" className="relative scroll-mt-24 overflow-hidden px-[6%] py-16 sm:py-20">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-[0.18]"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1600&q=80')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[rgba(8,14,28,.94)] via-[rgba(15,23,42,.92)] to-[rgba(16,29,56,.94)]" />
      <div className="relative z-[1] mx-auto grid max-w-[1100px] items-start gap-12 lg:grid-cols-2">
        <div>
          <SecLabel className="text-[#6B8FFF]">INTELIGENCIA ARTIFICIAL APLICADA</SecLabel>
          <h2 className="font-display mt-3 text-[2rem] font-black leading-tight text-slate-100 sm:text-[2.4rem]">
            Menos plataformas.
            <br />
            Menos caos.
            <br />
            <span className="text-[#3D62F5]">Más control.</span>
          </h2>
          <p className="mt-5 text-[1.02rem] leading-relaxed text-slate-400">
            La IA de ACREDITTIA estudia todos los manuales y estándares de cada faena. Cuando subes un documento, lo lee
            automáticamente — extrae vencimientos, detecta antigüedades y te levanta alertas.
          </p>
          <div className="mt-6 rounded-[14px] border border-[#3D62F5]/25 bg-[#3D62F5]/10 p-5">
            <div className="mb-3 text-[0.72rem] font-bold uppercase tracking-wider text-[#6B8FFF]">
              Ejemplo real — La IA lee el Padrón de un vehículo
            </div>
            <div className="flex flex-col gap-2 text-[0.85rem] text-slate-200">
              <div className="flex gap-2.5"><span className="font-bold text-emerald-500">→</span> Subes el Padrón de un tracto-camión</div>
              <div className="flex gap-2.5"><span className="font-bold text-emerald-500">→</span> La IA lee el año de fabricación automáticamente</div>
              <div className="flex gap-2.5"><span className="font-bold text-amber-500">⚠</span> Detecta que supera la antigüedad máxima de 15 años de Centinela</div>
              <div className="flex gap-2.5"><span className="font-bold text-red-500">!</span> Te levanta alerta antes de que llegues a portería</div>
            </div>
          </div>
          <Link
            href="/login"
            className="mt-6 inline-flex rounded-full bg-[#3D62F5] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#2448E0]"
          >
            Empezar gratis →
          </Link>
        </div>
        <div className="flex flex-col gap-3">
          {FEATS.map((f) => (
            <div key={f.t} className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
              <b className="block text-[0.95rem] text-slate-100">{f.t}</b>
              <span className="mt-1 block text-[0.85rem] leading-relaxed text-slate-400">{f.d}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import SecLabel from "../SecLabel";

const TIPOS = [
  "Tracto-Camión", "Camión", "Camión Pluma", "Camión Aljibe", "Cama Baja", "Semirremolque",
  "Camioneta", "Bus", "MINIBUS", "Alzahombre", "Grúa", "Grúa Horquilla",
  "Retroexcavadora", "Motoniveladora", "Automóvil", "Otro",
  "Tractor Agrícola", "Cosechadora", "Pulverizador", "Camión Jaula",
  "Embarcación", "Equipo de Buceo", "Planta Fotovoltaica", "Aerogenerador",
];

export default function TiposEquipos() {
  return (
    <section className="bg-[#F8FAFF] px-[6%] py-[72px]">
      <div className="mb-11 text-center">
        <SecLabel>EQUIPOS QUE ACREDITO</SecLabel>
        <h2 className="font-display mt-3 text-[1.85rem] font-black text-[#0F172A] sm:text-[2rem]">
          Desde alzahombres hasta tracto-camiones.
        </h2>
        <p className="mt-2.5 text-[0.98rem] text-slate-500">
          Conozco los requisitos de acreditación de cada tipo de vehículo y maquinaria.
        </p>
      </div>
      <div className="mx-auto grid max-w-[1140px] grid-cols-3 justify-items-center gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 lg:gap-[22px]">
        {TIPOS.map((t) => (
          <div key={t} className="flex w-full max-w-[120px] flex-col items-center gap-2 text-center">
            <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-[#3D62F5]/20 bg-white shadow-[0_4px_14px_rgba(15,23,42,.06)] sm:h-[88px] sm:w-[88px]">
              <span className="font-display text-[0.7rem] font-black text-[#3D62F5]">
                {t.split(" ")[0].slice(0, 3).toUpperCase()}
              </span>
            </div>
            <span className="text-[0.72rem] font-semibold leading-tight text-[#0F172A]">{t}</span>
          </div>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3 text-[0.85rem] font-semibold text-[#0F172A]">
        {["Detección automática de requisitos", "Cobertura de cualquier faena", "Soporte especializado", "+40 tipos de equipo cubiertos"].map(
          (x) => (
            <div key={x} className="inline-flex items-center gap-2">
              <span className="font-black text-emerald-500">✓</span>
              {x}
            </div>
          )
        )}
      </div>
      <div className="mt-8 text-center">
        <Link
          href="/login"
          className="inline-flex rounded-full bg-[#3D62F5] px-8 py-3.5 text-base font-bold text-white hover:bg-[#2448E0]"
        >
          Ver todos los tipos de equipos →
        </Link>
      </div>
    </section>
  );
}

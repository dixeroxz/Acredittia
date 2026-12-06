"use client";
import { useEffect, useRef, useState } from "react";
import SecLabel from "../SecLabel";

const FAENAS = [
  {
    "id": "flp",
    "name": "Los Pelambres",
    "region": "Antofagasta Minerals · Región de Coquimbo",
    "company": "AMSA",
    "plat": "SIGA",
    "desc": "Región de Coquimbo — una de las minas de cobre más grandes de Chile.",
    "img": "https://images.pexels.com/photos/2101137/pexels-photo-2101137.jpeg?auto=compress&cs=tinysrgb&w=1200"
  },
  {
    "id": "fcen",
    "name": "Centinela",
    "region": "Antofagasta Minerals · Región de Antofagasta",
    "company": "AMSA",
    "plat": "SIGA",
    "desc": "Región de Antofagasta — operación de cobre y oro a gran escala.",
    "img": "https://images.pexels.com/photos/1078884/pexels-photo-1078884.jpeg?auto=compress&cs=tinysrgb&w=1200"
  },
  {
    "id": "fant",
    "name": "Antucoya",
    "region": "Antofagasta Minerals · Región de Antofagasta",
    "company": "AMSA",
    "plat": "SIGA",
    "desc": "Región de Antofagasta — yacimiento de cobre de baja ley con lixiviación.",
    "img": "https://images.pexels.com/photos/257700/pexels-photo-257700.jpeg?auto=compress&cs=tinysrgb&w=1200"
  },
  {
    "id": "fzal",
    "name": "Zaldívar",
    "region": "Antofagasta Minerals · Región de Antofagasta",
    "company": "AMSA",
    "plat": "SIGA",
    "desc": "Región de Antofagasta — mina de cobre operada en conjunto con Barrick.",
    "img": "https://images.pexels.com/photos/236705/pexels-photo-236705.jpeg?auto=compress&cs=tinysrgb&w=1200"
  },
  {
    "id": "fcan",
    "name": "Candelaria",
    "region": "Lundin Mining · Región de Atacama",
    "company": "LUNDIN",
    "plat": "WEBCONTROL",
    "desc": "Región de Atacama — operación de cobre subterránea y a rajo abierto.",
    "img": "https://images.pexels.com/photos/1108101/pexels-photo-1108101.jpeg?auto=compress&cs=tinysrgb&w=1200"
  },
  {
    "id": "fcas",
    "name": "Caserones",
    "region": "Lundin Mining · Región de Atacama",
    "company": "LUNDIN",
    "plat": "WEBCONTROL",
    "desc": "Región de Atacama — yacimiento de cobre y molibdeno.",
    "img": "https://images.pexels.com/photos/236722/pexels-photo-236722.jpeg?auto=compress&cs=tinysrgb&w=1200"
  },
  {
    "id": "ften",
    "name": "El Teniente",
    "region": "Codelco · Región de O'Higgins",
    "company": "CODELCO",
    "plat": "SUCAL",
    "desc": "Región de O'Higgins — la mina subterránea de cobre más grande del mundo.",
    "img": "https://images.pexels.com/photos/2101137/pexels-photo-2101137.jpeg?auto=compress&cs=tinysrgb&w=1400"
  },
  {
    "id": "fand",
    "name": "Andina",
    "region": "Codelco · Región de Valparaíso",
    "company": "CODELCO",
    "plat": "SUCAL",
    "desc": "Región de Valparaíso — una de las operaciones de cobre más altas del mundo.",
    "img": "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=1200&q=80"
  },
  {
    "id": "feol",
    "name": "Parque Eólico Antofagasta I",
    "region": "Repsol · Región de Antofagasta",
    "company": "REPSOL",
    "plat": "METACONTRATAS",
    "desc": "Región de Antofagasta — parque eólico de Repsol en el desierto.",
    "img": "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&q=80"
  }
];

export default function FaenasScroll() {
  const [active, setActive] = useState(FAENAS[0].id);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const center = window.innerHeight * 0.4;
      let closest = 0;
      let closestDist = Infinity;
      itemsRef.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dist = Math.abs(r.top + r.height / 2 - center);
        if (dist < closestDist) {
          closestDist = dist;
          closest = i;
        }
      });
      const id = FAENAS[closest]?.id;
      if (id) setActive((prev) => (prev === id ? prev : id));
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="bg-white px-[6%] py-16 sm:py-24">
      <div className="mx-auto max-w-[1180px]">
        <div className="mb-14 text-center">
          <SecLabel>DÓNDE TRABAJAMOS</SecLabel>
          <h2 className="font-display mx-auto mt-4 text-[1.9rem] font-black text-[#0F172A] sm:text-[2.2rem]">
            Faenas 100% integradas. Un solo lugar para acreditar.
          </h2>
          <p className="mx-auto mt-3 max-w-[680px] text-base text-slate-500">
            En estas 9 faenas ya tenemos el flujo y las plataformas completamente mapeados: integración directa, sin pasos manuales.
            ¿Tu faena no está? También se puede integrar.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-[60px]">
          <div className="flex flex-col pb-[18vh] lg:pb-[38vh]">
            {FAENAS.map((f, i) => {
              const on = f.id === active;
              return (
                <button
                  key={f.id}
                  type="button"
                  ref={(el) => {
                    itemsRef.current[i] = el;
                  }}
                  onClick={() => setActive(f.id)}
                  className="border-b border-slate-200 py-6 text-left first:pt-1"
                >
                  <div className={`flex items-center gap-2.5 text-[1.2rem] font-extrabold transition duration-300 sm:text-[1.55rem] ${on ? "translate-x-2 text-[#0F172A]" : "text-slate-300"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full bg-[#3D62F5] transition duration-300 ${on ? "scale-100 opacity-100" : "scale-50 opacity-0"}`} />
                    {f.name}
                  </div>
                  <div className={`text-[0.78rem] font-medium text-slate-400 transition-all duration-300 ${on ? "mt-1 max-h-8 opacity-100" : "max-h-0 overflow-hidden opacity-0"}`}>
                    {f.region}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="sticky top-[70px] z-[2] order-first lg:top-[110px] lg:order-none">
            <div className="relative h-[240px] overflow-hidden rounded-3xl shadow-[0_30px_60px_-20px_rgba(11,22,40,.35)] sm:h-[440px]">
              {FAENAS.map((f) => {
                const on = f.id === active;
                return (
                  <div
                    key={f.id}
                    className={`absolute inset-0 transition-opacity duration-500 ${on ? "opacity-100" : "pointer-events-none opacity-0"}`}
                  >
                    <div
                      className={`fsc-photo absolute inset-0 bg-cover bg-center ${on ? "fsc-zoom" : ""}`}
                      style={{ backgroundImage: `url('${f.img}')` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#0B1628]/10 via-[#0B1628]/25 to-[#0B1628]/80" />
                    <div className="relative z-[2] flex h-full flex-col justify-between p-7 sm:p-8">
                      <div className="flex items-center justify-between">
                        <span className="rounded-xl border border-white/20 bg-white/15 px-3 py-1.5 text-[0.72rem] font-bold text-white backdrop-blur">
                          {f.company}
                        </span>
                        <span className="rounded-lg bg-white/15 px-2.5 py-1 text-[0.68rem] font-bold text-white">{f.plat}</span>
                      </div>
                      <div>
                        <h3 className="font-display text-[1.4rem] font-black text-white sm:text-[1.8rem]">{f.name}</h3>
                        <p className="mt-1.5 max-w-[28rem] text-[0.85rem] text-white/85">{f.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <p className="mx-auto mt-9 max-w-[680px] text-center text-[0.88rem] text-slate-500">
          Estas 9 faenas están <strong className="text-[#0F172A]">100% integradas</strong> (flujo y plataformas mapeados).
          Cualquier otra faena también puede sumarse.
        </p>
      </div>
    </section>
  );
}

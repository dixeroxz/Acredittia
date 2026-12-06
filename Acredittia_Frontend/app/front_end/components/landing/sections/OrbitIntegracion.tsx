import SecLabel from "../SecLabel";
import LogoMark from "../LogoMark";

const BUBBLES = [
  { ang: "0deg", label: "Los Pelambres", img: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=200&q=80" },
  { ang: "40deg", label: "Centinela", img: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=200&q=80" },
  { ang: "80deg", label: "Antucoya", img: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=200&q=80" },
  { ang: "120deg", label: "Zaldívar", img: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=200&q=80" },
  { ang: "160deg", label: "Candelaria", img: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=200&q=80" },
  { ang: "200deg", label: "Caserones", img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=200&q=80" },
  { ang: "240deg", label: "El Teniente", img: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=200&q=80" },
  { ang: "280deg", label: "Andina", img: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=180&q=80" },
  { ang: "320deg", label: "P. Eólico Antofagasta I", img: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=180&q=80" },
];

export default function OrbitIntegracion() {
  return (
    <section className="orbit-sect overflow-hidden px-[6%] py-[90px]">
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-2">
        <div className="text-center lg:text-left">
          <SecLabel className="text-[#8BAAFF]">INTEGRACIÓN REAL</SecLabel>
          <h2 className="font-display mt-3.5 text-[1.9rem] font-black leading-snug text-white sm:text-[2.1rem]">
            Una sola plataforma,
            <br />
            conectada a toda industria.
          </h2>
          <p className="mx-auto mt-4 max-w-[480px] text-base leading-relaxed text-slate-400 lg:mx-0">
            ACREDITTIA está integrado al 100% a las plataformas, procesos y formularios de las principales faenas
            mineras, energéticas y de construcción de Chile — con IA que entiende el flujo real de cada una.
          </p>
        </div>

        <div className="orbit-visual relative mx-auto hidden h-[380px] w-[380px] sm:block">
          <div className="orbit-glow absolute inset-[-50px] rounded-full" />
          <div className="orbit-center absolute left-1/2 top-1/2 z-[5] flex h-[100px] w-[100px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_0_70px_rgba(61,98,245,.55)]">
            <LogoMark className="h-11 w-12" />
          </div>
          <div className="orbit-ring absolute inset-0">
            {BUBBLES.map((b) => (
              <div key={b.label} className="orbit-bubble absolute left-1/2 top-1/2" style={{ ["--ang" as string]: b.ang }}>
                <div className="orbit-bubble-counter relative h-full w-full">
                  <div
                    className="orbit-bubble-inner h-full w-full rounded-full border-2 border-white/20 bg-cover bg-center"
                    style={{ backgroundImage: `url('${b.img}')` }}
                    title={b.label}
                  />
                  <span className="orbit-bubble-label absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[0.62rem] font-bold text-white/55 opacity-0 transition group-hover:opacity-100">
                    {b.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2 sm:hidden">
          {BUBBLES.slice(0, 6).map((b) => (
            <span key={b.label} className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/80">
              {b.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

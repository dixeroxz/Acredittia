import SecLabel from "../SecLabel";

const ARCOS = [
  { d: "M304,316 Q285,230 292,276", color: "#3D62F5", dur: "1.9s", delay: "0s", opacity: 0.55 },
  { d: "M304,316 Q330,300 323,357", color: "#3D62F5", dur: "2.1s", delay: "0.4s", opacity: 0.55 },
  { d: "M304,316 Q230,180 215,184", color: "#8BAAFF", dur: "2.3s", delay: "0.7s", opacity: 0.5 },
  { d: "M304,316 Q220,150 234,147", color: "#8BAAFF", dur: "2.5s", delay: "1.1s", opacity: 0.5 },
  { d: "M304,316 Q588,140 872,320", color: "#8BAAFF", dur: "3.1s", delay: "1.4s", opacity: 0.45 },
  { d: "M304,316 Q400,70 490,138", color: "#8BAAFF", dur: "2.8s", delay: "0.9s", opacity: 0.5 },
];

const DESTINOS = [
  [292, 276],
  [323, 357],
  [215, 184],
  [234, 147],
  [872, 320],
  [490, 138],
];

const PINS = [
  { label: "Chile — 9 faenas activas", hub: true, style: { left: "30.4%", top: "63.2%" } },
  { label: "Perú", style: { left: "29.2%", top: "55.2%" } },
  { label: "Argentina", style: { left: "32.3%", top: "71.4%" } },
  { label: "México", style: { left: "21.5%", top: "36.8%" } },
  { label: "EE.UU.", style: { left: "23.4%", top: "29.4%" } },
  { label: "España", style: { left: "49%", top: "27.6%" } },
  { label: "Australia", style: { left: "87.2%", top: "64%" } },
];

export default function MapaGlobal() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#080E1C] via-[#0F172A] to-[#0B1830] px-[6%] py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px]">
        <div className="text-center">
          <SecLabel className="text-[#8BAAFF]">ESCALABILIDAD GLOBAL</SecLabel>
          <h2 className="font-display mt-3 text-[1.9rem] font-black text-slate-100 sm:text-[2.2rem]">
            De Chile a cualquier faena del mundo.
          </h2>
          <p className="mx-auto mt-4 max-w-[680px] text-base text-slate-400">
            El mismo motor de integración e IA que hoy conecta 9 faenas en Chile se puede mapear a cualquier mandante, en
            cualquier país. Escalar a una faena nueva es cuestión de semanas.
          </p>
        </div>

        <div className="relative mx-auto mt-11 aspect-[2/1] min-h-[220px] max-w-[960px] overflow-hidden rounded-2xl border border-white/5 bg-[#0B1220]/50">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/8/83/Equirectangular_projection_SW.jpg"
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-20 invert grayscale brightness-150 contrast-125 mix-blend-screen"
          />
          <svg viewBox="0 0 1000 500" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            {ARCOS.map((a) => (
              <path
                key={a.d}
                className="map-dash"
                d={a.d}
                fill="none"
                stroke={a.color}
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity={a.opacity}
                style={{ animationDuration: a.dur }}
              />
            ))}
            {ARCOS.map((a) => (
              <circle
                key={`dot-${a.d}`}
                className="hub-dot"
                r="3.5"
                fill={a.color}
                opacity="0.9"
                style={{ offsetPath: `path("${a.d}")`, animationDuration: a.dur, animationDelay: a.delay }}
              />
            ))}
            <circle className="map-pulse" cx="304" cy="316" r="10" fill="none" stroke="#3D62F5" strokeWidth="2" />
            <circle cx="304" cy="316" r="7" fill="#3D62F5" stroke="#fff" strokeWidth="2" />
            {DESTINOS.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#0F172A" stroke="#8BAAFF" strokeWidth="2" />
            ))}
          </svg>
          {PINS.map((p) => (
            <div
              key={p.label}
              className="map-label absolute z-[2] hidden -translate-x-1/2 -translate-y-full sm:block"
              style={p.style}
            >
              <span
                className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[0.64rem] font-bold ${
                  p.hub
                    ? "bg-[#3D62F5] text-white shadow-[0_4px_14px_rgba(61,98,245,.5)]"
                    : "border border-[#8BAAFF]/30 bg-white/8 text-slate-300"
                }`}
              >
                {p.label}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-5 text-[0.78rem] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3D62F5]" />
            Operando hoy
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-[#8BAAFF] bg-[#0F172A]" />
            Listo para integrar en semanas
          </span>
        </div>

        <div className="mx-auto mt-10 grid max-w-[820px] gap-5 sm:grid-cols-3">
          {[
            { n: "9", s: "Faenas activas hoy, en Chile" },
            { n: "100%", s: "Del modelo es replicable a cualquier país" },
            { n: "Semanas", s: "Para integrar una faena nueva — no meses" },
          ].map((x) => (
            <div key={x.n} className="rounded-2xl border border-[#8BAAFF]/15 bg-white/5 px-4 py-5 text-center">
              <div className="font-display text-[1.8rem] font-black text-slate-100">{x.n}</div>
              <div className="mt-1 text-[0.8rem] text-slate-400">{x.s}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

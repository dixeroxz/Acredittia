import SecLabel from "../SecLabel";

const INNER = [
  { name: "AMSA", sub: "4 faenas", color: "border-emerald-600 bg-emerald-50 text-emerald-800" },
  { name: "CODELCO", sub: "2 faenas", color: "border-amber-500 bg-amber-50 text-amber-900" },
  { name: "REPSOL", sub: "1 faena", color: "border-red-600 bg-red-50 text-red-800" },
  { name: "LUNDIN", sub: "2 faenas", color: "border-violet-600 bg-violet-50 text-violet-900" },
];

const OUTER = [
  { name: "SIGA", color: "border-emerald-600 text-emerald-700" },
  { name: "SUCAL", color: "border-amber-500 text-amber-700" },
  { name: "METACONTRATAS", color: "border-red-600 text-red-700" },
  { name: "WEBCONTROL", color: "border-violet-600 text-violet-700" },
];

const FLOWS = [
  { x1: 455, y1: 345, x2: 498, y2: 302, color: "#16A34A", dur: "1.7s", delay: "0s", r: 5 },
  { x1: 455, y1: 455, x2: 498, y2: 498, color: "#F59E0B", dur: "2.1s", delay: "0.8s", r: 5 },
  { x1: 345, y1: 455, x2: 302, y2: 498, color: "#DC2626", dur: "1.9s", delay: "0.3s", r: 5 },
  { x1: 345, y1: 345, x2: 302, y2: 302, color: "#7C3AED", dur: "2.3s", delay: "1.2s", r: 5 },
  { x1: 563, y1: 237, x2: 600, y2: 200, color: "#16A34A", dur: "2.5s", delay: "0.4s", r: 4 },
  { x1: 563, y1: 563, x2: 600, y2: 600, color: "#F59E0B", dur: "2.9s", delay: "1s", r: 4 },
  { x1: 237, y1: 563, x2: 200, y2: 600, color: "#DC2626", dur: "3.1s", delay: "0.7s", r: 4 },
  { x1: 237, y1: 237, x2: 200, y2: 200, color: "#7C3AED", dur: "2.6s", delay: "0.9s", r: 4 },
];

export default function HubEcosistema() {
  return (
    <section className="overflow-hidden bg-gradient-to-b from-white via-[#EEF2FF] to-white px-[6%] py-16 sm:py-20 text-center">
      <div className="mx-auto max-w-[1200px]">
        <SecLabel>ECOSISTEMA DE ACREDITACIÓN</SecLabel>
        <h2 className="font-display mx-auto mt-4 max-w-[720px] text-[1.9rem] font-black text-[#0F172A] sm:text-[2.2rem]">
          ACREDITTIA: el centro que conecta
          <br />
          mandantes y plataformas
        </h2>
        <p className="mx-auto mt-3 max-w-[640px] text-base text-slate-500">
          Tu empresa acredita en las principales faenas de Chile. Cada faena usa su plataforma. ACREDITTIA los conecta
          todos desde una sola pantalla.
        </p>

        <svg
          viewBox="0 0 800 800"
          className="hub-svg mx-auto mt-6 hidden w-[min(700px,92vw)] overflow-visible sm:block"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="ACREDITTIA conecta mandantes y plataformas"
        >
          <defs>
            <radialGradient id="hubCore" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#3D62F5" />
              <stop offset="100%" stopColor="#080E1C" />
            </radialGradient>
            <filter id="hubGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="14" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="hubShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="3" stdDeviation="8" floodColor="rgba(0,0,0,.13)" />
            </filter>
          </defs>

          <circle className="hub-ring" cx="400" cy="400" r="185" fill="none" stroke="rgba(61,98,245,.14)" strokeWidth="1" strokeDasharray="3 7" />
          <circle className="hub-ring hub-ring-slow" cx="400" cy="400" r="332" fill="none" stroke="rgba(61,98,245,.1)" strokeWidth="1" strokeDasharray="3 7" />

          <rect x="295" y="148" width="210" height="24" rx="12" fill="rgba(61,98,245,.07)" />
          <text x="400" y="164" textAnchor="middle" fontSize="13" fontWeight="700" letterSpacing="1.5" fill="#64748B">
            FAENAS MANDANTE
          </text>
          <rect x="250" y="28" width="300" height="24" rx="12" fill="rgba(61,98,245,.05)" />
          <text x="400" y="44" textAnchor="middle" fontSize="13" fontWeight="700" letterSpacing="1.5" fill="#94A3B8">
            PLATAFORMAS DE ACREDITACIÓN
          </text>

          {FLOWS.map((f) => (
            <line
              key={`${f.x1}-${f.y1}`}
              className="hub-dash"
              x1={f.x1}
              y1={f.y1}
              x2={f.x2}
              y2={f.y2}
              stroke={f.color}
              strokeWidth={f.r === 5 ? 2 : 1.5}
              strokeLinecap="round"
              opacity="0.55"
              style={{ animationDuration: f.dur }}
            />
          ))}
          {FLOWS.map((f) => (
            <circle
              key={`dot-${f.x1}-${f.y1}`}
              className="hub-dot"
              r={f.r}
              fill={f.color}
              opacity="0.9"
              style={{
                offsetPath: `path("M${f.x1},${f.y1} L${f.x2},${f.y2}")`,
                animationDuration: f.dur,
                animationDelay: f.delay,
              }}
            />
          ))}

          <g className="hub-core">
            <circle cx="400" cy="400" r="78" fill="url(#hubCore)" filter="url(#hubGlow)" />
            <circle cx="400" cy="400" r="78" fill="none" stroke="rgba(139,170,255,.35)" strokeWidth="2" />
            <polygon points="400,362 428,400 372,400" fill="none" stroke="white" strokeWidth="2.5" strokeLinejoin="round" />
            <line x1="374" y1="400" x2="426" y2="400" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <text x="400" y="418" textAnchor="middle" fontSize="14" fontWeight="900" letterSpacing="0.5" fill="white">
              ACREDITTIA
            </text>
            <text x="400" y="432" textAnchor="middle" fontSize="11" letterSpacing="1.5" fill="rgba(255,255,255,.55)">
              CENTRAL HUB
            </text>
          </g>

          <g filter="url(#hubShadow)">
            <circle cx="530.8" cy="269.2" r="46" fill="#ECFDF5" stroke="#16A34A" strokeWidth="2.5" />
            <circle cx="530.8" cy="530.8" r="46" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.5" />
            <circle cx="269.2" cy="530.8" r="46" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2.5" />
            <circle cx="269.2" cy="269.2" r="46" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="2.5" />
            <circle cx="635" cy="165" r="50" fill="white" stroke="#16A34A" strokeWidth="2.5" />
            <circle cx="635" cy="635" r="50" fill="white" stroke="#F59E0B" strokeWidth="2.5" />
            <circle cx="165" cy="635" r="50" fill="white" stroke="#DC2626" strokeWidth="2.5" />
            <circle cx="165" cy="165" r="50" fill="white" stroke="#7C3AED" strokeWidth="2.5" />
          </g>

          <text x="530.8" y="266" textAnchor="middle" fontSize="13" fontWeight="800" fill="#065F46">AMSA</text>
          <text x="530.8" y="282" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">4 faenas</text>
          <text x="530.8" y="528" textAnchor="middle" fontSize="12" fontWeight="800" fill="#78350F">CODELCO</text>
          <text x="530.8" y="544" textAnchor="middle" fontSize="10" fontWeight="700" fill="#78350F">2 faenas</text>
          <text x="269.2" y="528" textAnchor="middle" fontSize="13" fontWeight="800" fill="#B91C1C">REPSOL</text>
          <text x="269.2" y="544" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B91C1C">1 faena</text>
          <text x="269.2" y="266" textAnchor="middle" fontSize="13" fontWeight="800" fill="#4C1D95">LUNDIN</text>
          <text x="269.2" y="282" textAnchor="middle" fontSize="10" fontWeight="700" fill="#4C1D95">2 faenas</text>

          <text x="635" y="170" textAnchor="middle" fontSize="13" fontWeight="800" fill="#15803D">SIGA</text>
          <text x="635" y="640" textAnchor="middle" fontSize="13" fontWeight="800" fill="#B45309">SUCAL</text>
          <text x="165" y="632" textAnchor="middle" fontSize="9" fontWeight="800" fill="#B91C1C">META</text>
          <text x="165" y="646" textAnchor="middle" fontSize="9" fontWeight="800" fill="#B91C1C">CONTRATAS</text>
          <text x="165" y="170" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6D28D9">WEBCONTROL</text>
        </svg>

        <div className="relative mx-auto mt-12 flex max-w-[640px] flex-col items-center gap-6 sm:hidden">
          <div className="flex flex-wrap justify-center gap-2.5">
            {OUTER.map((p) => (
              <div key={p.name} className={`rounded-xl border-2 bg-white px-3 py-2 text-[0.78rem] font-extrabold ${p.color}`}>
                {p.name}
              </div>
            ))}
          </div>
          <div className="hub-arrow text-xl text-[#3D62F5]/70">↕</div>
          <div className="hub-core-card rounded-[20px] bg-gradient-to-br from-[#3D62F5] to-[#080E1C] px-10 py-5 text-white shadow-[0_20px_50px_rgba(61,98,245,.35)]">
            <div className="font-display text-lg font-black tracking-wide">ACREDITTIA</div>
            <div className="mt-1 text-[0.72rem] tracking-widest text-white/50">CENTRAL HUB</div>
          </div>
          <div className="hub-arrow text-xl text-[#3D62F5]/70">↕</div>
          <div className="flex flex-wrap justify-center gap-2">
            {INNER.map((f) => (
              <div key={f.name} className={`rounded-xl border-2 px-3 py-2 text-[0.72rem] font-extrabold ${f.color}`}>
                {f.name} · {f.sub}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-11 flex flex-wrap justify-center gap-7 text-[0.82rem] font-semibold text-slate-500">
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full border-[2.5px] border-amber-500 bg-amber-50" />
            Faena / Mandante
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full border-[2.5px] border-[#3D62F5] bg-white" />
            Plataforma de Acreditación
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="hub-legend-line h-0.5 w-6 rounded" />
            Flujo de datos en tiempo real
          </span>
        </div>
        <p className="mx-auto mt-5 max-w-[600px] text-[0.88rem] text-slate-500">
          Y más por venir: <strong className="text-[#0F172A]">BHP Escondida, Collahuasi, Los Bronces, Anglo American, Teck</strong>{" "}
          y cualquier otra faena — todas conectables desde ACREDITTIA.
        </p>
      </div>
    </section>
  );
}

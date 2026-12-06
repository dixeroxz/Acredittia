import SecLabel from "../SecLabel";
import LogoMark from "../LogoMark";

const KPIS = [
  { label: "Contratos activos", n: "6" },
  { label: "Faenas activas", n: "4" },
  { label: "Personal acreditado", n: "48" },
  { label: "Equipos acreditados", n: "15" },
  { label: "Cumplimiento", n: "76%" },
];

const ROWS = [
  { name: "CT-45641 · Los Pelambres", st: "En curso", pct: "82%" },
  { name: "CT-44102 · Centinela", st: "Al día", pct: "96%" },
  { name: "CT-43880 · El Teniente", st: "Observaciones", pct: "61%" },
];

export default function PlataformaPreview() {
  return (
    <section id="plataforma" className="scroll-mt-24 bg-white px-[6%] py-16 sm:py-20">
      <div className="mx-auto max-w-[1100px] text-center">
        <SecLabel>ASÍ SE VE LA PLATAFORMA</SecLabel>
        <h2 className="font-display mt-3 text-[1.9rem] font-black leading-tight text-[#0F172A] sm:text-[2.2rem]">
          Rápido, fácil y claro.
          <br />
          Sin volverte loco.
        </h2>
        <p className="mx-auto mt-3.5 max-w-[620px] text-base text-slate-500">
          Un solo panel para ver todas tus acreditaciones, sin importar cuántas faenas o plataformas tenga cada una.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-[1080px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_30px_80px_-20px_rgba(15,23,42,.2)]">
        <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="flex-1 rounded-md bg-white px-3 py-1 text-center text-[0.72rem] text-slate-400">
            🔒 acredittia.cl · Inicio
          </div>
        </div>

        <div className="grid min-h-[380px] bg-[#F8FAFC] md:grid-cols-[200px_1fr]">
          <aside className="hidden flex-col gap-1 border-r border-slate-800 bg-[#0F172A] p-3.5 md:flex">
            <div className="mb-2.5 flex items-center gap-2 border-b border-slate-700 pb-3">
              <LogoMark className="h-3.5 w-4" />
              <span className="text-xs font-bold text-white">
                ACREDIT<span className="text-sky-400">TIA</span>
              </span>
            </div>
            <div className="mb-2 flex items-center gap-2 rounded-[10px] border border-slate-700 bg-white/5 p-2">
              <div className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[#3D62F5] to-[#6B8FFF] text-[0.72rem] font-bold text-white">
                T
              </div>
              <div>
                <div className="text-[0.72rem] font-semibold text-slate-100">Tiex SpA</div>
                <div className="text-[0.6rem] text-slate-500">Administrador</div>
              </div>
            </div>
            {["Inicio", "Contratos", "Faenas", "Personal", "Equipos", "Alertas"].map((n, i) => (
              <div
                key={n}
                className={`rounded-lg px-2.5 py-2 text-[0.72rem] ${
                  i === 0 ? "bg-[#3D62F5]/20 font-semibold text-white" : "text-slate-400"
                }`}
              >
                {n}
              </div>
            ))}
          </aside>

          <div className="p-4 sm:p-5">
            <div className="mb-3.5">
              <div className="text-[0.88rem] font-bold text-[#0F172A]">¡Hola, Tiex!</div>
              <div className="text-[0.62rem] text-slate-500">Resumen de tu operación en todas las faenas</div>
            </div>
            <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {KPIS.map((k) => (
                <div key={k.label} className="rounded-[10px] border border-slate-200 bg-white p-2.5">
                  <div className="text-[0.55rem] text-slate-500">{k.label}</div>
                  <div className="text-base font-black text-[#0F172A]">{k.n}</div>
                </div>
              ))}
            </div>
            <div className="overflow-hidden rounded-[10px] border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-3 py-2.5 text-[0.72rem] font-bold text-[#0F172A]">
                Mis contratos <span className="font-normal text-slate-500">(6 activos)</span>
              </div>
              {ROWS.map((r) => (
                <div key={r.name} className="flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-2.5 last:border-0">
                  <div className="text-[0.75rem] font-semibold text-[#0F172A]">{r.name}</div>
                  <div className="flex items-center gap-3 text-[0.68rem]">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{r.st}</span>
                    <span className="font-bold text-emerald-600">{r.pct}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

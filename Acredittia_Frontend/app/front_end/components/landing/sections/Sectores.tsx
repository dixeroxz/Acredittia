import SecLabel from "../SecLabel";

const SECTORS = [
  {
    title: "MINERÍA",
    p: "Faenas de gran minería, mediana y exploración. Workmate, SIGA, Metacontratas y más.",
    bullets: ["Codelco, BHP, Antofagasta Minerals, Teck", "Workmate, SIGA, Metacontratas", "Requisitos de terreno: Pértiga, Radio, GPS"],
    img: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80",
    grad: "from-[#0F172A] to-[#1E3A8A]",
  },
  {
    title: "ENERGÍA",
    p: "Parques eólicos, plantas fotovoltaicas y proyectos renovable. Altura y riesgo eléctrico.",
    bullets: ["Nordex, Acciona, Enel Green Power, EDF", "Parques eólicos y plantas solares en Chile", "Trabajo en altura, riesgo eléctrico, ISO 45001"],
    img: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=800&q=80",
    grad: "from-[#0F2D1A] to-[#1a4a2a]",
  },
  {
    title: "CONSTRUCCIÓN",
    p: "Obras civiles, montajes industriales y construcción en proyectos mineros y energéticos.",
    bullets: ["Obras en faenas mineras y energía", "Alzahombres, grúas, maquinaria especializada", "Certificaciones, planes de emergencia, seguros"],
    img: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80",
    grad: "from-[#1a1000] to-[#2a1e00]",
  },
  {
    title: "AGROPECUARIO",
    p: "Faenas agrícolas, agroindustriales y ganaderas que exigen acreditación a contratistas.",
    bullets: ["Contratistas, transportistas y maquinaria", "Requisitos sanitarios e inocuidad", "Documentación de personal y equipos"],
    img: "https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80",
    grad: "from-[#1a2e0a] to-[#2f4a14]",
  },
  {
    title: "SALMONICULTURA",
    p: "Centros de cultivo, plantas de proceso y proveedores en el sur de Chile.",
    bullets: ["AquaChile, Camanchaca, Multiexport, Cermaq", "Pronexo, AQS, ProCheck", "Requisitos sanitarios y bioseguridad"],
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    grad: "from-[#062330] to-[#0a3d52]",
  },
  {
    title: "Y CUALQUIER OTRA FAENA",
    p: "Portuario, industrial, sanitario u otro rubro — mapeamos el flujo y lo automatizamos.",
    bullets: ["Nos adaptamos a tu plataforma actual", "Mapeamos requisitos y formularios propios", "Implementación a medida de tu rubro"],
    img: "",
    grad: "from-[#1E1B4B] to-[#3730A3]",
  },
];

export default function Sectores() {
  return (
    <section id="sectores" className="scroll-mt-24 bg-white px-[6%] py-16 sm:py-[72px]">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-12 text-center">
          <SecLabel>TODAS LAS INDUSTRIAS</SecLabel>
          <h2 className="font-display mt-3 text-[1.9rem] font-black text-[#0F172A] sm:text-[2.2rem]">
            Trabajamos con cualquier faena que necesite acreditar proveedores
          </h2>
          <p className="mx-auto mt-3 max-w-[640px] text-base text-slate-500">
            Agropecuario, salmonicultura, minería, energía, construcción o cualquier otro rubro — si tu faena exige
            documentos a sus proveedores, ACREDITTIA se adapta.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SECTORS.map((s) => (
            <article
              key={s.title}
              className="overflow-hidden rounded-[20px] border border-slate-200 bg-[#F8FAFF] transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(61,98,245,.12)]"
            >
              <div className={`relative h-[180px] overflow-hidden bg-gradient-to-br ${s.grad}`}>
                {s.img && (
                  <div className="absolute inset-0 bg-cover bg-center opacity-70" style={{ backgroundImage: `url('${s.img}')` }} />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-3.5 left-4.5 text-white">
                  <div className="font-display text-[1.3rem] font-black">{s.title}</div>
                </div>
              </div>
              <div className="p-5 sm:p-6">
                <p className="mb-4 text-[0.9rem] leading-relaxed text-slate-500">{s.p}</p>
                <div className="flex flex-col gap-1.5">
                  {s.bullets.map((b) => (
                    <div key={b} className="flex gap-2 text-[0.82rem] text-slate-500">
                      <span className="font-bold text-[#3D62F5]">→</span>
                      {b}
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

import SecLabel from "../SecLabel";

const CARDS = [
  { t: "Exámenes Ocupacionales", d: "Vigencia, firma del médico, datos del trabajador y legibilidad. Detecta vencidos o próximos a vencer.", bg: "bg-amber-100" },
  { t: "Revisiones Técnicas", d: "Vigencia, patente, firma y sello del taller. Verifica que corresponde al vehículo declarado.", bg: "bg-emerald-100" },
  { t: "Identidad y RUT", d: "Cruza el RUT del trabajador en todos los documentos y detecta inconsistencias al instante.", bg: "bg-violet-100" },
  { t: "Firmas y Sellos", d: "Detecta documentos sin firma o sello — una de las causas más frecuentes de rechazo en garita.", bg: "bg-red-100" },
  { t: "Certificados e Inducciones", d: "Vigencia, nombre del trabajador y faena correspondiente. Revisa que la inducción sea la correcta.", bg: "bg-blue-100" },
  { t: "Estándar de Equipos", d: "Verifica dispositivos de seguridad, revisiones periódicas y documentos del operador.", bg: "bg-orange-100" },
  { t: "Pólizas y Seguros", d: "Vigencia, montos mínimos y que el asegurado corresponda. Detecta cobertura insuficiente.", bg: "bg-green-50" },
  { t: "Documentos Ilegibles o Incompletos", d: "Detecta baja calidad, fotos torcidas, PDFs corruptos o páginas faltantes.", bg: "bg-slate-100" },
  { t: "Consistencia entre Documentos", d: "Si el nombre del carnet no calza con el del examen, o la patente no es la declarada — la IA lo cruza.", bg: "bg-[#3D62F5]/20", dark: true },
];

export default function FeatureGridIA() {
  return (
    <section className="bg-[#F8FAFF] px-[6%] py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-12 text-center">
          <SecLabel>UNA DE LAS FUNCIONES DE LA PLATAFORMA</SecLabel>
          <h2 className="font-display mt-3 text-[1.9rem] font-black text-[#0F172A] sm:text-[2.2rem]">
            Todos tus documentos revisados
            <br />
            con IA — al instante
          </h2>
          <p className="mx-auto mt-4 max-w-[660px] text-base text-slate-500">
            Porque integramos la faena al 100%, nuestra IA sabe exactamente qué revisar en cada documento — como un
            especialista interno de esa faena.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c) => (
            <div
              key={c.t}
              className={`flex gap-4 rounded-2xl border p-5 ${
                c.dark
                  ? "border-[#8BAAFF]/20 bg-gradient-to-br from-[#0F172A] to-[#1E3A5F]"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] ${c.bg}`}>
                <span className={`h-2 w-2 rounded-full ${c.dark ? "bg-[#8BAAFF]" : "bg-[#3D62F5]"}`} />
              </div>
              <div>
                <h4 className={`mb-1 text-[0.95rem] font-extrabold ${c.dark ? "text-slate-100" : "text-[#0F172A]"}`}>
                  {c.t}
                </h4>
                <p className={`m-0 text-[0.82rem] leading-relaxed ${c.dark ? "text-slate-400" : "text-slate-500"}`}>
                  {c.d}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

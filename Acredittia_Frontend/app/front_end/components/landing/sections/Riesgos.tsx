import SecLabel from "../SecLabel";

const RISKS = [
  {
    t: "Trabajador devuelto en garita",
    d: "Un examen vencido o un dato que no calza y tu personal vuelve sin entrar. ACREDITTIA detecta el problema antes de que llegue a garita.",
    img: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80",
  },
  {
    t: "Inicio de faena retrasado",
    d: "La carpeta de arranque rebota y el contrato no parte. La IA estructura tu carpeta al estándar exacto del mandante antes de enviarla.",
    img: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
  },
  {
    t: "Multas y no conformidades HSEC",
    d: "Documentación incompleta o vencida genera multas y paralizaciones. ACREDITTIA monitorea el 100% de los documentos activos, 24/7.",
    img: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
  },
  {
    t: "Departamento de acreditación sobrecargado",
    d: "Con 3 o 4 faenas activas, el equipo revisa carpetas en múltiples plataformas a mano. ACREDITTIA reduce hasta un 80% ese trabajo.",
    img: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80",
  },
];

export default function Riesgos() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#080E1C] to-[#0F172A] px-[6%] py-16 sm:py-20">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1600&q=80')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[rgba(8,14,28,.94)] to-[rgba(15,23,42,.92)]" />
      <div className="relative z-[1] mx-auto max-w-[1200px]">
        <div className="mb-12 text-center">
          <SecLabel className="text-[#8BAAFF]">RIESGOS</SecLabel>
          <h2 className="font-display mt-3 text-[1.9rem] font-black text-slate-100 sm:text-[2.2rem]">
            Una carpeta rechazada cuesta más
            <br />
            que una bien hecha desde el inicio.
          </h2>
          <p className="mx-auto mt-4 max-w-[620px] text-base text-slate-400">
            Los errores de acreditación detienen operaciones, generan multas y dañan la relación con el mandante. La IA
            los elimina antes de que ocurran.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {RISKS.map((r) => (
            <article key={r.t} className="overflow-hidden rounded-[18px] border border-[#8BAAFF]/15 bg-[rgba(30,58,95,.35)]">
              <div className="relative h-[150px]">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${r.img}')` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,14,28,.95)] via-[rgba(8,14,28,.25)] to-transparent" />
              </div>
              <div className="px-6 pb-6 pt-5">
                <h4 className="text-[1.05rem] font-extrabold text-slate-100">{r.t}</h4>
                <p className="mt-2 text-[0.88rem] leading-relaxed text-slate-400">{r.d}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

import SecLabel from "../SecLabel";

export default function AgentesIA() {
  return (
    <section
      id="agentes-ia"
      className="relative scroll-mt-24 overflow-hidden bg-gradient-to-br from-[#080E1C] to-[#0F172A] px-[6%] py-[84px]"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(37,211,102,.08),transparent_70%)]" />
      <div className="relative mx-auto max-w-[1180px]">
        <div className="mx-auto max-w-[760px] text-center">
          <SecLabel className="text-[#25D366]">NUESTRA VENTAJA · AGENTES IA</SecLabel>
          <h2 className="font-display mt-3.5 text-[1.9rem] font-black leading-snug text-slate-100 sm:text-[2.3rem]">
            Tu equipo ya no tiene que perseguir
            <br />
            a nadie. Los Agentes IA lo hacen.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            Cada trabajador tiene un <b className="text-slate-100">Agente Acreditador IA</b> asignado que lo contacta por{" "}
            <b className="text-slate-100">WhatsApp, correo y llamada</b> — para pedirle documentos, recordarle vencimientos
            y agendarle exámenes o cursos.
          </p>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          {[
            { t: "WhatsApp", c: "border-[#25D366]/30 bg-[#25D366]/12 text-[#25D366]", d: "bg-[#25D366]" },
            { t: "Correo", c: "border-[#3D62F5]/35 bg-[#3D62F5]/14 text-[#8BAAFF]", d: "bg-[#8BAAFF]" },
            { t: "Llamada", c: "border-amber-500/30 bg-amber-500/12 text-amber-300", d: "bg-amber-400" },
            { t: "Agenda exámenes y cursos", c: "border-[#8BAAFF]/25 bg-[#8BAAFF]/10 text-[#C7D6FF]", d: "" },
          ].map((p) => (
            <span key={p.t} className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[0.78rem] font-bold ${p.c}`}>
              {p.d && <span className={`agia-live-dot inline-block h-1.5 w-1.5 rounded-full ${p.d}`} />}
              {p.t}
            </span>
          ))}
        </div>

        <div className="mt-11 grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <div className="flex flex-col gap-4.5">
              {[
                { t: "Solicita documentos por WhatsApp y correo", d: "El agente escribe directo al trabajador y hace seguimiento hasta resolverlo.", bg: "bg-[#25D366]/15" },
                { t: "Recuerda vencimientos antes de que sean problema", d: "Exámenes, licencias y cursos se avisan con días de anticipación.", bg: "bg-amber-500/15" },
                { t: "Agenda exámenes y cursos por su cuenta", d: "Coordina la hora con el proveedor autorizado y se la propone al trabajador.", bg: "bg-[#8BAAFF]/18" },
                { t: "Llama cuando no hay respuesta", d: "Si no contesta mensaje ni correo, la IA insiste con una llamada.", bg: "bg-[#3D62F5]/18" },
              ].map((f) => (
                <div key={f.t} className="flex gap-3.5">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${f.bg}`}>
                    <span className="h-2 w-2 rounded-full bg-white/80" />
                  </div>
                  <div>
                    <b className="text-[0.95rem] text-slate-100">{f.t}</b>
                    <p className="mt-1 text-[0.85rem] leading-relaxed text-slate-400">{f.d}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex border-t border-white/10 pt-2">
              {[
                { n: "3", s: "canales por trabajador" },
                { n: "24/7", s: "agentes activos" },
                { n: "0", s: "llamadas manuales" },
              ].map((st, i) => (
                <div key={st.n} className={`flex-1 px-2 py-4 text-center ${i < 2 ? "border-r border-white/10" : ""}`}>
                  <b className="font-display block text-[1.7rem] font-black text-white">{st.n}</b>
                  <span className="mt-1 block text-[0.72rem] leading-snug text-slate-500">{st.s}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3.5 rounded-[18px] border border-[#8BAAFF]/14 bg-[#0B1220] p-4 shadow-[0_12px_32px_rgba(0,0,0,.3)]">
              <div className="mb-2.5 flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-wider text-slate-500">
                <span className="agia-live-dot h-1.5 w-1.5 rounded-full bg-[#25D366]" />
                Agentes trabajando ahora
              </div>
              {[
                ["WhatsApp · Rodrigo M. — recordatorio de examen enviado", "8s"],
                ["Llamada · Camila R. — agendando examen de altura", "22s"],
                ["Correo · Diego P. — solicitando licencia de conducir", "41s"],
              ].map(([t, s]) => (
                <div key={t} className="mb-1.5 flex items-center gap-2.5 rounded-xl border border-white/6 bg-white/[0.03] px-3 py-2 last:mb-0">
                  <span className="flex-1 text-[0.78rem] text-slate-200">{t}</span>
                  <span className="text-[0.68rem] text-slate-500">{s}</span>
                </div>
              ))}
            </div>
            <div className="rounded-[22px] border border-[#8BAAFF]/18 bg-[#0B1220] p-5 shadow-[0_24px_64px_rgba(0,0,0,.4)]">
              <div className="mb-4 flex items-center gap-2.5 border-b border-white/8 pb-3.5">
                <div className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#25D366] text-sm font-black text-[#04210F]">
                  AI
                </div>
                <div>
                  <div className="text-[0.9rem] font-extrabold text-slate-100">Agente Acreditador IA</div>
                  <div className="text-[0.72rem] font-bold text-[#25D366]">● Activo por WhatsApp</div>
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="max-w-[88%] rounded-[14px_14px_14px_4px] bg-slate-800 px-3.5 py-2.5 text-[0.82rem] leading-relaxed text-slate-200">
                  Hola Rodrigo, tu examen de altura vence en 5 días para Los Pelambres. ¿Ya tienes hora agendada?
                </div>
                <div className="max-w-[80%] self-end rounded-[14px_14px_4px_14px] bg-[#25D366] px-3.5 py-2.5 text-[0.82rem] font-semibold leading-relaxed text-[#04210F]">
                  Aún no, no había visto el mensaje
                </div>
                <div className="max-w-[88%] rounded-[14px_14px_14px_4px] bg-slate-800 px-3.5 py-2.5 text-[0.82rem] leading-relaxed text-slate-200">
                  Sin problema. Te dejo hora disponible en Mutual Los Andes mañana 9:00 AM. Si no confirmas hoy, te llamo.
                </div>
                <div className="max-w-[88%] rounded-[14px_14px_14px_4px] bg-slate-800 px-3.5 py-2.5 text-[0.82rem] leading-relaxed text-slate-200 opacity-75">
                  Documento recibido y validado. Contrato CT-45641 al día.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

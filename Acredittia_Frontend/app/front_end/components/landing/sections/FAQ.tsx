import SecLabel from "../SecLabel";

const FAQ_ITEMS = [
  {
    q: "¿Para qué tipo de empresa es ACREDITTIA?",
    a: "Para empresas proveedoras que trabajan en una o más faenas y necesitan gestionar acreditaciones de forma continua — especialmente con múltiples contratos activos al mismo tiempo.",
  },
  {
    q: "¿Cómo se integra ACREDITTIA a las plataformas de cada faena?",
    a: "Nos conectamos a SIGA, Workmate, Metacontratas, Webcontrol y otras. Gestionamos el ingreso desde adentro: subimos documentos, respondemos observaciones y actualizamos estados.",
  },
  {
    q: "¿En cuánto reduce ACREDITTIA el equipo de acreditación?",
    a: "Las empresas reducen hasta un 80% las horas-hombre. La IA revisa documentos, detecta errores, gestiona plataformas y monitorea vencimientos de forma autónoma.",
  },
  {
    q: "¿Puedo gestionar varias faenas al mismo tiempo?",
    a: "Sí. Puedes tener contratos en Los Pelambres, Candelaria y El Teniente a la vez, cada uno con su carpeta. El panel central te da visibilidad de todos.",
  },
  {
    q: "¿Qué pasa con los vencimientos una vez que ya estoy acreditado?",
    a: "ACREDITTIA monitorea 24/7 la vigencia de cada acreditación activa y te alerta con anticipación. No es un servicio puntual: es la herramienta con la que tu departamento opera permanentemente.",
  },
  {
    q: "¿Sirve para cualquier mandante o solo algunos?",
    a: "Estamos integrados a faenas de AMSA, Lundin Mining y Codelco, con más faenas incorporándose continuamente. Cada integración incluye estándares y requisitos específicos.",
  },
  {
    q: "¿Cuánto cuesta y cómo funciona el precio?",
    a: "Suscripción mensual fija. Gestiona todos los contratos, faenas, personas y equipos que necesites, sin cobro extra por proceso.",
  },
];

export default function FAQ() {
  return (
    <section className="bg-white px-[6%] py-16 sm:py-20">
      <div className="mx-auto max-w-[820px]">
        <div className="mb-12 text-center">
          <SecLabel>PREGUNTAS FRECUENTES</SecLabel>
          <h2 className="font-display mt-3 text-[1.9rem] font-black text-[#0F172A] sm:text-[2.2rem]">
            Todo lo que necesitas saber sobre ACREDITTIA
          </h2>
        </div>
        <div className="flex flex-col">
          {FAQ_ITEMS.map((item, i) => (
            <details key={item.q} className="group border-b border-slate-200" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-5 text-left text-base font-bold text-[#0F172A] [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="shrink-0 text-xl text-[#3D62F5] transition group-open:rotate-45">+</span>
              </summary>
              <p className="m-0 pb-5 pr-8 text-[0.92rem] leading-relaxed text-slate-500">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

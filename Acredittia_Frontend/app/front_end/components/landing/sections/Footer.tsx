"use client";

import Link from "next/link";
import LogoMark from "../LogoMark";

function scrollToId(id: string) {
  if (typeof document !== "undefined") {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }
}

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] px-[6%] py-14 text-slate-400">
      <div className="mx-auto max-w-[1100px]">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-white">
              <LogoMark className="h-6 w-7" />
              ACREDIT<span className="text-[#3D62F5]">TIA</span>
            </div>
            <p className="max-w-[320px] text-[0.88rem] leading-relaxed">
              La plataforma inteligente que conecta todas tus acreditaciones — minería, salmonicultura, energía,
              agropecuario, construcción y cualquier otro rubro — en un solo lugar.
            </p>
            <p className="mt-3 text-[0.8rem]">
              acredittia.contacto@gmail.com
              <br />
              www.acredittia.cl
            </p>
          </div>

          <div className="flex flex-col gap-2 text-[0.88rem]">
            <h4 className="mb-1 font-bold text-white">Plataforma</h4>
            <button type="button" className="text-left hover:text-[#8BAAFF]" onClick={() => scrollToId("sectores")}>
              Industrias
            </button>
            <Link href="/login" className="hover:text-[#8BAAFF]">
              Iniciar sesión
            </Link>
            <Link href="/login" className="hover:text-[#8BAAFF]">
              Registrar empresa
            </Link>
          </div>

          <div className="flex flex-col gap-2 text-[0.88rem]">
            <h4 className="mb-1 font-bold text-white">Sectores</h4>
            {["Gran Minería", "Salmonicultura", "Agropecuario", "Energía Solar", "Energía Eólica", "Construcción", "Otras industrias"].map(
              (s) => (
                <button key={s} type="button" className="text-left hover:text-[#8BAAFF]" onClick={() => scrollToId("sectores")}>
                  {s}
                </button>
              )
            )}
          </div>

          <div className="flex flex-col gap-2 text-[0.88rem]">
            <h4 className="mb-1 font-bold text-white">Empresa</h4>
            {["Sobre nosotros", "Contacto", "Términos de uso", "Privacidad"].map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-[0.8rem] sm:flex-row sm:justify-between">
          <span>© 2026 ACREDITTIA SpA · Todos los derechos reservados</span>
          <span>Hecho en Chile · IA + Acreditación Multi-industria</span>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";

export default function CTABanner() {
  return (
    <section className="cta-banner relative overflow-hidden px-[6%] py-16 text-center sm:py-20">
      <div className="relative z-[1] mx-auto max-w-[800px]">
        <h2 className="font-display text-[1.9rem] font-black leading-tight text-white sm:text-[2.4rem]">
          CENTRALIZA TODAS TUS FAENAS
          <br />
          EN UNA SOLA PLATAFORMA.
        </h2>
        <p className="mx-auto mt-4 max-w-[620px] text-base leading-relaxed text-white/75">
          La IA gestiona, valida y mantiene vigentes todas tus acreditaciones — mientras tu equipo se enfoca en lo que
          realmente importa.
        </p>
        <Link
          href="/login"
          className="mt-8 inline-flex rounded-full bg-white px-8 py-3.5 text-sm font-bold text-[#0F172A] shadow-[0_8px_30px_rgba(0,0,0,.2)] transition hover:bg-slate-100"
        >
          Solicitar acceso a ACREDITTIA →
        </Link>
      </div>
    </section>
  );
}

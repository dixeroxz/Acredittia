import Link from "next/link";
import SecLabel from "../SecLabel";

export default function VideoComo() {
  return (
    <section className="bg-[#F8FAFF] px-[6%] py-16 sm:py-20 text-center">
      <div className="mx-auto max-w-[960px]">
        <SecLabel>VE CÓMO FUNCIONA</SecLabel>
        <h2 className="font-display mt-3 text-[1.85rem] font-black text-[#0F172A] sm:text-[2rem]">
          Una plataforma construida
          <br />
          para cualquier industria
        </h2>
        <p className="mx-auto mt-4 max-w-[560px] text-base leading-relaxed text-slate-500">
          Integración completa con cada faena, IA que revisa tus documentos y visibilidad total de todos tus proyectos —
          desde un solo lugar.
        </p>

        <a
          href="https://www.youtube.com/watch?v=HTk2lt_wl0w"
          target="_blank"
          rel="noreferrer"
          className="group relative mt-9 block overflow-hidden rounded-[20px] border border-slate-200 bg-black shadow-[0_24px_64px_rgba(36,72,224,.18)]"
        >
          <div
            className="aspect-video w-full bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1400&q=80')",
            }}
          />
          <div className="absolute inset-0 bg-[#080E1C]/35" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-[84px] w-[84px] items-center justify-center rounded-full bg-white/96 shadow-[0_8px_30px_rgba(0,0,0,.45)] transition group-hover:scale-108">
              <svg width="28" height="32" viewBox="0 0 28 32" className="ml-1">
                <path d="M0 0 L28 16 L0 32 Z" fill="#3D62F5" />
              </svg>
            </div>
          </div>
        </a>

        <p className="mt-5 text-[0.85rem] text-slate-400">
          ¿Listo para integrar tu primera faena?{" "}
          <Link href="/login" className="font-bold text-[#3D62F5]">
            Solicitar acceso →
          </Link>
        </p>
      </div>
    </section>
  );
}

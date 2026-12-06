"use client";
import Link from "next/link";
import SecLabel from "../SecLabel";
import { COPY, type Lang } from "@/lib/landing-copy";

export default function WhoFor({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  return (
    <section id="who" className="scroll-mt-24 bg-white px-[6%] py-16 sm:py-20">
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-11 text-center">
          <SecLabel>{t.whoLabel}</SecLabel>
          <h2 className="font-display mx-auto mt-3 max-w-[720px] text-[1.85rem] font-black leading-tight text-[#0F172A] sm:text-[2.1rem]">{t.whoH2}</h2>
          <p className="mx-auto mt-3.5 max-w-[680px] text-base text-slate-500">{t.whoP}</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { tag: t.faenaTag, title: t.faenaTitle, bullets: t.faenaBullets, img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80", tagCls: "bg-[#3D62F5]/10 text-[#0F172A]" },
            { tag: t.provTag, title: t.provTitle, bullets: t.provBullets, img: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80", tagCls: "bg-emerald-500/10 text-emerald-700" },
          ].map((card) => (
            <article key={card.tag} className="overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,.04)]">
              <div className="relative h-[180px] bg-cover bg-center" style={{ backgroundImage: `url('${card.img}')` }}>
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(10,16,32,.75)] to-transparent" />
              </div>
              <div className="px-7 pb-7 pt-6">
                <span className={`mb-3 inline-block rounded-full px-2.5 py-1 text-[0.68rem] font-extrabold tracking-wide ${card.tagCls}`}>{card.tag}</span>
                <h3 className="font-display mb-4 text-[1.22rem] font-black leading-snug text-[#0F172A]">{card.title}</h3>
                <ul className="flex flex-col gap-2.5">
                  {card.bullets.map((b) => (
                    <li key={b} className="flex gap-2.5 text-[0.88rem] leading-relaxed text-slate-500">
                      <span className="shrink-0 font-bold text-[#3D62F5]">→</span>{b}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/login" className="inline-flex rounded-full bg-[#3D62F5] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(61,98,245,.35)] hover:bg-[#2448E0]">{t.navCta}</Link>
        </div>
      </div>
    </section>
  );
}

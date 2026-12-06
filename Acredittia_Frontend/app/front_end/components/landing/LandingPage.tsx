"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { COPY, FAENAS, HERO_SLIDES, type Lang } from "@/lib/landing-copy";
import { currentUser } from "@/lib/api";
import LogoMark from "./LogoMark";
import SofiaAvatar from "./SofiaAvatar";
import {
  WhoFor,
  FaenasScroll,
  VigiaPanel,
  OrbitIntegracion,
  AgentesIA,
  FlujoVivo,
  RedAutorizada,
  VideoComo,
  PlataformaPreview,
  HubEcosistema,
  StatsBand,
  DocIA,
  FeatureGridIA,
  Riesgos,
  DiffFeatures,
  Problema,
  Comparativa,
  Sectores,
  IADark,
  TiposEquipos,
  Diferenciador,
  QuienAyudamos,
  MapaGlobal,
  ExcelMigracion,
  FAQ,
  CTABanner,
  Footer,
} from "./sections";

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function LandingPage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("es");
  const [navAbierto, setNavAbierto] = useState(false);
  const [slide, setSlide] = useState(0);
  const [faena, setFaena] = useState("");
  const [tipo, setTipo] = useState("");
  const t = COPY[lang];

  useEffect(() => {
    const u = currentUser();
    if (u) router.replace(u.role === "admin" ? "/admin" : "/dashboard");
  }, [router]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlide((s) => (s + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  const descParts = useMemo(() => {
    const accent = t.heroDescAccent;
    const i = t.heroDesc.indexOf(accent);
    if (i < 0) return { before: t.heroDesc, accent: "", after: "" };
    return {
      before: t.heroDesc.slice(0, i),
      accent,
      after: t.heroDesc.slice(i + accent.length),
    };
  }, [t]);

  const goApp = () => {
    const q = new URLSearchParams();
    if (faena) q.set("faena", faena);
    if (tipo) q.set("tipo", tipo);
    const qs = q.toString();
    router.push(qs ? `/login?${qs}` : "/login");
  };

  return (
    <div className="landing-root min-h-screen bg-white text-[#0F172A]">
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/97 shadow-[0_1px_4px_rgba(15,23,42,.06)] backdrop-blur-md">
        <div className="flex items-center justify-between px-[6%] py-3.5">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <LogoMark />
          <span className="font-display text-lg font-bold tracking-tight text-[#0F172A]">
            ACREDIT<span className="text-[#3D62F5]">TIA</span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 text-sm font-semibold text-slate-500 md:flex">
          <button type="button" className="hover:text-[#3D62F5]" onClick={() => scrollToId("agentes-ia")}>
            {t.navAgentes}
          </button>
          <button type="button" className="hover:text-[#3D62F5]" onClick={() => scrollToId("red-autorizada")}>
            {t.navRed}
          </button>
          <button type="button" className="hover:text-[#3D62F5]" onClick={() => scrollToId("sectores")}>
            {t.navSectores}
          </button>
          <button type="button" className="hover:text-[#3D62F5]" onClick={() => scrollToId("plataforma")}>
            {t.navPlataforma}
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-0.5 rounded-full border border-[#3D62F5]/20 bg-[#3D62F5]/5 p-0.5 sm:flex">
            <button
              type="button"
              onClick={() => setLang("es")}
              className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${
                lang === "es" ? "bg-[#3D62F5] text-white" : "text-slate-500"
              }`}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${
                lang === "en" ? "bg-[#3D62F5] text-white" : "text-slate-500"
              }`}
            >
              EN
            </button>
          </div>
          <Link
            href="/login"
            className="hidden rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
          >
            {t.navLogin}
          </Link>
          <Link
            href="/login"
            className="rounded-full bg-[#3D62F5] px-4 py-2 text-sm font-bold text-white shadow-[0_8px_24px_rgba(61,98,245,.35)] transition hover:bg-[#2448E0]"
          >
            {t.navCta}
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-lg text-slate-700 md:hidden"
            aria-label={navAbierto ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={navAbierto}
            onClick={() => setNavAbierto((v) => !v)}
          >
            {navAbierto ? "✕" : "☰"}
          </button>
        </div>
        </div>
        {navAbierto && (
          <div className="flex flex-col gap-1 border-t border-slate-100 px-[6%] py-3 md:hidden">
            {(
              [
                ["agentes-ia", t.navAgentes],
                ["red-autorizada", t.navRed],
                ["sectores", t.navSectores],
                ["plataforma", t.navPlataforma],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="rounded-lg px-2 py-2.5 text-left text-sm font-semibold text-slate-600 hover:bg-slate-50"
                onClick={() => {
                  setNavAbierto(false);
                  scrollToId(id);
                }}
              >
                {label}
              </button>
            ))}
            <div className="mt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang("es")}
                className={`rounded-full px-3 py-1 text-xs font-bold ${lang === "es" ? "bg-[#3D62F5] text-white" : "text-slate-500"}`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-full px-3 py-1 text-xs font-bold ${lang === "en" ? "bg-[#3D62F5] text-white" : "text-slate-500"}`}
              >
                EN
              </button>
              <Link
                href="/login"
                className="ml-auto text-sm font-semibold text-[#3D62F5]"
                onClick={() => setNavAbierto(false)}
              >
                {t.navLogin}
              </Link>
            </div>
          </div>
        )}
      </nav>

      <header className="landing-hero relative overflow-hidden px-[6%] pb-20 pt-[90px] text-center text-white">
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          {HERO_SLIDES.map((s, i) => (
            <div
              key={s.url}
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-[2000ms] ${
                i === slide ? "opacity-100" : "opacity-0"
              }`}
              style={{ backgroundImage: `url('${s.url}')` }}
            />
          ))}
        </div>
        <div className="landing-hero-overlay absolute inset-0 z-[1]" />

        <div className="relative z-[2] mx-auto max-w-[900px]">
          <span className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#3D62F5]/40 bg-[#3D62F5]/20 px-4 py-1.5 text-[0.78rem] font-bold uppercase tracking-[0.1em] text-[#8BAAFF]">
            {t.heroTag}
          </span>

          <h1 className="font-display mb-5 text-[2.4rem] font-black leading-[1.04] tracking-[-0.02em] sm:text-[3.2rem] lg:text-[3.8rem]">
            {t.heroH1a}
            <br />
            <span className="text-[#3D62F5]">{t.heroH1b}</span>
          </h1>

          <p className="mx-auto mb-9 max-w-[620px] text-[1.05rem] leading-relaxed text-slate-400 sm:text-[1.12rem]">
            {descParts.before}
            <b className="text-[#25D366]">{descParts.accent}</b>
            {descParts.after}
          </p>

          <div className="landing-search mx-auto mb-11 flex max-w-[860px] flex-col gap-2 rounded-[18px] bg-white p-2.5 shadow-[0_20px_60px_rgba(0,0,0,.35)] sm:flex-row sm:items-stretch sm:gap-0">
            <label className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1.5 rounded-xl px-3 py-3 sm:px-[18px] sm:py-3.5">
              <span className="text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#3D62F5]">{t.lbl1}</span>
              <select
                className="landing-select w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[0.95rem] font-semibold text-[#0F172A] outline-none"
                value={faena}
                onChange={(e) => setFaena(e.target.value)}
              >
                <option value="">{t.selFaena}</option>
                {FAENAS.map((g) => (
                  <optgroup key={g.group} label={g.group}>
                    {g.items.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <div className="mx-2.5 hidden w-px self-stretch bg-slate-200 sm:block" />

            <label className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1.5 rounded-xl px-3 py-3 sm:px-[18px] sm:py-3.5">
              <span className="text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#3D62F5]">{t.lbl2}</span>
              <select
                className="landing-select w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[0.95rem] font-semibold text-[#0F172A] outline-none"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
              >
                <option value="">{t.tipo0}</option>
                <option value="personal">{t.tipo1}</option>
                <option value="equipo">{t.tipo2}</option>
                <option value="empresa">{t.tipo3}</option>
                <option value="todo">{t.tipo4}</option>
              </select>
            </label>

            <button
              type="button"
              onClick={goApp}
              className="mt-1 shrink-0 rounded-xl bg-[#3D62F5] px-7 py-4 text-[0.95rem] font-bold text-white transition hover:bg-[#2448E0] sm:mt-0"
            >
              {t.heroBtn}
            </button>
          </div>

          <div className="relative z-[2] mx-auto flex max-w-[780px] flex-wrap justify-center">
            {[
              { n: "9", s: t.stat1 },
              { n: "100%", s: t.stat2 },
              { n: "-80%", s: t.stat3 },
              { n: "24/7", s: t.stat4 },
            ].map((st, i) => (
              <div
                key={st.n}
                className={`flex-1 basis-[140px] px-2.5 py-5 text-center ${
                  i < 3 ? "sm:border-r sm:border-white/10" : ""
                }`}
              >
                <b className="font-display block text-[1.7rem] font-black leading-none text-white sm:text-[2.1rem]">
                  {st.n}
                </b>
                <span className="mt-1 block text-[0.78rem] text-slate-500">{st.s}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="landing-sofia absolute right-[4%] top-[140px] z-[5] hidden max-w-[230px] flex-col items-end gap-2.5 xl:flex">
          <div className="rounded-2xl rounded-br-sm bg-white px-4 py-3.5 text-left shadow-[0_20px_50px_rgba(0,0,0,.4)]">
            <div className="mb-1.5 flex items-center gap-1.5 text-[0.72rem] font-extrabold text-[#3D62F5]">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {t.sofiaName}
            </div>
            <p className="text-[0.85rem] leading-snug text-slate-800">{t.sofiaTxt}</p>
          </div>
          <div className="h-[68px] w-[68px] overflow-hidden rounded-full border-[3px] border-white bg-[#FDE9D2] shadow-[0_12px_28px_rgba(0,0,0,.45)]">
            <SofiaAvatar />
          </div>
        </div>

        <div className="absolute bottom-7 left-[6%] z-[3] hidden rounded-full bg-black/30 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur sm:block">
          {HERO_SLIDES[slide]?.label}
        </div>
        <div className="absolute bottom-7 right-7 z-[3] flex items-center gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={() => setSlide(i)}
              className={`h-2 rounded-full transition-all ${
                i === slide ? "w-6 bg-white" : "w-2 bg-white/35 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </header>

      <WhoFor lang={lang} />
      <FaenasScroll />
      <VigiaPanel />
      <OrbitIntegracion />
      <AgentesIA />
      <FlujoVivo />
      <RedAutorizada />
      <VideoComo />
      <PlataformaPreview />
      <HubEcosistema />
      <StatsBand />
      <DocIA />
      <FeatureGridIA />
      <Riesgos />
      <DiffFeatures />
      <Problema />
      <Comparativa />
      <Sectores />
      <IADark />
      <TiposEquipos />
      <Diferenciador />
      <QuienAyudamos />
      <MapaGlobal />
      <ExcelMigracion />
      <FAQ />
      <CTABanner />
      <Footer />
    </div>
  );
}

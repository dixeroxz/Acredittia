"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import * as Api from "@/lib/cliente";

type NavItem = {
  href: string;
  icono: string;
  nombre: string;
  adminOnly?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", icono: "🛡️", nombre: "Admin", adminOnly: true },
  { href: "/usuarios", icono: "👥", nombre: "Usuarios", adminOnly: true },
  { href: "/sistemas", icono: "📡", nombre: "Sistemas y procesos", adminOnly: true },
  { href: "/indicadores", icono: "📊", nombre: "Indicadores", adminOnly: true },
  { href: "/dashboard", icono: "🏠", nombre: "Inicio" },
  { href: "/contratos", icono: "📋", nombre: "Contratos" },
  { href: "/faenas", icono: "🏔️", nombre: "Faenas" },
  { href: "/mandantes", icono: "🏢", nombre: "Mandantes" },
  { href: "/cargos", icono: "🪪", nombre: "Cargos" },
  { href: "/requisitos", icono: "📑", nombre: "Requisitos" },
  { href: "/plantillas", icono: "📐", nombre: "Plantillas" },
  { href: "/personal", icono: "👥", nombre: "Personal" },
  { href: "/equipos", icono: "🚛", nombre: "Equipos" },
  { href: "/reportes", icono: "📊", nombre: "Reportes" },
  { href: "/alertas", icono: "🔔", nombre: "Alertas" },
  { href: "/laboral", icono: "📑", nombre: "Laboral" },
  { href: "/calendario", icono: "📅", nombre: "Calendario" },
  { href: "/integraciones", icono: "🔌", nombre: "Integraciones" },
];

function LogoMark() {
  return (
    <svg className="h-6 w-[26px] shrink-0" viewBox="0 0 100 92" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <defs>
        <linearGradient id="sideLogo1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e3ad74" />
          <stop offset=".5" stopColor="#c98a4b" />
          <stop offset="1" stopColor="#8f5223" />
        </linearGradient>
        <linearGradient id="sideLogo2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2cda0" />
          <stop offset="1" stopColor="#b06a30" />
        </linearGradient>
      </defs>
      <path d="M50 6 L92 80 L66 80 L50 42 L34 80 L8 80 Z" fill="url(#sideLogo1)" />
      <path d="M50 6 L66 36 L50 44 Z" fill="url(#sideLogo2)" />
      <path d="M50 6 L92 80 L80 80 L50 24 Z" fill="#6e3e18" opacity=".22" />
    </svg>
  );
}

/** En escritorio aparece al expandir la barra. En el cajón móvil va siempre visible. */
function Label({ children, visible = false }: { children: ReactNode; visible?: boolean }) {
  return (
    <span
      className={`min-w-0 flex-1 truncate text-sm font-medium ${
        visible
          ? "opacity-100"
          : "opacity-0 transition-opacity duration-200 ease-out group-hover/side:opacity-100"
      }`}
    >
      {children}
    </span>
  );
}

function navItemClass(active: boolean) {
  return [
    "relative flex h-11 w-full items-center gap-3 rounded-[10px] px-[14px] text-[1.2rem] transition",
    active
      ? "bg-[#3D62F5] text-white"
      : "text-white/55 hover:bg-white/10 hover:text-white",
  ].join(" ");
}

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();
  const [noLeidas, setNoLeidas] = useState(0);
  const [menuMovil, setMenuMovil] = useState(false);
  const user = typeof window !== "undefined" ? Api.currentUser() : null;
  const esAdmin = user?.role === "admin";
  const impersonando =
    typeof window !== "undefined" ? sessionStorage.getItem("impersonar_nombre") : null;

  const iniciales = (user?.nombre ?? user?.email ?? "A").charAt(0).toUpperCase();
  const nombreUser = user?.nombre ?? user?.email ?? "Usuario";
  const rolLabel = esAdmin
    ? "Administrador"
    : user?.contrato?.nombre ?? user?.company?.nombre ?? "Usuario";
  useEffect(() => {
    if (esAdmin && !impersonando) return;
    Api.alertas
      .resumen()
      .then((r) => setNoLeidas(r.no_leidas))
      .catch(() => {});
  }, [path, esAdmin, impersonando]);

  useEffect(() => {
    setMenuMovil(false);
  }, [path]);

  const salir = async () => {
    const refresh = Api.refreshToken();
    if (refresh) await Api.auth.logout(refresh).catch(() => {});
    Api.clearSession();
    sessionStorage.clear();
    router.push("/login");
  };

  // Admin puro → Admin + Usuarios + Sistemas + Indicadores.
  // Impersonando → solo vistas de empresa (Inicio, Contratos, …).
  const items = NAV_ITEMS.filter((item) => {
    if (item.adminOnly) return esAdmin && !impersonando;
    if (esAdmin && !impersonando) return false;
    return true;
  });

  return (
    <>
      {/* Ancho fijo colapsado: el expand se superpone sin mover el layout */}
      <div className="w-[76px] shrink-0 max-md:hidden" aria-hidden />

      <aside
        className="group/side fixed left-0 top-0 z-40 flex h-screen w-[76px] flex-col overflow-hidden bg-[#0F172A] py-4 shadow-xl transition-[width] duration-200 ease-out hover:w-[220px] max-md:hidden"
      >
        {/* Logo */}
        <div className="mb-4 flex h-10 items-center gap-3 overflow-hidden px-[25px] text-white">
          <LogoMark />
          <div className="overflow-hidden whitespace-nowrap opacity-0 transition-opacity duration-200 ease-out group-hover/side:opacity-100">
            <div className="text-sm font-extrabold tracking-wide">
              ACREDIT<span className="text-[#3D62F5]">TIA</span>
            </div>
            <div className="text-[10px] font-medium text-white/50">Acreditación</div>
          </div>
        </div>

        {/* Usuario */}
        <div
          className="mb-2 flex items-center gap-3 overflow-hidden px-[22px]"
          title={`${nombreUser} · ${rolLabel}`}
        >
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#3D62F5] to-[#6B8FFF] text-[0.76rem] font-bold text-white">
            {iniciales}
          </div>
          <div className="min-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-opacity duration-200 ease-out group-hover/side:opacity-100">
            <div className="truncate text-sm font-semibold text-white">{nombreUser}</div>
            <div className="truncate text-[11px] text-white/50">{rolLabel}</div>
          </div>
        </div>

        {impersonando && (
          <button
            type="button"
            title={`Viendo como ${impersonando} — clic para salir`}
            onClick={() => {
              sessionStorage.clear();
              router.push("/admin");
            }}
            className="mx-3 mb-2 flex h-9 items-center gap-2 overflow-hidden rounded-[10px] bg-amber-500/90 px-3 text-sm text-white"
          >
            <span className="shrink-0">👁</span>
            <Label>Viendo como {impersonando}</Label>
          </button>
        )}

        {/* Navegación */}
        <nav className="mt-2 flex w-full flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden px-3 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((item) => {
            // /admin solo exacto: no marcar activo en otras rutas admin.
            const active =
              item.href === "/admin"
                ? path === "/admin"
                : path === item.href || path.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.nombre}
                className={navItemClass(active)}
                aria-current={active ? "page" : undefined}
              >
                <span className="relative grid w-5 shrink-0 place-items-center" aria-hidden>
                  {item.icono}
                  {item.href === "/alertas" && noLeidas > 0 && (
                    <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-amber-500 px-1 text-[0.55rem] font-bold text-white group-hover/side:hidden">
                      {noLeidas > 9 ? "9+" : noLeidas}
                    </span>
                  )}
                </span>
                <Label>{item.nombre}</Label>
                {item.href === "/alertas" && noLeidas > 0 && (
                  <span className="ml-auto hidden rounded-full bg-amber-500 px-1.5 py-0.5 text-[0.65rem] font-bold text-white group-hover/side:inline-block">
                    {noLeidas > 9 ? "9+" : noLeidas}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Pie: Configuración → Ayuda → Cerrar sesión */}
        <div className="mt-2 flex w-full flex-col gap-1 border-t border-white/12 px-3 pt-2.5">
          {!(esAdmin && !impersonando) && (
            <Link
              href="/configuracion"
              title="Configuración"
              className={navItemClass(
                path === "/configuracion" || path.startsWith("/configuracion/"),
              )}
              aria-current={
                path === "/configuracion" || path.startsWith("/configuracion/")
                  ? "page"
                  : undefined
              }
            >
              <span className="grid w-5 shrink-0 place-items-center" aria-hidden>
                ⚙️
              </span>
              <Label>Configuración</Label>
            </Link>
          )}
          <button
            type="button"
            title="Ayuda"
            onClick={() => window.alert("Centro de ayuda — próximamente")}
            className={navItemClass(false)}
          >
            <span className="grid w-5 shrink-0 place-items-center" aria-hidden>❓</span>
            <Label>Ayuda</Label>
          </button>
          <button
            type="button"
            title="Cerrar sesión"
            onClick={salir}
            className="relative flex h-11 w-full items-center gap-3 rounded-[10px] px-[14px] text-[1.2rem] text-red-400 transition hover:bg-red-500/15 hover:text-red-300"
          >
            <span className="grid w-5 shrink-0 place-items-center" aria-hidden>🚪</span>
            <Label>Cerrar sesión</Label>
          </button>
        </div>
      </aside>

      <button
        type="button"
        className="fixed left-3 top-3.5 z-50 grid h-11 w-11 place-items-center rounded-xl border border-slate-200 bg-white text-lg text-slate-700 shadow-sm md:hidden"
        aria-label="Abrir menú"
        aria-expanded={menuMovil}
        onClick={() => setMenuMovil(true)}
      >
        ☰
      </button>

      {menuMovil && (
        <div className="fixed inset-0 z-[70] md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/60"
            aria-label="Cerrar menú"
            onClick={() => setMenuMovil(false)}
          />
          <aside className="relative flex h-full w-[min(280px,88vw)] flex-col bg-[#0F172A] py-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between px-4 text-white">
              <div className="flex items-center gap-3">
                <LogoMark />
                <div>
                  <div className="text-sm font-extrabold tracking-wide">
                    ACREDIT<span className="text-[#3D62F5]">TIA</span>
                  </div>
                  <div className="text-[10px] font-medium text-white/50">Acreditación</div>
                </div>
              </div>
              <button
                type="button"
                className="grid h-9 w-9 place-items-center rounded-lg text-white/70 hover:bg-white/10"
                aria-label="Cerrar menú"
                onClick={() => setMenuMovil(false)}
              >
                ✕
              </button>
            </div>

            <div className="mb-2 flex items-center gap-3 px-4">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#3D62F5] to-[#6B8FFF] text-[0.76rem] font-bold text-white">
                {iniciales}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-white">{nombreUser}</div>
                <div className="truncate text-[11px] text-white/50">{rolLabel}</div>
              </div>
            </div>

            <nav className="mt-2 flex flex-1 flex-col gap-1 overflow-y-auto px-3">
              {items.map((item) => {
                const active =
                  item.href === "/admin"
                    ? path === "/admin"
                    : path === item.href || path.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={navItemClass(active)}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuMovil(false)}
                  >
                    <span className="grid w-5 shrink-0 place-items-center" aria-hidden>
                      {item.icono}
                    </span>
                    <Label visible>{item.nombre}</Label>
                    {item.href === "/alertas" && noLeidas > 0 && (
                      <span className="ml-auto rounded-full bg-amber-500 px-1.5 py-0.5 text-[0.65rem] font-bold text-white">
                        {noLeidas > 9 ? "9+" : noLeidas}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-2 flex flex-col gap-1 border-t border-white/12 px-3 pt-2.5">
              {!(esAdmin && !impersonando) && (
                <Link
                  href="/configuracion"
                  className={navItemClass(
                    path === "/configuracion" || path.startsWith("/configuracion/"),
                  )}
                  onClick={() => setMenuMovil(false)}
                >
                  <span className="grid w-5 shrink-0 place-items-center" aria-hidden>⚙️</span>
                  <Label visible>Configuración</Label>
                </Link>
              )}
              <button
                type="button"
                onClick={() => window.alert("Centro de ayuda — próximamente")}
                className={navItemClass(false)}
              >
                <span className="grid w-5 shrink-0 place-items-center" aria-hidden>❓</span>
                <Label visible>Ayuda</Label>
              </button>
              <button
                type="button"
                onClick={salir}
                className="relative flex h-11 w-full items-center gap-3 rounded-[10px] px-[14px] text-[1.2rem] text-red-400 transition hover:bg-red-500/15 hover:text-red-300"
              >
                <span className="grid w-5 shrink-0 place-items-center" aria-hidden>🚪</span>
                <Label visible>Cerrar sesión</Label>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

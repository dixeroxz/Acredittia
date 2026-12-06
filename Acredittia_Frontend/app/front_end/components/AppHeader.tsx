"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import * as Api from "@/lib/cliente";

/** Títulos del shell (mockup index.html HEADERS). */
const PAGE_META: Record<string, { titulo: string; sub: string }> = {
  "/dashboard": {
    titulo: "Inicio",
    sub: "Resumen de acreditación y cumplimiento de tus contratos.",
  },
  "/usuarios": {
    titulo: "Usuarios de la plataforma",
    sub: "Consola interna · Cantidades por plan, actividad y distribución por cliente.",
  },
  "/sistemas": {
    titulo: "Sistemas y procesos críticos",
    sub: "Consola interna · Disponibilidad, jobs programados e incidentes.",
  },
  "/indicadores": {
    titulo: "Indicadores de negocio",
    sub: "Consola interna · Crecimiento, retención y salud comercial.",
  },
  "/contratos": {
    titulo: "Contratos",
    sub: "Administra todos los contratos de tu empresa en sus diferentes faenas.",
  },
  "/faenas": {
    titulo: "Faenas",
    sub: "Faenas y mandantes donde operas.",
  },
  "/mandantes": {
    titulo: "Mandantes",
    sub: "Empresas mandantes y grupos mineros que administran tus faenas.",
  },
  "/cargos": {
    titulo: "Cargos",
    sub: "Catálogo de cargos operativos y sus requisitos documentales.",
  },
  "/requisitos": {
    titulo: "Requisitos",
    sub: "Gestiona los requisitos exigidos en contratos y faenas.",
  },
  "/plantillas": {
    titulo: "Plantillas",
    sub: "Plantillas de requisitos por empresa, personal, equipo y conductores.",
  },
  "/personal": {
    titulo: "Personas",
    sub: "Todo tu personal en proceso de acreditación.",
  },
  "/equipos": {
    titulo: "Equipos",
    sub: "Toda tu flota en proceso de acreditación, agrupada por patente.",
  },
  "/reportes": {
    titulo: "Reportes",
    sub: "Indicadores y exportables de cumplimiento.",
  },
  "/alertas": {
    titulo: "Alertas",
    sub: "Monitorea y gestiona las alertas críticas de tus proyectos.",
  },
  "/laboral": {
    titulo: "Control laboral",
    sub: "Períodos, carga documental, auditoría y cierre de certificación laboral.",
  },
  "/calendario": {
    titulo: "Calendario",
    sub: "Visualiza vencimientos y eventos importantes.",
  },
  "/integraciones": {
    titulo: "Integraciones",
    sub: "Conecta ACREDITTIA con otras plataformas y herramientas.",
  },
  "/configuracion": {
    titulo: "Configuración",
    sub: "Preferencias de tu cuenta y empresa.",
  },
};

function metaPara(path: string) {
  if (PAGE_META[path]) return PAGE_META[path];
  const base = Object.keys(PAGE_META).find((k) => path.startsWith(`${k}/`));
  if (base) return PAGE_META[base];
  return { titulo: "ACREDITTIA", sub: "" };
}

type Tone = "light" | "dark";

/**
 * Ayuda + campana + chip de usuario.
 * `dark` se usa dentro del hero del panel admin.
 */
export function HeaderUserChrome({ tone = "light" }: { tone?: Tone }) {
  const path = usePathname();
  const router = useRouter();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [noLeidas, setNoLeidas] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  const user = typeof window !== "undefined" ? Api.currentUser() : null;
  const esAdmin = user?.role === "admin";
  const impersonando =
    typeof window !== "undefined" ? sessionStorage.getItem("impersonar_nombre") : null;

  const iniciales = (user?.nombre ?? user?.email ?? "A").charAt(0).toUpperCase();
  const linea1 = user?.email ?? user?.nombre ?? "Usuario";
  const linea2 = esAdmin
    ? "Administrador · ACREDITTIA"
    : impersonando
      ? `Viendo como ${impersonando}`
      : user?.contrato?.nombre
        ? `Contrato · ${user.contrato.nombre}`
        : user?.company?.nombre
          ? user.company.nombre
          : "Usuario";

  const dark = tone === "dark";

  useEffect(() => {
    if (esAdmin && !impersonando) {
      setNoLeidas(0);
      return;
    }
    Api.alertas
      .resumen()
      .then((r) => setNoLeidas(r.no_leidas))
      .catch(() => {});
  }, [path, esAdmin, impersonando]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuAbierto(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const salir = async () => {
    const refresh = Api.refreshToken();
    if (refresh) await Api.auth.logout(refresh).catch(() => {});
    Api.clearSession();
    sessionStorage.clear();
    router.push("/login");
  };

  const icoBtn = dark
    ? "grid h-[42px] w-[42px] place-items-center rounded-xl border border-white/15 bg-white/5 text-[0.95rem] font-bold text-slate-300 transition hover:border-[#3D62F5] hover:bg-white/10 hover:text-white"
    : "grid h-[42px] w-[42px] place-items-center rounded-xl border border-slate-200 bg-white text-[0.95rem] font-bold text-slate-500 transition hover:border-[#3D62F5] hover:text-[#3D62F5]";

  const chipBtn = dark
    ? "flex items-center gap-2.5 rounded-xl py-0.5 pl-0.5 pr-1 text-left transition hover:bg-white/5"
    : "flex items-center gap-2.5 rounded-xl py-0.5 pl-0.5 pr-1 text-left transition hover:bg-slate-50";

  return (
    <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-3.5">
      <button
        type="button"
        title="Centro de ayuda"
        onClick={() => window.alert("Centro de ayuda — próximamente")}
        className={icoBtn}
      >
        ?
      </button>

      <Link
        href="/alertas"
        title={noLeidas > 0 ? `${noLeidas} alertas sin leer` : "Alertas"}
        className={`${icoBtn} relative text-[1.1rem]`}
      >
        <span aria-hidden>🔔</span>
        <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full border-2 border-[#0F172A] bg-[#3D62F5]" />
      </Link>

      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuAbierto((v) => !v)}
          className={chipBtn}
          aria-expanded={menuAbierto}
          aria-haspopup="menu"
        >
          <div className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#3D62F5] to-[#6B8FFF] text-sm font-bold text-white">
            {iniciales}
          </div>
          <div className="hidden min-w-0 sm:block">
            <div
              className={`truncate text-[0.92rem] font-bold leading-tight ${
                dark ? "text-white" : "text-slate-900"
              }`}
            >
              {linea1}
            </div>
            <div className={`truncate text-[0.78rem] ${dark ? "text-slate-400" : "text-slate-500"}`}>
              {linea2}
            </div>
          </div>
          <span className={`hidden sm:inline ${dark ? "text-slate-500" : "text-slate-400"}`} aria-hidden>
            ⌄
          </span>
        </button>

        {menuAbierto && (
          <div
            role="menu"
            className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
          >
            {esAdmin && (
              <Link
                href="/admin"
                role="menuitem"
                className="block px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => setMenuAbierto(false)}
              >
                Panel admin
              </Link>
            )}
            {impersonando && (
              <button
                type="button"
                role="menuitem"
                className="block w-full px-3.5 py-2 text-left text-sm text-amber-700 hover:bg-amber-50"
                onClick={() => {
                  sessionStorage.clear();
                  setMenuAbierto(false);
                  router.push("/admin");
                }}
              >
                Salir de impersonación
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              className="block w-full px-3.5 py-2 text-left text-sm text-red-600 hover:bg-red-50"
              onClick={salir}
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AppHeader() {
  const path = usePathname();
  // En admin el chrome vive dentro del hero oscuro — sin franja blanca.
  if (path === "/admin" || path.startsWith("/admin/")) return null;

  let meta = metaPara(path);
  // Inicio: saludo personalizado como en el HTML antiguo.
  if (path === "/dashboard") {
    const user = typeof window !== "undefined" ? Api.currentUser() : null;
    const quien = user?.nombre?.trim() || user?.email || "usuario";
    meta = {
      titulo: `Hola, ${quien}`,
      sub: "Aquí tienes el resumen de tu operación hoy.",
    };
  }

  return (
    <header className="flex flex-col gap-3 border-b border-slate-200 bg-white px-4 pb-4 pl-16 pt-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4 md:px-8 md:pt-6">
      <div className="min-w-0">
        <h1 className="break-words text-xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-[1.7rem]">
          {meta.titulo}
        </h1>
        {meta.sub && <p className="mt-1 text-sm text-slate-500">{meta.sub}</p>}
      </div>
      <HeaderUserChrome tone="light" />
    </header>
  );
}

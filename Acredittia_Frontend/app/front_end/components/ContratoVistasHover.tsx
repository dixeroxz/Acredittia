"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  VISTAS_CONTRATO,
  hrefContratoVista,
  type VistaContratoId,
} from "@/lib/contrato-vistas";

const CLOSE_DELAY_MS = 140;
const OPEN_ANIM_MS = 180;

type Props = {
  contratoId: string;
  nombre: string;
  children: ReactNode;
  className?: string;
};

/**
 * Nombre de contrato con panel de vistas al hover.
 *
 * - Un solo panel activo (evento global al abrir).
 * - Delay al salir para mover el cursor al menú sin flicker.
 * - Panel `absolute` + ancla `relative`; el contenedor de tabla debe
 *   permitir overflow visible (ver páginas que lo usan).
 */
export default function ContratoVistasHover({
  contratoId,
  nombre,
  children,
  className = "",
}: Props) {
  const panelId = useId();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [abierto, setAbierto] = useState(false);
  const [visible, setVisible] = useState(false);

  const clearCloseTimer = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const abrir = useCallback(() => {
    clearCloseTimer();
    setAbierto(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setVisible(true));
    });
  }, [clearCloseTimer]);

  const cerrarAhora = useCallback(() => {
    clearCloseTimer();
    setVisible(false);
    window.setTimeout(() => setAbierto(false), OPEN_ANIM_MS);
  }, [clearCloseTimer]);

  const programarCierre = useCallback(() => {
    clearCloseTimer();
    closeTimer.current = setTimeout(cerrarAhora, CLOSE_DELAY_MS);
  }, [clearCloseTimer, cerrarAhora]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  useEffect(() => {
    const onOtro = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (id !== panelId && abierto) cerrarAhora();
    };
    window.addEventListener("acredittia:contrato-vista-open", onOtro);
    return () => window.removeEventListener("acredittia:contrato-vista-open", onOtro);
  }, [panelId, abierto, cerrarAhora]);

  const onEnterAnchor = () => {
    window.dispatchEvent(
      new CustomEvent("acredittia:contrato-vista-open", { detail: panelId }),
    );
    abrir();
  };

  return (
    <span
      className={`relative inline-flex ${className}`}
      onMouseEnter={onEnterAnchor}
      onMouseLeave={programarCierre}
    >
      {children}
      {abierto && (
        <div
          role="menu"
          aria-label={`Vistas de ${nombre}`}
          onMouseEnter={clearCloseTimer}
          onMouseLeave={programarCierre}
          style={{
            transition: `opacity ${OPEN_ANIM_MS}ms ease, transform ${OPEN_ANIM_MS}ms ease`,
          }}
          className={`absolute left-0 top-full z-[80] mt-1.5 w-[220px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg ${
            visible ? "translate-y-0 scale-100 opacity-100" : "-translate-y-1 scale-95 opacity-0"
          }`}
        >
          <div className="truncate px-2.5 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
            Abrir vista
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {VISTAS_CONTRATO.map((v) => (
              <li key={v.id}>
                <Link
                  role="menuitem"
                  href={hrefContratoVista(contratoId, v.id as VistaContratoId)}
                  className="block rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-accent"
                  onClick={cerrarAhora}
                >
                  {v.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </span>
  );
}

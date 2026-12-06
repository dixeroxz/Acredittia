"use client";

import { useState } from "react";
import { mensajeError } from "@/lib/api";

type Props = {
  onExport: () => Promise<string>;
  onOk?: (mensaje: string) => void;
  onError?: (mensaje: string) => void;
  label?: string;
};

export default function BotonExportar({
  onExport,
  onOk,
  onError,
  label = "↓ Exportar",
}: Props) {
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      className="btn-ghost"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          onOk?.(await onExport());
        } catch (e) {
          onError?.(mensajeError(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? "Exportando…" : label}
    </button>
  );
}

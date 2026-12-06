"use client";

import ControlLaboral from "@/components/laboral/ControlLaboral";

export default function LaboralPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">Control laboral</h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-500">
          Certifica cada período: documentos de empresa y trabajadores, auditoría,
          observaciones y cierre.
        </p>
      </div>
      <ControlLaboral />
    </div>
  );
}

"use client";

import { useState } from "react";
import { cargarReglasCorreo, guardarReglasCorreo, type ReglaCorreo } from "@/lib/front-only";

export default function ReglasCorreo() {
  const [reglas, setReglas] = useState<ReglaCorreo[]>(cargarReglasCorreo);
  const [aviso, setAviso] = useState("");

  const set = (evento: string, patch: Partial<ReglaCorreo>) => {
    setReglas((prev) => prev.map((r) => r.evento === evento ? { ...r, ...patch } : r));
  };

  const guardar = () => {
    guardarReglasCorreo(reglas);
    setAviso("Reglas de correo guardadas en este navegador.");
  };

  const preview = reglas.filter((r) => r.activo);
  const destJefe = preview.filter((r) => r.jefe).length;
  const destAdc = preview.filter((r) => r.adc).length;

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">Alertas por correo</h3>
          <p className="mt-1 text-sm text-slate-500">
            Quién recibe cada aviso y con cuántos días de anticipación. El jefe ve el
            consolidado; el ADC solo sus pendientes.
          </p>
        </div>
        <button type="button" className="btn-primary text-sm" onClick={guardar}>Guardar reglas</button>
      </div>

      {aviso && <p className="mb-3 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-800">{aviso}</p>}

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Kpi titulo="Reglas activas" valor={String(preview.length)} />
        <Kpi titulo="Van al jefe" valor={String(destJefe)} />
        <Kpi titulo="Van al ADC" valor={String(destAdc)} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="tabla">
          <thead>
            <tr>
              <th>Alerta</th>
              <th>Jefe</th>
              <th>ADC</th>
              <th>Ventana</th>
              <th>Activa</th>
            </tr>
          </thead>
          <tbody>
            {reglas.map((r) => (
              <tr key={r.evento}>
                <td>
                  <div className="font-semibold text-slate-800">{r.descripcion}</div>
                  <div className="text-[11px] text-slate-400">{r.evento}</div>
                </td>
                <td><input type="checkbox" checked={r.jefe} onChange={(e) => set(r.evento, { jefe: e.target.checked })} /></td>
                <td><input type="checkbox" checked={r.adc} onChange={(e) => set(r.evento, { adc: e.target.checked })} /></td>
                <td>
                  <select className="input" value={r.ventanaDias}
                    onChange={(e) => set(r.evento, { ventanaDias: Number(e.target.value) as 7 | 15 | 30 })}>
                    <option value={7}>7 días</option>
                    <option value={15}>15 días</option>
                    <option value={30}>30 días</option>
                  </select>
                </td>
                <td><input type="checkbox" checked={r.activo} onChange={(e) => set(r.evento, { activo: e.target.checked })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 rounded-xl bg-slate-50 p-4">
        <div className="text-xs font-bold uppercase tracking-wide text-slate-400">Vista previa del digest</div>
        <p className="mt-2 text-sm text-slate-700">
          El jefe de acreditaciones recibiría un correo con el consolidado de las reglas activas
          (ej. documentos que vencen en la ventana elegida). Cada ADC recibiría solo los
          pendientes de sus contratos.
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-500">
          {preview.map((r) => (
            <li key={r.evento}>
              {r.descripcion} · {r.ventanaDias}d
              {r.jefe ? " · jefe" : ""}{r.adc ? " · ADC" : ""}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Kpi({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
      <div className="text-[11px] text-slate-500">{titulo}</div>
      <div className="text-xl font-black text-slate-900">{valor}</div>
    </div>
  );
}

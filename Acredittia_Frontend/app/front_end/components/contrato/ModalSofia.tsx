"use client";

import { useRef, useState, type ReactNode } from "react";
import * as Api from "@/lib/cliente";
import { mensajeError } from "@/lib/api";
import type { CargoVinculo } from "@/lib/tipos";
import { Modal } from "@/components/ui";

const TIPOS_EQUIPO = [
  "Furgón", "Bus", "MINIBUS", "Automóvil", "Camioneta", "JEEP", "Camión",
  "Camión Pluma", "Camión Aljibe", "Tracto-Camión", "Cama Baja", "Semirremolque",
  "Rampla Plana", "Grúa", "Grúa Horquilla", "Retroexcavadora", "Motoniveladora",
  "Equipo de levante", "Equipo de producción", "Otro",
];

type Tipo = "personal" | "equipo";

type Extraido = {
  nombre?: string; rut?: string; cargo_sugerido?: string;
  patente?: string; marca?: string; modelo?: string; anio?: string;
  tipo_equipo_sugerido?: string;
  confianza: number;
  confianza_campos: Record<string, number>;
};

function texto(v: unknown): string {
  return v == null ? "" : String(v);
}

function leerExtraidos(campos: Record<string, unknown>): Extraido {
  const raw = (campos.confianza_campos ?? {}) as Record<string, unknown>;
  const confianza_campos: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    const n = Number(v);
    if (Number.isFinite(n)) confianza_campos[k] = n;
  }
  return {
    nombre: texto(campos.nombre) || undefined,
    rut: texto(campos.rut) || undefined,
    cargo_sugerido: texto(campos.cargo_sugerido) || undefined,
    patente: texto(campos.patente) || undefined,
    marca: texto(campos.marca) || undefined,
    modelo: texto(campos.modelo) || undefined,
    anio: texto(campos.anio) || undefined,
    tipo_equipo_sugerido: texto(campos.tipo_equipo_sugerido) || undefined,
    confianza: Number(campos.confianza ?? 0),
    confianza_campos,
  };
}

export function ModalSofia({
  abierto, tipo, contratoId, contratoNombre, cargos = [], requisitos = [],
  onCerrar, onCreado,
}: {
  abierto: boolean;
  tipo: Tipo;
  contratoId: string;
  contratoNombre: string;
  cargos?: CargoVinculo[];
  requisitos?: string[];
  onCerrar: () => void;
  onCreado: (id: string, extra: { documentos: number; cargoCreado?: boolean }) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fase, setFase] = useState<"idle" | "leyendo" | "listo" | "error">("idle");
  const [extraido, setExtraido] = useState<Extraido | null>(null);
  const [aviso, setAviso] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState({
    nombre: "", rut: "", cargo: "", cargoId: "", esConductor: false,
    patente: "", marca: "", modelo: "", anio: "", tipoEq: "",
  });

  const reset = () => {
    setFase("idle");
    setExtraido(null);
    setAviso("");
    setGuardando(false);
    setForm({
      nombre: "", rut: "", cargo: "", cargoId: "", esConductor: false,
      patente: "", marca: "", modelo: "", anio: "", tipoEq: "",
    });
    if (inputRef.current) inputRef.current.value = "";
  };

  const cerrar = () => { reset(); onCerrar(); };

  const extraer = async (file: File) => {
    setAviso("");
    setFase("leyendo");
    try {
      const proposito = tipo === "personal" ? "cedula" : "padron";
      const tmp = await Api.subirTemporal(file, proposito);
      const job = await Api.ia.extraerSujeto(tmp.blob_path, tmp.filename, proposito);
      const rev = await Api.esperarRevision(job.job_id, { timeoutMs: 90000 });
      if (rev.status === "failed") {
        setFase("error");
        setAviso(rev.error || "Sofía no pudo leer el archivo. Completa el formulario a mano.");
        return;
      }
      const datos = leerExtraidos(rev.campos_extraidos ?? {});
      setExtraido(datos);
      setForm((f) => ({
        ...f,
        nombre: datos.nombre ?? f.nombre,
        rut: datos.rut ?? f.rut,
        cargo: datos.cargo_sugerido ?? f.cargo,
        patente: datos.patente ?? f.patente,
        marca: datos.marca ?? f.marca,
        modelo: datos.modelo ?? f.modelo,
        anio: datos.anio ?? f.anio,
        tipoEq: datos.tipo_equipo_sugerido ?? f.tipoEq,
      }));
      setFase("listo");
    } catch (e) {
      setFase("error");
      setAviso(mensajeError(e));
    }
  };

  const crear = async () => {
    setAviso("");
    if (tipo === "personal") {
      if (!form.nombre.trim()) { setAviso("Ingresa el nombre del trabajador"); return; }
      if (!form.rut.trim()) { setAviso("Ingresa el RUT"); return; }
    } else {
      if (!form.patente.trim()) { setAviso("Ingresa la patente del equipo"); return; }
      if (!form.tipoEq.trim()) { setAviso("Selecciona el tipo de vehículo"); return; }
    }
    setGuardando(true);
    try {
      if (tipo === "personal") {
        const creado = await Api.personal.crear({
          contrato_id: contratoId,
          nombre: form.nombre.trim(),
          rut: form.rut.trim(),
          cargo: form.cargo.trim() || null,
          cargo_id: form.cargoId || null,
          es_conductor: form.esConductor,
        });
        onCreado(creado.id, {
          documentos: creado.documentos_creados ?? 0,
          cargoCreado: creado.cargo_creado,
        });
      } else {
        const anio = form.anio ? Number(form.anio) : null;
        const creado = await Api.equipos.crear({
          contrato_id: contratoId,
          patente: form.patente.trim().toUpperCase(),
          tipo_equipo: form.tipoEq.trim(),
          marca: form.marca.trim() || null,
          modelo: form.modelo.trim() || null,
          anio: Number.isFinite(anio) ? anio : null,
        });
        onCreado(creado.id, { documentos: creado.documentos_creados ?? 0 });
      }
      reset();
    } catch (e) {
      setAviso(mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  const docLabel = tipo === "personal" ? "la Cédula de Identidad" : "el Padrón o Permiso de Circulación";
  const titulo = tipo === "personal" ? "Agregar trabajador" : "Agregar equipo";
  const bajo = (campo: string) => (extraido?.confianza_campos[campo] ?? 1) < 0.85;

  const filasExtraidas = extraido
    ? tipo === "personal"
      ? [["Nombre", extraido.nombre ?? "—", "nombre"], ["RUT", extraido.rut ?? "—", "rut"], ["Cargo sugerido", extraido.cargo_sugerido ?? "—", "cargo_sugerido"]] as const
      : [["Patente", extraido.patente ?? "—", "patente"], ["Marca", extraido.marca ?? "—", "marca"], ["Modelo", extraido.modelo ?? "—", "modelo"], ["Año", extraido.anio ?? "—", "anio"], ["Tipo", extraido.tipo_equipo_sugerido ?? "—", "tipo_equipo_sugerido"]] as const
    : [];

  return (
    <Modal abierto={abierto} titulo={titulo} onCerrar={cerrar} ancho="max-w-xl">
      <p className="mb-4 text-sm text-slate-500">
        Se sumará al contrato <b>{contratoNombre}</b>. ACREDITTIA genera los requisitos del estándar al crear.
      </p>

      {fase === "idle" && (
        <label className="mb-4 flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed border-sky-300 bg-sky-50 px-4 py-4 text-center transition hover:bg-sky-100/70">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-lg">✨</span>
            <span className="text-sm font-bold text-blue-800">Crear con Sofía IA</span>
            <span className="rounded-md bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-900">AUTOMÁTICO</span>
          </div>
          <p className="text-xs text-slate-500">
            Sube {docLabel} y Sofía completa el formulario — sin escribir a mano.
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void extraer(f); e.target.value = ""; }}
          />
        </label>
      )}

      {fase === "leyendo" && (
        <div className="mb-4 flex items-center justify-center gap-3 rounded-xl border-2 border-sky-200 bg-sky-50 px-4 py-5">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#3D62F5] border-t-transparent" />
          <span className="text-sm font-semibold text-blue-800">Sofía leyendo el documento…</span>
        </div>
      )}

      {fase === "listo" && extraido && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
          <div className="mb-2 flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-emerald-600 text-[11px] font-black text-white">✓</span>
            <span className="text-sm font-bold text-emerald-800">Sofía extrajo los datos automáticamente</span>
            <span className="ml-auto text-[11px] font-bold text-emerald-700">
              {Math.round(extraido.confianza * 100)}% confianza
            </span>
          </div>
          {filasExtraidas.map(([k, v, campo]) => (
            <div key={campo} className="mb-0.5 flex gap-2 text-xs">
              <span className="min-w-[110px] text-slate-500">{k}:</span>
              <span className={`font-semibold ${bajo(campo) ? "text-amber-700" : "text-slate-800"}`}>
                {v}{bajo(campo) ? " · revisar" : ""}
              </span>
            </div>
          ))}
          <p className="mt-2 text-[11px] text-emerald-800">
            Campos prellenados abajo. Revisa los marcados y crea cuando quieras.
          </p>
          <button type="button" className="mt-2 text-xs font-semibold text-[#3D62F5] hover:underline" onClick={reset}>
            Subir otro archivo
          </button>
        </div>
      )}

      {fase === "error" && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {aviso || "No se pudo extraer. Completa el formulario a mano."}
          <button type="button" className="ml-2 font-semibold text-[#3D62F5] hover:underline" onClick={reset}>
            Reintentar
          </button>
        </div>
      )}

      <p className="mb-3 text-center text-[11px] text-slate-400">— o completa el formulario manualmente —</p>

      {tipo === "personal" ? (
        <div className="space-y-3">
          <Campo label="Nombre completo" alerta={bajo("nombre")}>
            <input className="input w-full" value={form.nombre} placeholder="Ej: Roberto Díaz Soto"
              onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
          </Campo>
          <Campo label="RUT" alerta={bajo("rut")}>
            <input className="input w-full" value={form.rut} placeholder="12.345.678-9"
              onChange={(e) => setForm({ ...form, rut: e.target.value })} />
          </Campo>
          <Campo label="Cargo" alerta={bajo("cargo_sugerido")}>
            <input className="input w-full" list="sofia-cargos" value={form.cargo} placeholder="Ej: Operador de equipo"
              onChange={(e) => {
                const nombre = e.target.value;
                const match = cargos.find((c) => c.nombre === nombre);
                setForm({ ...form, cargo: nombre, cargoId: match?.id ?? "" });
              }} />
            <datalist id="sofia-cargos">
              {cargos.map((c) => <option key={c.id} value={c.nombre} />)}
            </datalist>
          </Campo>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={form.esConductor}
              onChange={(e) => setForm({ ...form, esConductor: e.target.checked })} />
            Es conductor (habilita LIM / EMSIPOR)
          </label>
        </div>
      ) : (
        <div className="space-y-3">
          <Campo label="Patente *" alerta={bajo("patente")}>
            <input className="input w-full uppercase" value={form.patente} placeholder="Ej: ABCD-12"
              onChange={(e) => setForm({ ...form, patente: e.target.value })} />
          </Campo>
          <Campo label="Tipo de vehículo *" alerta={bajo("tipo_equipo_sugerido")}>
            <select className="input w-full" value={form.tipoEq} onChange={(e) => setForm({ ...form, tipoEq: e.target.value })}>
              <option value="">— Seleccione uno —</option>
              {TIPOS_EQUIPO.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo label="Marca" alerta={bajo("marca")}>
              <input className="input w-full" value={form.marca} placeholder="Volvo, Mercedes-Benz…"
                onChange={(e) => setForm({ ...form, marca: e.target.value })} />
            </Campo>
            <Campo label="Modelo" alerta={bajo("modelo")}>
              <input className="input w-full" value={form.modelo} placeholder="FH 460, Actros…"
                onChange={(e) => setForm({ ...form, modelo: e.target.value })} />
            </Campo>
          </div>
          <Campo label="Año" alerta={bajo("anio")}>
            <input className="input w-full" type="number" min={1990} max={2030} value={form.anio}
              onChange={(e) => setForm({ ...form, anio: e.target.value })} />
          </Campo>
        </div>
      )}

      {requisitos.length > 0 && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="mb-1 text-xs font-bold text-slate-700">
            📋 Requisitos que se crearán ({requisitos.length})
          </div>
          <ul className="max-h-28 space-y-0.5 overflow-y-auto text-xs text-slate-600">
            {requisitos.slice(0, 12).map((t) => <li key={t}>• {t}</li>)}
            {requisitos.length > 12 && <li className="text-slate-400">… y {requisitos.length - 12} más</li>}
          </ul>
        </div>
      )}

      {aviso && fase !== "error" && <p className="mt-3 text-sm text-red-600">{aviso}</p>}

      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={cerrar}>Cancelar</button>
        <button type="button" className="btn-primary" disabled={guardando} onClick={() => void crear()}>
          {guardando ? "Creando…" : "Crear y ver requisitos →"}
        </button>
      </div>
    </Modal>
  );
}

function Campo({ label, alerta, children }: { label: string; alerta?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className={`mb-1 block text-xs font-semibold ${alerta ? "text-amber-700" : "text-slate-600"}`}>
        {label}{alerta ? " · revisar" : ""}
      </span>
      {children}
    </label>
  );
}

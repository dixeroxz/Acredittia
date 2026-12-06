"use client";

import { useMemo, useState } from "react";
import type { Contrato, UsuarioEmpresa } from "@/lib/tipos";
import { Campo, Chip, Modal } from "@/components/ui";
import { cargarAdcExtras, guardarAdcExtras } from "@/lib/front-only";

const ROL_LABEL: Record<string, string> = {
  company: "Jefe de acreditaciones",
  contract_admin: "ADC / Admin. de contrato",
  admin: "Admin plataforma",
};

const AVATARES = ["#3D62F5", "#0E9384", "#8A63D2", "#C1663A", "#0891B2", "#B45309"];

function colorDe(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h + s.charCodeAt(i) * 17) % AVATARES.length;
  return AVATARES[h];
}

function iniciales(nombre: string) {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function hace(iso: string | null) {
  if (!iso) return "Nunca";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "—";
  const min = Math.floor((Date.now() - t) / 60000);
  if (min < 1) return "Ahora";
  if (min < 60) return `Hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Hace ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `Hace ${d} d`;
  return new Date(iso).toLocaleDateString("es-CL");
}

type Props = {
  contratoId: string;
  contratoNombre: string;
  usuarios: UsuarioEmpresa[];
  contratos: Contrato[];
  esCompany: boolean;
  onInvitar: (body: {
    nombre: string;
    email: string;
    role: "company" | "contract_admin";
    contrato_id?: string | null;
  }) => Promise<void>;
  onEditar: (id: string, cambios: {
    role?: string;
    contrato_id?: string | null;
    activo?: boolean;
  }) => Promise<void>;
  onToggle: (u: UsuarioEmpresa) => Promise<void>;
};

export default function PanelUsuariosContrato({
  contratoId,
  contratoNombre,
  usuarios,
  contratos,
  esCompany,
  onInvitar,
  onEditar,
  onToggle,
}: Props) {
  const [q, setQ] = useState("");
  const [rol, setRol] = useState("");
  const [estado, setEstado] = useState("");
  const [invitar, setInvitar] = useState(false);
  const [editando, setEditando] = useState<UsuarioEmpresa | null>(null);
  const [busy, setBusy] = useState(false);
  const [aviso, setAviso] = useState("");
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    role: "contract_admin" as "company" | "contract_admin",
  });
  const [edit, setEdit] = useState({
    role: "contract_admin",
    contrato_id: contratoId,
  });
  const [extras, setExtras] = useState(cargarAdcExtras);
  const [selContratos, setSelContratos] = useState<string[]>([contratoId]);

  const delContrato = usuarios.filter((u) => u.contrato_id === contratoId);
  const jefes = usuarios.filter((u) => u.role === "company");
  const visibles = useMemo(() => {
    const pool = [...delContrato, ...jefes.filter((j) => !delContrato.some((d) => d.id === j.id))];
    const t = q.trim().toLowerCase();
    return pool.filter((u) => {
      if (rol && u.role !== rol) return false;
      if (estado === "activo" && !u.activo) return false;
      if (estado === "inactivo" && u.activo) return false;
      if (!t) return true;
      return `${u.nombre ?? ""} ${u.email} ${u.role}`.toLowerCase().includes(t);
    });
  }, [delContrato, jefes, q, rol, estado]);

  const enviarInvitacion = async () => {
    if (!form.nombre.trim() || !form.email.trim()) {
      setAviso("Nombre y email son obligatorios");
      return;
    }
    setBusy(true);
    setAviso("");
    try {
      await onInvitar({
        nombre: form.nombre.trim(),
        email: form.email.trim(),
        role: form.role,
        contrato_id: form.role === "contract_admin" ? contratoId : null,
      });
      if (form.role === "contract_admin") {
        const next = { ...extras, [form.email.trim()]: selContratos };
        setExtras(next);
        guardarAdcExtras(next);
      }
      setInvitar(false);
      setForm({ nombre: "", email: "", role: "contract_admin" });
      setSelContratos([contratoId]);
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "No se pudo invitar");
    } finally {
      setBusy(false);
    }
  };

  const guardarEdicion = async () => {
    if (!editando) return;
    setBusy(true);
    setAviso("");
    try {
      await onEditar(editando.id, {
        role: edit.role,
        contrato_id: edit.role === "contract_admin" ? edit.contrato_id : null,
      });
      const clave = editando.email;
      const next = { ...extras, [clave]: selContratos };
      setExtras(next);
      guardarAdcExtras(next);
      setEditando(null);
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "No se pudo guardar");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-800">Usuarios y accesos del contrato</h3>
          <p className="mt-1 text-sm text-slate-500">
            Quién puede ver y gestionar la documentación de <b>{contratoNombre}</b>.
            El jefe ve todos los contratos; un ADC puede tener acceso a varios sin duplicar la cuenta.
          </p>
        </div>
        {esCompany && (
          <button type="button" className="btn-primary text-sm" onClick={() => { setSelContratos([contratoId]); setInvitar(true); }}>
            + Agregar ADC
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Kpi ico="👤" titulo="ADC de este contrato" valor={String(delContrato.length)} sub="acceso acotado" />
        <Kpi ico="🛡️" titulo="Jefes de empresa" valor={String(jefes.length)} sub="ven todos los contratos" />
        <Kpi ico="✅" titulo="Activos" valor={String(visibles.filter((u) => u.activo).length)} sub="con sesión habilitada" />
      </div>

      <div className="filtros">
        <input
          className="input min-w-[220px] flex-1"
          placeholder="Buscar por nombre o email…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="input" value={rol} onChange={(e) => setRol(e.target.value)}>
          <option value="">Rol: Todos</option>
          <option value="contract_admin">ADC / Admin. de contrato</option>
          <option value="company">Jefe de acreditaciones</option>
          <option value="admin">Admin plataforma</option>
        </select>
        <select className="input" value={estado} onChange={(e) => setEstado(e.target.value)}>
          <option value="">Estado: Todos</option>
          <option value="activo">Activos</option>
          <option value="inactivo">Inactivos</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200">
        <table className="tabla">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Alcance</th>
              <th>Último acceso</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((u) => {
              const nombre = u.nombre || u.email;
              return (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
                        style={{ background: colorDe(nombre) }}
                      >
                        {iniciales(nombre)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800">{u.nombre || "—"}</div>
                        <div className="text-xs text-slate-500">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                      {ROL_LABEL[u.role] ?? u.role}
                    </span>
                  </td>
                  <td className="text-xs text-slate-600">
                    {u.role === "company" ? (
                      "Toda la empresa"
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {(extras[u.email]?.length ? extras[u.email] : [u.contrato_id ?? contratoId])
                          .map((cid) => contratos.find((c) => c.id === cid)?.nombre ?? (cid === contratoId ? contratoNombre : cid))
                          .map((n) => (
                            <span key={n} className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800">{n}</span>
                          ))}
                      </div>
                    )}
                  </td>
                  <td className="text-xs text-slate-500">{hace(u.last_login_at)}</td>
                  <td>
                    <Chip estado={u.activo ? "ok" : "baja"} texto={u.activo ? "Activo" : "Inactivo"} />
                  </td>
                  <td>
                    {esCompany && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="text-xs font-semibold text-[#3D62F5] hover:underline"
                          onClick={() => {
                            setEditando(u);
                            setEdit({
                              role: u.role === "company" ? "company" : "contract_admin",
                              contrato_id: u.contrato_id ?? contratoId,
                            });
                            setSelContratos(extras[u.email]?.length ? extras[u.email] : [u.contrato_id ?? contratoId]);
                            setAviso("");
                          }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="text-xs font-semibold text-slate-500 hover:underline"
                          onClick={() => onToggle(u)}
                        >
                          {u.activo ? "Quitar acceso" : "Reactivar"}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {visibles.length === 0 && (
          <p className="p-5 text-sm text-slate-500">
            Este contrato todavía no tiene ADC asignados. Invita a uno para que gestione
            solo esta documentación.
          </p>
        )}
      </div>

      <p className="text-xs text-slate-400">
        Un mismo ADC se asigna a varios contratos sin crear otra cuenta. Contrato → usuarios → permisos.
      </p>

      <Modal abierto={invitar} titulo="Agregar usuario al contrato" onCerrar={() => !busy && setInvitar(false)}>
        <div className="space-y-3">
          <Campo etiqueta="Nombre *">
            <input className="input" value={form.nombre} disabled={busy}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))} />
          </Campo>
          <Campo etiqueta="Email *">
            <input className="input" type="email" value={form.email} disabled={busy}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          </Campo>
          <Campo etiqueta="Rol">
            <select className="input" value={form.role} disabled={busy}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as "company" | "contract_admin" }))}>
              <option value="contract_admin">ADC / Admin. de contrato</option>
              <option value="company">Jefe de acreditaciones (toda la empresa)</option>
            </select>
          </Campo>
          {form.role === "contract_admin" && (
            <Campo etiqueta="Contratos con acceso">
              <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2">
                {contratos.map((c) => {
                  const on = selContratos.includes(c.id);
                  return (
                    <label key={c.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={on} disabled={busy}
                        onChange={() => setSelContratos((prev) => on ? prev.filter((x) => x !== c.id) : [...prev, c.id])} />
                      {c.nombre}{c.id === contratoId ? " · este" : ""}
                    </label>
                  );
                })}
              </div>
            </Campo>
          )}
          {aviso && <p className="text-sm text-red-600">{aviso}</p>}
          <button type="button" className="btn-primary w-full" disabled={busy} onClick={enviarInvitacion}>
            {busy ? "Invitando…" : "Invitar"}
          </button>
        </div>
      </Modal>

      <Modal abierto={!!editando} titulo="Editar acceso" onCerrar={() => !busy && setEditando(null)}>
        {editando && (
          <div className="space-y-3">
            <p className="text-sm text-slate-500">{editando.nombre || editando.email}</p>
            <Campo etiqueta="Rol">
              <select className="input" value={edit.role} disabled={busy}
                onChange={(e) => setEdit((f) => ({ ...f, role: e.target.value }))}>
                <option value="contract_admin">ADC / Admin. de contrato</option>
                <option value="company">Jefe de acreditaciones</option>
              </select>
            </Campo>
            {edit.role === "contract_admin" && (
              <Campo etiqueta="Contratos con acceso">
                <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2">
                  {contratos.map((c) => {
                    const on = selContratos.includes(c.id);
                    return (
                      <label key={c.id} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={on} disabled={busy}
                          onChange={() => {
                            setSelContratos((prev) => on ? prev.filter((x) => x !== c.id) : [...prev, c.id]);
                            if (!on && !edit.contrato_id) setEdit((f) => ({ ...f, contrato_id: c.id }));
                          }} />
                        {c.nombre}
                      </label>
                    );
                  })}
                </div>
              </Campo>
            )}
            {aviso && <p className="text-sm text-red-600">{aviso}</p>}
            <button type="button" className="btn-primary w-full" disabled={busy} onClick={guardarEdicion}>
              {busy ? "Guardando…" : "Guardar cambios"}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Kpi({ ico, titulo, valor, sub }: { ico: string; titulo: string; valor: string; sub: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <span className="text-lg">{ico}</span>
      <div>
        <div className="text-[11px] text-slate-500">{titulo}</div>
        <div className="text-xl font-black text-slate-900">{valor}</div>
        <div className="text-[11px] text-slate-400">{sub}</div>
      </div>
    </div>
  );
}

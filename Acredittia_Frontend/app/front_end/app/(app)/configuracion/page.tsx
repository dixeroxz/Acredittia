"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import * as Api from "@/lib/cliente";
import type { Contrato, Usuario, UsuarioEmpresa } from "@/lib/tipos";
import { Campo, Chip, Modal, Spinner, Vacio } from "@/components/ui";
import ReglasCorreo from "@/components/alertas/ReglasCorreo";

type TabId = "empresa" | "cuenta" | "usuarios" | "notificaciones";

type PerfilEmpresa = {
  id: string;
  nombre: string;
  rut: string;
  email: string;
  status: string;
  es_demo: boolean;
  created_at: string;
  cumplimiento_pct: number;
  docs_ok: number;
  docs_total: number;
};

type Preferencia = {
  id: string | null;
  evento: string;
  descripcion: string | null;
  user_id: string | null;
  canal_email: boolean;
  canal_whatsapp: boolean;
  origen: string;
};

const TABS: { id: TabId; label: string; ico: string }[] = [
  { id: "empresa", label: "Empresa", ico: "🏢" },
  { id: "cuenta", label: "Mi cuenta", ico: "👤" },
  { id: "usuarios", label: "Usuarios", ico: "👥" },
  { id: "notificaciones", label: "Notificaciones", ico: "🔔" },
];

const ROL_LABEL: Record<string, string> = {
  company: "Administrador empresa",
  contract_admin: "Admin. de contrato",
};

function statusEmpresa(s: string) {
  if (s === "approved") return { clave: "ok", texto: "Aprobada" };
  if (s === "pending") return { clave: "porvenc", texto: "Pendiente" };
  if (s === "rejected") return { clave: "venc", texto: "Rechazada" };
  return { clave: "baja", texto: s };
}

export default function ConfiguracionPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <ConfiguracionInner />
    </Suspense>
  );
}

function ConfiguracionInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [tab, setTab] = useState<TabId>(
    tabParam === "cuenta" || tabParam === "usuarios" || tabParam === "notificaciones"
      ? tabParam
      : "empresa",
  );
  const [empresa, setEmpresa] = useState<PerfilEmpresa | null>(null);
  const [me, setMe] = useState<Usuario | null>(null);
  const [usuarios, setUsuarios] = useState<UsuarioEmpresa[] | null>(null);
  const [prefs, setPrefs] = useState<Preferencia[] | null>(null);
  const [contratos, setContratos] = useState<Contrato[]>([]);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [guardando, setGuardando] = useState(false);

  const [formEmpresa, setFormEmpresa] = useState({ nombre: "", email: "" });
  const [formCuenta, setFormCuenta] = useState({
    nombre: "",
    email: "",
    password_actual: "",
    password: "",
    password2: "",
  });
  const [modalInvitar, setModalInvitar] = useState(false);
  const [editando, setEditando] = useState<UsuarioEmpresa | null>(null);
  const [formEdit, setFormEdit] = useState({
    role: "contract_admin" as "company" | "contract_admin",
    contrato_id: "",
  });
  const [formInvite, setFormInvite] = useState({
    nombre: "",
    email: "",
    role: "company" as "company" | "contract_admin",
    contrato_id: "",
  });

  const esCompany =
    me?.role === "company" ||
    (typeof window !== "undefined" && Api.currentUser()?.role === "company");

  const cargar = useCallback(() => {
    Promise.all([
      Api.empresa.perfil().catch((e) => {
        throw e;
      }),
      Api.auth.me().catch(() => Api.currentUser()),
      Api.paginarTodo<UsuarioEmpresa>((p, ps) =>
        Api.empresa.usuarios({ page: p, page_size: ps }),
      ).catch(() => [] as UsuarioEmpresa[]),
      Api.notificaciones.preferencias().catch(() => null),
      Api.paginarTodo<Contrato>((p, ps) =>
        Api.contratos.listar({ page: p, page_size: ps }),
      ).catch(() => [] as Contrato[]),
    ])
      .then(([emp, user, usrs, prefRes, ctrs]) => {
        const perfil = emp as PerfilEmpresa;
        setEmpresa(perfil);
        setFormEmpresa({
          nombre: perfil.nombre ?? "",
          email: perfil.email ?? "",
        });
        const u = user as Usuario | null;
        setMe(u);
        if (u) {
          setFormCuenta((f) => ({
            ...f,
            nombre: u.nombre ?? "",
            email: u.email ?? "",
          }));
        }
        setUsuarios(usrs);
        const items =
          (prefRes as { items?: Preferencia[] } | null)?.items ??
          (Array.isArray(prefRes) ? (prefRes as Preferencia[]) : []);
        setPrefs(
          (items as Preferencia[]).filter((p) => !p.user_id),
        );
        setContratos(ctrs);
      })
      .catch((e) => setError(Api.mensajeError(e)));
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    if (tabParam === "cuenta" || tabParam === "usuarios" || tabParam === "notificaciones" || tabParam === "empresa") {
      setTab(tabParam);
    }
  }, [tabParam]);

  const irTab = (id: TabId) => {
    setTab(id);
    const q = new URLSearchParams(searchParams.toString());
    if (id === "empresa") q.delete("tab");
    else q.set("tab", id);
    const qs = q.toString();
    router.replace(qs ? `/configuracion?${qs}` : "/configuracion", { scroll: false });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const prefsLocal = useMemo(() => prefs ?? [], [prefs]);

  const guardarEmpresa = async () => {
    if (!esCompany) {
      setToast("Solo el administrador de empresa puede editar estos datos");
      return;
    }
    setGuardando(true);
    setError("");
    try {
      const actualizado = (await Api.empresa.editar({
        nombre: formEmpresa.nombre.trim() || undefined,
        email: formEmpresa.email.trim() || undefined,
      })) as PerfilEmpresa;
      setEmpresa(actualizado);
      setToast("Datos de empresa guardados");
    } catch (e) {
      setError(Api.mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  const guardarCuenta = async () => {
    setGuardando(true);
    setError("");
    try {
      const cambios: Parameters<typeof Api.auth.editarMe>[0] = {
        nombre: formCuenta.nombre.trim() || undefined,
        email: formCuenta.email.trim() || undefined,
      };
      if (formCuenta.password) {
        if (formCuenta.password !== formCuenta.password2) {
          setError("Las contraseñas nuevas no coinciden");
          setGuardando(false);
          return;
        }
        cambios.password = formCuenta.password;
        cambios.password_actual = formCuenta.password_actual;
        const refresh = Api.refreshToken();
        if (refresh) cambios.refresh_token = refresh;
      }
      const actualizado = await Api.auth.editarMe(cambios);
      setMe(actualizado);
      setFormCuenta((f) => ({
        ...f,
        nombre: actualizado.nombre ?? "",
        email: actualizado.email,
        password: "",
        password2: "",
        password_actual: "",
      }));
      setToast("Perfil actualizado");
    } catch (e) {
      setError(Api.mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  const invitar = async () => {
    if (!formInvite.nombre.trim() || !formInvite.email.trim()) {
      setError("Nombre y email son obligatorios");
      return;
    }
    if (formInvite.role === "contract_admin" && !formInvite.contrato_id) {
      setError("El admin de contrato requiere un contrato asignado");
      return;
    }
    setGuardando(true);
    setError("");
    try {
      await Api.empresa.invitar({
        nombre: formInvite.nombre.trim(),
        email: formInvite.email.trim(),
        role: formInvite.role,
        contrato_id:
          formInvite.role === "contract_admin"
            ? formInvite.contrato_id
            : null,
      });
      setModalInvitar(false);
      setFormInvite({
        nombre: "",
        email: "",
        role: "company",
        contrato_id: "",
      });
      setToast("Usuario invitado (se enviará email de activación)");
      cargar();
    } catch (e) {
      setError(Api.mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  const guardarUsuario = async () => {
    if (!editando) return;
    if (formEdit.role === "contract_admin" && !formEdit.contrato_id) {
      setError("El ADC necesita un contrato asignado");
      return;
    }
    setGuardando(true);
    setError("");
    try {
      await Api.empresa.editarUsuario(editando.id, {
        role: formEdit.role,
        contrato_id: formEdit.role === "contract_admin" ? formEdit.contrato_id : null,
      });
      setEditando(null);
      setToast("Acceso actualizado");
      cargar();
    } catch (e) {
      setError(Api.mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  const toggleUsuario = async (u: UsuarioEmpresa) => {
    try {
      if (u.activo) {
        await Api.empresa.desactivarUsuario(u.id);
        setToast(`${u.email} desactivado`);
      } else {
        await Api.empresa.editarUsuario(u.id, { activo: true });
        setToast(`${u.email} reactivado`);
      }
      cargar();
    } catch (e) {
      setToast(Api.mensajeError(e));
    }
  };

  const togglePref = (evento: string, canal: "canal_email" | "canal_whatsapp") => {
    setPrefs((prev) =>
      (prev ?? []).map((p) =>
        p.evento === evento ? { ...p, [canal]: !p[canal] } : p,
      ),
    );
  };

  const guardarPrefs = async () => {
    if (!esCompany) {
      setToast("Solo el administrador de empresa puede editar notificaciones");
      return;
    }
    setGuardando(true);
    setError("");
    try {
      await Api.notificaciones.editarPreferencias(
        prefsLocal.map((p) => ({
          evento: p.evento,
          canal_email: p.canal_email,
          canal_whatsapp: p.canal_whatsapp,
          user_id: null,
        })),
      );
      setToast("Preferencias de notificación guardadas");
      cargar();
    } catch (e) {
      setError(Api.mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  if (!empresa || !usuarios || !prefs) {
    return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;
  }

  const st = statusEmpresa(empresa.status);

  return (
    <div className="space-y-5">
      <div className="min-w-0">
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Configuración
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-500">
          Datos de tu empresa, usuarios del equipo y preferencias de
          notificación.
        </p>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {toast && (
        <p className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
          {toast}
        </p>
      )}

      <div className="flex flex-wrap gap-1 rounded-2xl border border-slate-200 bg-white p-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => irTab(t.id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              tab === t.id
                ? "bg-[#3D62F5] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span aria-hidden>{t.ico}</span>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "empresa" && (
        <section className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-slate-900">
              Datos de la empresa
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Razón social">
                <input
                  className="input"
                  value={formEmpresa.nombre}
                  disabled={!esCompany || guardando}
                  onChange={(e) =>
                    setFormEmpresa((f) => ({ ...f, nombre: e.target.value }))
                  }
                />
              </Campo>
              <Campo etiqueta="RUT">
                <input className="input bg-slate-50" value={empresa.rut} disabled />
              </Campo>
              <Campo etiqueta="Email de contacto">
                <input
                  className="input"
                  type="email"
                  value={formEmpresa.email}
                  disabled={!esCompany || guardando}
                  onChange={(e) =>
                    setFormEmpresa((f) => ({ ...f, email: e.target.value }))
                  }
                />
              </Campo>
              <Campo etiqueta="Estado">
                <div className="flex h-[42px] items-center">
                  <Chip estado={st.clave} texto={st.texto} />
                  {empresa.es_demo && (
                    <span className="ml-2 text-xs font-semibold text-amber-600">
                      Demo
                    </span>
                  )}
                </div>
              </Campo>
            </div>
            {esCompany && (
              <div className="flex justify-end">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={guardando}
                  onClick={guardarEmpresa}
                >
                  {guardando ? "Guardando…" : "Guardar cambios"}
                </button>
              </div>
            )}
            {!esCompany && (
              <p className="text-xs text-slate-500">
                Solo el administrador de empresa puede editar estos campos.
              </p>
            )}
          </div>
          <aside className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">Resumen</h3>
            <div>
              <div className="text-2xl font-extrabold text-slate-900">
                {empresa.cumplimiento_pct}%
              </div>
              <div className="text-xs text-slate-500">Cumplimiento global</div>
            </div>
            <div className="text-sm text-slate-600">
              {empresa.docs_ok} / {empresa.docs_total} docs. vigentes
            </div>
            <div className="border-t border-slate-100 pt-3 text-xs text-slate-500">
              Alta:{" "}
              {new Date(empresa.created_at).toLocaleDateString("es-CL")}
            </div>
            <div className="space-y-2 pt-2">
              <Link
                href="/integraciones"
                className="btn-ghost flex w-full justify-center text-sm"
              >
                🔌 Integraciones
              </Link>
              <Link
                href="/reportes"
                className="btn-ghost flex w-full justify-center text-sm"
              >
                📊 Reportes
              </Link>
            </div>
          </aside>
        </section>
      )}

      {tab === "cuenta" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-4 text-base font-bold text-slate-900">
            Mi cuenta
          </h3>
          <div className="grid max-w-xl gap-4">
            <Campo etiqueta="Nombre">
              <input
                className="input"
                value={formCuenta.nombre}
                disabled={guardando}
                onChange={(e) =>
                  setFormCuenta((f) => ({ ...f, nombre: e.target.value }))
                }
              />
            </Campo>
            <Campo etiqueta="Email">
              <input
                className="input"
                type="email"
                value={formCuenta.email}
                disabled={guardando}
                onChange={(e) =>
                  setFormCuenta((f) => ({ ...f, email: e.target.value }))
                }
              />
            </Campo>
            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
              <div className="mb-3 text-sm font-semibold text-slate-800">
                Cambiar contraseña
              </div>
              <div className="space-y-3">
                <Campo etiqueta="Contraseña actual">
                  <input
                    className="input"
                    type="password"
                    autoComplete="current-password"
                    value={formCuenta.password_actual}
                    disabled={guardando}
                    onChange={(e) =>
                      setFormCuenta((f) => ({
                        ...f,
                        password_actual: e.target.value,
                      }))
                    }
                  />
                </Campo>
                <Campo etiqueta="Nueva contraseña">
                  <input
                    className="input"
                    type="password"
                    autoComplete="new-password"
                    value={formCuenta.password}
                    disabled={guardando}
                    onChange={(e) =>
                      setFormCuenta((f) => ({
                        ...f,
                        password: e.target.value,
                      }))
                    }
                  />
                </Campo>
                <Campo etiqueta="Repetir nueva contraseña">
                  <input
                    className="input"
                    type="password"
                    autoComplete="new-password"
                    value={formCuenta.password2}
                    disabled={guardando}
                    onChange={(e) =>
                      setFormCuenta((f) => ({
                        ...f,
                        password2: e.target.value,
                      }))
                    }
                  />
                </Campo>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                className="btn-primary"
                disabled={guardando}
                onClick={guardarCuenta}
              >
                {guardando ? "Guardando…" : "Guardar perfil"}
              </button>
            </div>
          </div>
        </section>
      )}

      {tab === "usuarios" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900">
              Usuarios del equipo
            </h3>
            {esCompany && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setModalInvitar(true)}
              >
                + Invitar usuario
              </button>
            )}
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {usuarios.length === 0 ? (
              <Vacio mensaje="No hay usuarios en la empresa." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-[0.7rem] font-bold uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-3">Usuario</th>
                      <th className="px-4 py-3">Rol</th>
                      <th className="px-4 py-3">Contrato</th>
                      <th className="px-4 py-3">Último acceso</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.map((u) => (
                      <tr
                        key={u.id}
                        className="border-b border-slate-100 last:border-0"
                      >
                        <td className="px-4 py-3">
                          <div className="text-sm font-semibold text-slate-900">
                            {u.nombre || "—"}
                          </div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">
                          {ROL_LABEL[u.role] ?? u.role}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500">
                          {u.role === "company"
                            ? "Toda la empresa"
                            : u.contrato?.nombre ??
                              (u as { contrato_nombre?: string }).contrato_nombre ??
                              "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {u.last_login_at
                            ? new Date(u.last_login_at).toLocaleString("es-CL")
                            : "Nunca"}
                        </td>
                        <td className="px-4 py-3">
                          <Chip
                            estado={u.activo ? "ok" : "baja"}
                            texto={u.activo ? "Activo" : "Inactivo"}
                          />
                        </td>
                        <td className="px-4 py-3">
                          {esCompany && me?.id !== u.id && (
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                className="text-sm font-semibold text-[#3D62F5] hover:underline"
                                onClick={() => {
                                  setEditando(u);
                                  setFormEdit({
                                    role: u.role === "company" ? "company" : "contract_admin",
                                    contrato_id: u.contrato_id ?? "",
                                  });
                                }}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                className="text-sm font-semibold text-slate-500 hover:underline"
                                onClick={() => toggleUsuario(u)}
                              >
                                {u.activo ? "Desactivar" : "Reactivar"}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {tab === "notificaciones" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Preferencias de notificación
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Define qué eventos avisan a la empresa por email o WhatsApp.
              </p>
            </div>
            {esCompany && (
              <button
                type="button"
                className="btn-primary"
                disabled={guardando}
                onClick={guardarPrefs}
              >
                {guardando ? "Guardando…" : "Guardar preferencias"}
              </button>
            )}
          </div>
          <div className="divide-y divide-slate-100">
            {prefsLocal.map((p) => (
              <div
                key={p.evento}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">
                    {p.descripcion ?? p.evento}
                  </div>
                  <div className="text-xs text-slate-400">
                    {p.origen === "defecto" ? "Valor por defecto" : "Personalizado"}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300"
                      checked={p.canal_email}
                      disabled={!esCompany || guardando}
                      onChange={() => togglePref(p.evento, "canal_email")}
                    />
                    Email
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300"
                      checked={p.canal_whatsapp}
                      disabled={!esCompany || guardando}
                      onChange={() => togglePref(p.evento, "canal_whatsapp")}
                    />
                    WhatsApp
                  </label>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "notificaciones" && <ReglasCorreo />}

      <Modal
        abierto={modalInvitar}
        titulo="Invitar usuario"
        onCerrar={() => !guardando && setModalInvitar(false)}
      >
        <div className="space-y-4">
          <Campo etiqueta="Nombre *">
            <input
              className="input"
              value={formInvite.nombre}
              disabled={guardando}
              onChange={(e) =>
                setFormInvite((f) => ({ ...f, nombre: e.target.value }))
              }
            />
          </Campo>
          <Campo etiqueta="Email *">
            <input
              className="input"
              type="email"
              value={formInvite.email}
              disabled={guardando}
              onChange={(e) =>
                setFormInvite((f) => ({ ...f, email: e.target.value }))
              }
            />
          </Campo>
          <Campo etiqueta="Rol">
            <select
              className="input"
              value={formInvite.role}
              disabled={guardando}
              onChange={(e) =>
                setFormInvite((f) => ({
                  ...f,
                  role: e.target.value as "company" | "contract_admin",
                }))
              }
            >
              <option value="company">Administrador empresa</option>
              <option value="contract_admin">Admin. de contrato</option>
            </select>
          </Campo>
          {formInvite.role === "contract_admin" && (
            <Campo etiqueta="Contrato *">
              <select
                className="input"
                value={formInvite.contrato_id}
                disabled={guardando}
                onChange={(e) =>
                  setFormInvite((f) => ({
                    ...f,
                    contrato_id: e.target.value,
                  }))
                }
              >
                <option value="">Seleccionar…</option>
                {contratos.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </Campo>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="btn-ghost"
              disabled={guardando}
              onClick={() => setModalInvitar(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={guardando}
              onClick={invitar}
            >
              {guardando ? "Invitando…" : "Invitar"}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        abierto={!!editando}
        titulo="Editar acceso"
        onCerrar={() => !guardando && setEditando(null)}
      >
        {editando && (
          <div className="space-y-4">
            <p className="text-sm text-slate-500">
              {editando.nombre || editando.email}
            </p>
            <Campo etiqueta="Rol">
              <select
                className="input"
                value={formEdit.role}
                disabled={guardando}
                onChange={(e) =>
                  setFormEdit((f) => ({
                    ...f,
                    role: e.target.value as "company" | "contract_admin",
                  }))
                }
              >
                <option value="company">Administrador empresa</option>
                <option value="contract_admin">Admin. de contrato</option>
              </select>
            </Campo>
            {formEdit.role === "contract_admin" && (
              <Campo etiqueta="Contrato *">
                <select
                  className="input"
                  value={formEdit.contrato_id}
                  disabled={guardando}
                  onChange={(e) =>
                    setFormEdit((f) => ({ ...f, contrato_id: e.target.value }))
                  }
                >
                  <option value="">Seleccionar…</option>
                  {contratos.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </Campo>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-ghost" disabled={guardando} onClick={() => setEditando(null)}>
                Cancelar
              </button>
              <button type="button" className="btn-primary" disabled={guardando} onClick={guardarUsuario}>
                {guardando ? "Guardando…" : "Guardar"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

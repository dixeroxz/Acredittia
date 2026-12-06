"use client";
import { useCallback, useEffect, useState, Suspense, type FormEvent } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import * as Api from "@/lib/cliente";
import { currentUser } from "@/lib/api";
import type {
  ActividadFila, Alerta, Contrato, Credencial, Documento, DocumentoFila, Ejemplo,
  Pagina, PlataformaContrato, RequisitoContratoFila, RequisitoTerreno, Revision, Sujeto,
  UsuarioEmpresa, VinculosContrato,
} from "@/lib/tipos";
import { Campo, Chip, Modal, Paginador, Spinner } from "@/components/ui";
import {
  ListaEmpresa, PanelAlertas, PanelEquipos, PanelHistorial, PanelLicencia,
  PanelPersonal, PanelRequisitosContrato, RequisitosTerreno, ResumenMedio, TablaDocumentos,
} from "@/components/contrato/paneles";
import {
  PanelAgentes,
  PanelCarpetaArranqueTab,
  PanelChatContrato,
  PanelConfigAlertasIA,
  PanelDocsFaena,
  useAreasDemo,
} from "@/components/contrato/PanelesDemo";
import PanelUsuariosContrato from "@/components/contrato/PanelUsuarios";
import ControlLaboral from "@/components/laboral/ControlLaboral";
import { VisorEjemplo } from "@/components/VisorEjemplo";
import {
  VISTAS_CONTRATO,
  vistaDesdeParam,
  type VistaContratoId,
} from "@/lib/contrato-vistas";

function ContratoDetalleInner() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [c, setC] = useState<Contrato | null>(null);
  const [tab, setTab] = useState<VistaContratoId>(() => vistaDesdeParam(searchParams.get("tab")));
  const [page, setPage] = useState(1);
  const [docs, setDocs] = useState<Pagina<Documento> | null>(null);
  const [personal, setPersonal] = useState<Pagina<Sujeto> | null>(null);
  const [equipos, setEquipos] = useState<Pagina<Sujeto> | null>(null);
  const [alertas, setAlertas] = useState<Pagina<Alerta> | null>(null);
  const [hist, setHist] = useState<Pagina<ActividadFila> | null>(null);
  const [vinculosReq, setVinculosReq] = useState<VinculosContrato | null>(null);
  const [reqsContrato, setReqsContrato] = useState<RequisitoContratoFila[]>([]);
  const [kpisReq, setKpisReq] = useState({ base: 0, personalizados: 0 });
  const [review, setReview] = useState<Revision | null>(null);
  const [subiendo, setSubiendo] = useState<{ docId: string; pct: number; texto: string } | null>(null);
  const [analizandoId, setAnalizandoId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [plats, setPlats] = useState<PlataformaContrato[]>([]);
  const [conductores, setConductores] = useState<Pagina<Sujeto> | null>(null);
  const [empresaNombre, setEmpresaNombre] = useState("");
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({
    nombre: "", codigo: "", fecha_inicio: "", fecha_termino: "", renovacion: false,
  });
  const [guardando, setGuardando] = useState(false);
  const [reporte, setReporte] = useState(false);
  const [menu, setMenu] = useState(false);
  const [nuevaPlat, setNuevaPlat] = useState(false);
  const [formPlat, setFormPlat] = useState({ nombre: "", descripcion: "", url: "" });
  const [gestion, setGestion] = useState<PlataformaContrato | null>(null);
  const [cuentas, setCuentas] = useState<Credencial[]>([]);
  const [formCuenta, setFormCuenta] = useState({ nombre: "", usuario: "", password: "" });
  const [terreno, setTerreno] = useState<RequisitoTerreno[]>([]);
  const [filasDocs, setFilasDocs] = useState<DocumentoFila[]>([]);
  const [alertasTop, setAlertasTop] = useState<Alerta[]>([]);
  const [conductorSel, setConductorSel] = useState<string | null>(null);
  const [emsipor, setEmsipor] = useState<Documento[]>([]);
  const [ejemplo, setEjemplo] = useState<Ejemplo | null>(null);
  const [usuariosEmp, setUsuariosEmp] = useState<UsuarioEmpresa[]>([]);
  const [listaContratos, setListaContratos] = useState<Contrato[]>([]);
  const areasDemo = useAreasDemo(id, c?.codigo || c?.nombre || "CT");

  const cargar = useCallback(() => {
    Api.contratos.detalle(id).then(setC).catch((e) => setError(Api.mensajeError(e)));
  }, [id]);
  const cargarPlats = useCallback(() => {
    Api.plataformas.listar(id).then((r) => setPlats(r.items))
      .catch((e) => setError(Api.mensajeError(e)));
  }, [id]);
  useEffect(cargar, [cargar]);
  useEffect(cargarPlats, [cargarPlats]);
  useEffect(() => {
    setEmpresaNombre(currentUser()?.company?.nombre ?? "");
    Api.catalogo.requisitosTerreno().then((r) => setTerreno(r.items)).catch(() => {});
    Api.paginarTodo<UsuarioEmpresa>((p, ps) => Api.empresa.usuarios({ page: p, page_size: ps }))
      .then(setUsuariosEmp).catch(() => {});
    Api.paginarTodo<Contrato>((p, ps) => Api.contratos.listar({ page: p, page_size: ps }))
      .then(setListaContratos).catch(() => {});
  }, []);
  useEffect(() => {
    Api.documentos.listar({ contrato_id: id, page: 1, page_size: 100 })
      .then((p) => setFilasDocs(p.items)).catch(() => {});
    Api.contratos.alertas(id, { page: 1, page_size: 20, solo_activas: true })
      .then((p) => setAlertasTop(p.items)).catch(() => {});
  }, [id]);
  useEffect(() => {
    if (!conductorSel) { setEmsipor([]); return; }
    Api.personal.documentos(conductorSel).then((c) => setEmsipor(c.documentos_emsipor ?? [])).catch(() => {});
  }, [conductorSel]);
  useEffect(() => {
    if (tab !== "licencia" || conductorSel) return;
    const primero = conductores?.items?.[0];
    if (primero) setConductorSel(primero.id);
  }, [tab, conductores, conductorSel]);

  const cargarDocs = useCallback(() => {
    Api.contratos.documentos(id, { page, page_size: 50 })
      .then(setDocs).catch((e) => setError(Api.mensajeError(e)));
  }, [id, page]);

  const cargarRequisitos = useCallback(() => {
    Api.contratos.vinculos(id).then(setVinculosReq).catch((e) => setError(Api.mensajeError(e)));
    Api.contratos.requisitos(id, { page: 1, page_size: 100 }).then((p) => {
      setReqsContrato(p.items);
      setKpisReq({ base: p.kpis?.base ?? p.items.filter((r) => r.origen === "base").length,
        personalizados: p.kpis?.personalizados ?? p.items.filter((r) => r.origen !== "base").length });
    }).catch((e) => setError(Api.mensajeError(e)));
  }, [id]);

  // Sync pestaña desde ?tab= (menú hover de la lista / deep-link).
  useEffect(() => {
    setTab(vistaDesdeParam(searchParams.get("tab")));
    setPage(1);
  }, [searchParams]);

  // Cada pestaña consume su propio endpoint del contrato (§4): ya no hace falta
  // pedir /alertas o /dashboard/actividad y filtrar en el navegador.
  useEffect(() => {
    setError("");
    const fallo = (e: unknown) => setError(Api.mensajeError(e));
    if (tab === "docs" || tab === "empresa") cargarDocs();
    if (tab === "personal" || tab === "chat") Api.contratos.personal(id, { page, page_size: 50 }).then(setPersonal).catch(fallo);
    if (tab === "licencia") {
      Api.contratos.personal(id, { page, page_size: 50, es_conductor: true })
        .then(setConductores).catch(fallo);
    }
    if (tab === "equipos" || tab === "chat") Api.contratos.equipos(id, { page, page_size: 50 }).then(setEquipos).catch(fallo);
    if (tab === "alertas") Api.contratos.alertas(id, { page, page_size: 50 }).then(setAlertas).catch(fallo);
    if (tab === "historial") Api.contratos.historial(id, { page, page_size: 50 }).then(setHist).catch(fallo);
    if (tab === "requisitos" || tab === "resumen" || tab === "personal" || tab === "equipos") {
      cargarRequisitos();
    }
  }, [tab, id, page, cargarDocs, cargarRequisitos]);

  const cambiarTab = (t: VistaContratoId) => {
    setTab(t);
    setPage(1);
    const q = new URLSearchParams(searchParams.toString());
    if (t === "resumen") q.delete("tab");
    else q.set("tab", t);
    const qs = q.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  /** Subida por SAS + espera del veredicto de la IA (el doc queda `falta`). */
  const subir = async (docId: string, file: File) => {
    setError(""); setAviso("");
    setSubiendo({ docId, pct: 0, texto: "Preparando la subida…" });
    let jobId = "";
    try {
      const res = await Api.subirDocumento(docId, file, (pct, etapa) => {
        const texto = etapa === "subiendo" ? "Subiendo el archivo…"
          : etapa === "confirmando" ? "Registrando el archivo…"
          : etapa === "firmando" ? "Preparando la subida…" : "Listo";
        setSubiendo({ docId, pct, texto });
      });
      jobId = res.job_id;
      cargarDocs();
    } catch (e) {
      setError(Api.mensajeError(e));
      return;
    } finally { setSubiendo(null); }

    setAnalizandoId(docId);
    try {
      setReview(await Api.esperarRevision(jobId));
      cargarDocs();
      cargar();
      if (conductorSel) {
        const chk = await Api.personal.documentos(conductorSel);
        setEmsipor(chk.documentos_emsipor ?? []);
      }
      Api.documentos.listar({ contrato_id: id, page: 1, page_size: 100 })
        .then((p) => setFilasDocs(p.items)).catch(() => {});
    } catch (e) {
      if (Api.esApiError(e) && e.code === "REVISION_TIMEOUT") setAviso(e.message);
      else setError(Api.mensajeError(e));
    } finally { setAnalizandoId(null); }
  };

  const descargar = async (docId: string, archivoId: string) => {
    setError("");
    try { await Api.descargarArchivo(docId, archivoId); }
    catch (e) { setError(Api.mensajeError(e)); }
  };

  const abrirEdicion = () => {
    if (!c) return;
    setForm({
      nombre: c.nombre,
      codigo: c.codigo ?? "",
      fecha_inicio: c.fecha_inicio ?? "",
      fecha_termino: c.fecha_termino ?? "",
      renovacion: c.renovacion_automatica,
    });
    setMenu(false);
    setEditando(true);
  };

  const guardarContrato = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError("");
    try {
      setC(await Api.contratos.editar(id, {
        nombre: form.nombre.trim(),
        codigo: form.codigo.trim() || null,
        fecha_inicio: form.fecha_inicio || null,
        fecha_termino: form.fecha_termino || null,
        renovacion_automatica: form.renovacion,
      }));
      setEditando(false);
      setAviso("Contrato actualizado.");
    } catch (err) {
      setError(Api.mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const descargarReporte = async () => {
    if (!c) return;
    setReporte(true);
    setError("");
    try {
      await Api.reportes.crear({
        tipo: "estado_acreditacion",
        formato: "pdf",
        nombre: `Contrato ${c.codigo || c.nombre}`,
        params: { contrato_id: id },
      });
      setAviso("Reporte encolado. Cuando esté listo lo bajas en Reportes.");
    } catch (err) {
      setError(Api.mensajeError(err));
    } finally {
      setReporte(false);
    }
  };

  const crearPlataforma = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError("");
    try {
      await Api.plataformas.crear(id, {
        nombre: formPlat.nombre.trim(),
        descripcion: formPlat.descripcion.trim() || null,
        url: formPlat.url.trim() || null,
      });
      setNuevaPlat(false);
      setFormPlat({ nombre: "", descripcion: "", url: "" });
      cargarPlats();
    } catch (err) {
      setError(Api.mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const solicitarAcceso = async (p: PlataformaContrato) => {
    const pid = idPlataforma(p);
    if (!pid) return;
    setError("");
    try {
      await Api.plataformas.solicitarAcceso(id, pid);
      cargarPlats();
    } catch (err) {
      setError(Api.mensajeError(err));
    }
  };

  const abrirGestion = async (p: PlataformaContrato) => {
    const pid = idPlataforma(p);
    if (!pid) return;
    setGestion(p);
    setFormCuenta({ nombre: "", usuario: "", password: "" });
    setCuentas([]);
    try {
      setCuentas(Api.items(await Api.credenciales.listar(id, pid, { page_size: 50 })));
    } catch (err) {
      setError(Api.mensajeError(err));
    }
  };

  const crearCuenta = async (e: FormEvent) => {
    e.preventDefault();
    if (!gestion) return;
    const pid = idPlataforma(gestion);
    if (!pid) return;
    setGuardando(true);
    setError("");
    try {
      await Api.credenciales.crear(id, pid, formCuenta);
      setFormCuenta({ nombre: "", usuario: "", password: "" });
      setCuentas(Api.items(await Api.credenciales.listar(id, pid, { page_size: 50 })));
      cargarPlats();
    } catch (err) {
      setError(Api.mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  if (!c) return error ? <p className="p-6 text-red-600">{error}</p> : <Spinner />;
  const numero = c.codigo?.trim() || `CT-${c.id.slice(0, 8).toUpperCase()}`;
  const acento = c.faena.color || "#3D62F5";
  const vigencia = calcularVigencia(c.fecha_inicio, c.fecha_termino);
  const cuentasTotal = plats.reduce((n, p) => n + (p.cuentas ?? 0), 0);
  const ultimaSync = plats.map((p) => p.ultima_sync_at).filter(Boolean).sort().at(-1) ?? null;
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/contratos" className="font-medium text-[#3D62F5] hover:underline">Contratos</Link>
        <span>›</span>
        <span>Detalle del contrato</span>
      </div>

      <section
        className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-slate-50 px-5 py-5 shadow-sm"
        style={{ borderTopWidth: 4, borderTopColor: acento }}
      >
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full opacity-15" style={{ background: acento }} />
        <div className="pointer-events-none absolute -bottom-16 right-24 h-36 w-36 rounded-full opacity-10" style={{ background: acento }} />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">Contrato {numero}</h1>
            <Chip estado={c.estado} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn-ghost text-sm" disabled={reporte} onClick={descargarReporte}>
              ↓ {reporte ? "Generando…" : "Descargar reporte"}
            </button>
            <button type="button" className="btn-primary text-sm" style={{ background: acento }} onClick={abrirEdicion}>
              Editar contrato
            </button>
            <div className="relative">
              <button type="button" className="btn-ghost px-2.5" aria-label="Más acciones" onClick={() => setMenu((v) => !v)}>⋮</button>
              {menu && (
                <div className="absolute right-0 z-20 mt-1 w-48 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg">
                  <Link href="/reportes" className="block rounded-lg px-3 py-2 hover:bg-slate-50" onClick={() => setMenu(false)}>Ir a reportes</Link>
                  <Link href="/integraciones" className="block rounded-lg px-3 py-2 hover:bg-slate-50" onClick={() => setMenu(false)}>Ir a integraciones</Link>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="relative mt-4 flex flex-wrap items-center gap-3">
          <div className="flex h-10 items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 shadow-sm">
            {iniciales(c.faena.mandante)}
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-800">{c.faena.nombre} · {c.faena.mandante}</div>
            <div className="text-xs text-slate-500">{c.nombre}{c.faena.region ? ` · ${c.faena.region}` : ""}</div>
          </div>
        </div>
      </section>

      {error && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
      {aviso && (
        <p className="rounded-lg bg-sky-50 px-4 py-2 text-sm text-sky-800">
          {aviso}{" "}
          {aviso.includes("Reportes") && <Link href="/reportes" className="font-semibold underline">Abrir reportes</Link>}
        </p>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" style={{ borderTopWidth: 3, borderTopColor: acento }}>
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Plataformas — {c.faena.mandante}</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Plataformas requeridas para acreditar en <b>{c.faena.nombre}</b>, con sus propios requisitos por plataforma.
            </p>
          </div>
          <button type="button" className="btn-primary text-xs" style={{ background: acento }} onClick={() => setNuevaPlat(true)}>
            + Agregar plataforma
          </button>
        </div>
        {plats.length === 0 ? (
          <p className="text-sm text-slate-500">Esta faena todavía no tiene plataformas cargadas.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
            {plats.map((p) => {
              const est = ACCESO[p.estado] ?? ACCESO.sin_acceso;
              const url = (p.url ?? "").replace(/^https?:\/\//, "");
              return (
                <article key={p.id ?? p.faena_plataforma_id ?? p.nombre} className="rounded-xl border border-slate-200 p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex h-8 min-w-12 items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-2 text-[10px] font-black text-slate-700">
                      {iniciales(p.nombre)}
                    </div>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${est.pill}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${est.dot}`} />
                      {est.texto}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-800">
                    {p.nombre}
                    {p.es_custom && <span className="ml-1 text-[11px] font-semibold text-violet-700">custom</span>}
                  </div>
                  {p.descripcion && <p className="mt-0.5 text-xs text-slate-500">{p.descripcion}</p>}
                  {url && (
                    <a href={p.url ?? "#"} target="_blank" rel="noopener noreferrer" className="mt-1 block truncate text-xs text-[#3D62F5] hover:underline">
                      {url}
                    </a>
                  )}
                  <div className="mt-3 text-xs text-slate-500">Cuentas registradas</div>
                  <div className="text-xl font-extrabold text-slate-900">{p.cuentas ?? 0}</div>
                  <p className="mt-1 text-xs font-medium" style={{ color: est.nota }}>
                    {p.nota || est.aviso}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                    <button type="button" className="text-[#3D62F5] hover:underline" onClick={() => abrirGestion(p)}>
                      Gestionar cuentas →
                    </button>
                    {p.estado === "sin_acceso" && (
                      <button type="button" className="text-amber-700 hover:underline" onClick={() => solicitarAcceso(p)}>
                        Solicitar acceso
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex min-w-max border-b border-slate-200">
          {VISTAS_CONTRATO.map((v) => (
            <button key={v.id} type="button" onClick={() => cambiarTab(v.id)}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition ${
                tab === v.id ? "border-[#3D62F5] text-[#3D62F5]" : "border-transparent text-slate-500 hover:text-slate-800"
              }`}>
              {v.label}
            </button>
          ))}
        </div>
        <div className="p-4 sm:p-5">

      {tab === "chat" && c && (
        <PanelChatContrato
          contratoId={id}
          codigo={c.codigo || c.nombre}
          faena={c.faena.nombre}
          nombreContrato={c.nombre}
          personalAcred={{
            ok: Api.items(personal).filter((s) => (s.stats?.cumplimiento_pct ?? 0) >= 70).length,
            total: Api.items(personal).length,
          }}
          equiposAcred={{
            ok: Api.items(equipos).filter((s) => (s.stats?.cumplimiento_pct ?? 0) >= 70).length,
            total: Api.items(equipos).length,
          }}
        />
      )}

      {tab === "docsfaena" && c && (
        <PanelDocsFaena contratoId={id} codigo={c.codigo || c.nombre} faena={c.faena.nombre} />
      )}

      {tab === "arranque" && c && (
        <PanelCarpetaArranqueTab contratoId={id} codigo={c.codigo || c.nombre} faena={c.faena.nombre} />
      )}

      {tab === "agentes" && c && (
        <PanelAgentes contratoId={id} codigo={c.codigo || c.nombre} faena={c.faena.nombre} />
      )}

      {tab === "resumen" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <article className="rounded-xl border border-slate-200 p-5">
              <h3 className="mb-3 text-sm font-bold text-slate-800">Información del contrato</h3>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">N° de contrato</dt>
                  <dd className="font-semibold text-slate-800">{numero}</dd>
                </div>
                <div><Chip estado={c.estado} /></div>
                <div>
                  <dt className="text-xs text-slate-500">Empresa</dt>
                  <dd className="text-slate-800">{empresaNombre || "Tu empresa"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Faena principal</dt>
                  <dd className="font-semibold text-slate-800">{c.faena.nombre}</dd>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <dt className="text-xs text-slate-500">Fecha de inicio</dt>
                    <dd>{fmtDia(c.fecha_inicio)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Fecha de término</dt>
                    <dd>{fmtDia(c.fecha_termino)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Duración total</dt>
                    <dd>{vigencia ? `${vigencia.meses} meses` : "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Renovación automática</dt>
                    <dd>{c.renovacion_automatica ? "Sí" : "No"}</dd>
                  </div>
                </div>
              </dl>
            </article>

            <article className="rounded-xl border border-slate-200 p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">Vigencia del contrato</h3>
                <span className="text-xs text-slate-500">
                  {vigencia ? `${vigencia.restantes} días restantes` : "Sin fechas"}
                </span>
              </div>
              <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-[#2E86AB]" style={{ width: `${vigencia?.pct ?? 0}%` }} />
              </div>
              <div className="mb-4 flex justify-between text-xs text-slate-500">
                <span>{fmtDia(c.fecha_inicio)}</span>
                <span>{fmtDia(c.fecha_termino)}</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">Días transcurridos</div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {vigencia ? `${vigencia.transcurridos} días` : "—"}
                    {vigencia && <span className="ml-1 text-xs font-medium text-slate-500">({vigencia.pct}%)</span>}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">Cumplimiento</div>
                  <div className="text-lg font-extrabold text-slate-900">{c.stats.cumplimiento_pct}%</div>
                  <button type="button" className="text-xs font-semibold text-[#3D62F5] hover:underline" onClick={() => cambiarTab("requisitos")}>
                    Ver requisitos →
                  </button>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="mb-1 text-xs text-slate-500">Próximo vencimiento relevante</div>
                  {(() => {
                    const prox = [...filasDocs]
                      .filter((d) => d.vence && d.estado_calc !== "ok")
                      .sort((a, b) => (a.dias_para_vencer ?? 9999) - (b.dias_para_vencer ?? 9999))[0];
                    if (!prox) return <div className="text-sm font-semibold text-emerald-600">Sin vencimientos próximos</div>;
                    return (
                      <>
                        <div className="text-sm font-semibold text-amber-600">{prox.titulo}</div>
                        <div className="text-xs text-slate-500">{prox.vence}</div>
                        <button type="button" className="text-xs font-semibold text-[#3D62F5] hover:underline" onClick={() => cambiarTab("alertas")}>
                          Ver todos →
                        </button>
                      </>
                    );
                  })()}
                </div>
              </div>
            </article>

            <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="mb-3 text-sm font-bold text-slate-800">Usuarios del contrato</h3>
              <div className="mb-3 grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-slate-500">ADC asignados</div>
                  <div className="text-3xl font-black text-slate-900">
                    {usuariosEmp.filter((u) => u.contrato_id === id).length}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Cuentas de plataforma</div>
                  <div className="text-3xl font-black text-slate-900">{cuentasTotal}</div>
                </div>
              </div>
              <div className="text-xs text-slate-500">Última sincronización</div>
              <div className="mt-1 text-sm text-slate-800">
                {ultimaSync ? new Date(ultimaSync).toLocaleString("es-CL") : "Sin sincronización"}
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" className="text-xs font-semibold text-[#3D62F5] hover:underline" onClick={() => cambiarTab("usuarios")}>
                  Gestionar ADC →
                </button>
                <Link href="/integraciones" className="text-xs font-semibold text-[#3D62F5] hover:underline">
                  Plataformas →
                </Link>
              </div>
            </article>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Atajo titulo="Documentos de empresa" valor={`${c.stats.docs_empresa.ok}/${c.stats.docs_empresa.total}`} sub="al día" onIr={() => cambiarTab("empresa")} />
            <Atajo titulo="Personal" valor={`${c.stats.personal.acreditados}/${c.stats.personal.total}`} sub="acreditados" onIr={() => cambiarTab("personal")} />
            <Atajo titulo="Vehículos / equipos" valor={`${c.stats.equipos.acreditados}/${c.stats.equipos.total}`} sub="acreditados" onIr={() => cambiarTab("equipos")} />
            <Atajo titulo="Alertas IA" valor={String(c.stats.alertas_activas)} sub="activas" onIr={() => cambiarTab("alertas")} />
          </div>
          <ResumenMedio
            empresa={contar(filasDocs, "contrato")}
            personal={contar(filasDocs, "trabajador")}
            equipos={contar(filasDocs, "equipo")}
            alertas={alertasTop}
            cumplimiento={c.stats.cumplimiento_pct}
            requisitos={{
              asociados: reqsContrato.length,
              cumplidos: filasDocs.filter((d) => d.estado_calc === "ok").length,
              progreso: filasDocs.filter((d) => d.estado_calc === "porvenc").length,
              noCumplidos: filasDocs.filter((d) => d.estado_calc === "falta" || d.estado_calc === "venc").length,
            }}
            statsPersonal={c.stats.personal}
            statsEquipos={c.stats.equipos}
            onDocs={() => cambiarTab("docs")}
            onAlertas={() => cambiarTab("alertas")}
          />
          <RequisitosTerreno items={terreno} />
        </div>
      )}

      {tab === "docs" && <TablaDocumentos filas={filasDocs} faena={c.faena.nombre} />}

      {tab === "empresa" && (
        <ListaEmpresa
          docs={Api.items(docs)}
          titulo={`Acreditación de empresa — ${c.nombre}`}
          sub={`${empresaNombre || "Tu empresa"} · ${c.faena.nombre} · ${c.faena.mandante}`}
          pct={c.stats.docs_empresa.total ? Math.round((c.stats.docs_empresa.ok / c.stats.docs_empresa.total) * 100) : 0}
          ok={c.stats.docs_empresa.ok}
          total={c.stats.docs_empresa.total}
          onSubir={subir}
          onDescargar={descargar}
          onEjemplo={(clave) => {
            if (!clave) { setError("Este documento todavía no tiene un ejemplo."); return; }
            Api.catalogo.ejemplo(clave).then(setEjemplo).catch((e) => setError(Api.mensajeError(e)));
          }}
          onQuitar={async (docId, archivoId) => {
            setError("");
            try {
              await Api.documentos.eliminarArchivo(docId, archivoId);
              cargarDocs();
            } catch (e) { setError(Api.mensajeError(e)); }
          }}
          subiendo={subiendo}
          analizandoId={analizandoId}
        />
      )}

      {tab === "personal" && (
        <>
          <PanelPersonal
            items={Api.items(personal)}
            faena={c.faena.nombre}
            cumplimiento={c.stats.cumplimiento_pct}
            alertas={alertasTop}
            docs={filasDocs}
            plataformas={plats.map((p) => p.nombre)}
            contratoId={id}
            contratoNombre={c.nombre}
            cargosLista={vinculosReq?.cargos ?? []}
            requisitosPreview={reqsContrato.filter((r) => r.ambito === "personal").map((r) => r.titulo)}
            onCreado={(sid, extra) => {
              setAviso(`Trabajador creado${extra.documentos ? ` con ${extra.documentos} requisitos` : ""}${extra.cargoCreado ? " · cargo nuevo registrado" : ""}.`);
              cargar();
              Api.contratos.personal(id, { page, page_size: 50 }).then(setPersonal).catch(() => {});
              Api.documentos.listar({ contrato_id: id, page: 1, page_size: 100 }).then((p) => setFilasDocs(p.items)).catch(() => {});
              void sid;
            }}
          />
          {personal && <Paginador page={personal.page} totalPaginas={personal.total_pages} total={personal.total} etiqueta="trabajadores" onPagina={setPage} />}
        </>
      )}
      {tab === "equipos" && (
        <>
          <PanelEquipos
            items={Api.items(equipos)}
            faena={c.faena.nombre}
            cumplimiento={c.stats.cumplimiento_pct}
            docs={filasDocs}
            plataformas={plats.map((p) => p.nombre)}
            contratoId={id}
            contratoNombre={c.nombre}
            requisitosPreview={reqsContrato.filter((r) => r.ambito === "equipo").map((r) => r.titulo)}
            onCreado={(sid, extra) => {
              setAviso(`Equipo creado${extra.documentos ? ` con ${extra.documentos} requisitos` : ""}.`);
              cargar();
              Api.contratos.equipos(id, { page, page_size: 50 }).then(setEquipos).catch(() => {});
              Api.documentos.listar({ contrato_id: id, page: 1, page_size: 100 }).then((p) => setFilasDocs(p.items)).catch(() => {});
              void sid;
            }}
          />
          {equipos && <Paginador page={equipos.page} totalPaginas={equipos.total_pages} total={equipos.total} etiqueta="equipos" onPagina={setPage} />}
        </>
      )}

      {tab === "licencia" && (
        <PanelLicencia
          conductores={Api.items(conductores)}
          faena={c.faena.nombre}
          sel={conductorSel}
          onSel={setConductorSel}
          docs={emsipor}
          onSubir={subir}
          onEjemplo={(clave) => {
            if (!clave) { setError("Este documento todavía no tiene un ejemplo."); return; }
            Api.catalogo.ejemplo(clave).then(setEjemplo).catch((e) => setError(Api.mensajeError(e)));
          }}
          onQuitar={async (docId, archivoId) => {
            setError("");
            try {
              await Api.documentos.eliminarArchivo(docId, archivoId);
              if (conductorSel) {
                const chk = await Api.personal.documentos(conductorSel);
                setEmsipor(chk.documentos_emsipor ?? []);
              }
            } catch (e) { setError(Api.mensajeError(e)); }
          }}
          subiendo={subiendo}
          analizandoId={analizandoId}
        />
      )}

      {tab === "requisitos" && (
        <PanelRequisitosContrato
          vinculos={vinculosReq?.items ?? []}
          requisitos={reqsContrato}
          cargos={vinculosReq?.cargos ?? []}
          base={kpisReq.base}
          personalizados={kpisReq.personalizados}
          contratoId={id}
          areas={areasDemo}
          onAgregar={async (body) => {
            await Api.contratos.crearRequisitos(id, body);
            cargarRequisitos();
          }}
          onEliminar={async (rid) => {
            await Api.contratos.eliminarRequisito(id, rid);
            cargarRequisitos();
          }}
          onConfirmados={() => {
            cargarRequisitos();
            setAviso("Requisitos de Carpeta de Arranque confirmados.");
          }}
        />
      )}

      {tab === "alertas" && (
        <>
          <PanelConfigAlertasIA contratoId={id} codigo={c.codigo || c.nombre} faena={c.faena.nombre} />
          <PanelAlertas items={Api.items(alertas)} faena={c.faena.nombre} />
          {alertas && <Paginador page={alertas.page} totalPaginas={alertas.total_pages} total={alertas.total} etiqueta="alertas" onPagina={setPage} />}
        </>
      )}

      {tab === "laboral" && (
        <ControlLaboral contratoFiltro={c.nombre} contratoNombre={c.nombre} />
      )}

      {tab === "usuarios" && (
        <PanelUsuariosContrato
          contratoId={id}
          contratoNombre={c.nombre}
          usuarios={usuariosEmp}
          contratos={listaContratos}
          esCompany={currentUser()?.role === "company" || currentUser()?.role === "admin"}
          onInvitar={async (body) => {
            await Api.empresa.invitar(body);
            setUsuariosEmp(await Api.paginarTodo<UsuarioEmpresa>((p, ps) =>
              Api.empresa.usuarios({ page: p, page_size: ps })));
            setAviso("Usuario invitado al contrato.");
          }}
          onEditar={async (uid, cambios) => {
            await Api.empresa.editarUsuario(uid, cambios);
            setUsuariosEmp(await Api.paginarTodo<UsuarioEmpresa>((p, ps) =>
              Api.empresa.usuarios({ page: p, page_size: ps })));
            setAviso("Acceso actualizado.");
          }}
          onToggle={async (u) => {
            if (u.activo) await Api.empresa.desactivarUsuario(u.id);
            else await Api.empresa.editarUsuario(u.id, { activo: true });
            setUsuariosEmp(await Api.paginarTodo<UsuarioEmpresa>((p, ps) =>
              Api.empresa.usuarios({ page: p, page_size: ps })));
          }}
        />
      )}

      {tab === "historial" && (
        <>
          <PanelHistorial items={Api.items(hist)} />
          {hist && <Paginador page={hist.page} totalPaginas={hist.total_pages} total={hist.total} etiqueta="movimientos" onPagina={setPage} />}
        </>
      )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm">
        <Link href="/contratos" className="font-medium text-[#3D62F5] hover:underline">← Volver al listado de contratos</Link>
        <span className="text-xs text-slate-400">
          {c.fecha_inicio ? `Inicio ${new Date(c.fecha_inicio).toLocaleDateString("es-CL")}` : "Contrato"}
          {empresaNombre ? ` · ${empresaNombre}` : ""}
        </span>
      </div>

      <Modal abierto={editando} titulo="Editar contrato" onCerrar={() => setEditando(false)}>
        <form onSubmit={guardarContrato} className="space-y-3">
          <Campo etiqueta="Nombre">
            <input className="input" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
          </Campo>
          <Campo etiqueta="N° de contrato">
            <input className="input" value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.value })} />
          </Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo etiqueta="Inicio">
              <input type="date" className="input" value={form.fecha_inicio} onChange={(e) => setForm({ ...form, fecha_inicio: e.target.value })} />
            </Campo>
            <Campo etiqueta="Término">
              <input type="date" className="input" value={form.fecha_termino} onChange={(e) => setForm({ ...form, fecha_termino: e.target.value })} />
            </Campo>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.renovacion} onChange={(e) => setForm({ ...form, renovacion: e.target.checked })} />
            Renovación automática
          </label>
          <button className="btn-primary w-full" disabled={guardando}>{guardando ? "Guardando…" : "Guardar cambios"}</button>
        </form>
      </Modal>

      <Modal abierto={nuevaPlat} titulo="Agregar plataforma" onCerrar={() => setNuevaPlat(false)}>
        <form onSubmit={crearPlataforma} className="space-y-3">
          <Campo etiqueta="Nombre">
            <input className="input" value={formPlat.nombre} onChange={(e) => setFormPlat({ ...formPlat, nombre: e.target.value })} required />
          </Campo>
          <Campo etiqueta="Descripción">
            <input className="input" value={formPlat.descripcion} onChange={(e) => setFormPlat({ ...formPlat, descripcion: e.target.value })} />
          </Campo>
          <Campo etiqueta="URL">
            <input className="input" placeholder="https://" value={formPlat.url} onChange={(e) => setFormPlat({ ...formPlat, url: e.target.value })} />
          </Campo>
          <button className="btn-primary w-full" disabled={guardando}>{guardando ? "Guardando…" : "Agregar"}</button>
        </form>
      </Modal>

      <Modal abierto={!!gestion} titulo={gestion ? `Cuentas · ${gestion.nombre}` : "Cuentas"} onCerrar={() => setGestion(null)} ancho="max-w-xl">
        {gestion && (
          <div className="space-y-4">
            {cuentas.length === 0 && <p className="text-sm text-slate-500">Sin cuentas registradas.</p>}
            <ul className="space-y-2">
              {cuentas.map((u) => (
                <li key={u.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm">
                  <div>
                    <div className="font-medium">{u.nombre}</div>
                    <div className="text-xs text-slate-500">{u.usuario}</div>
                  </div>
                  <Chip estado={u.estado} />
                </li>
              ))}
            </ul>
            <form onSubmit={crearCuenta} className="space-y-3 border-t border-slate-100 pt-3">
              <Campo etiqueta="Titular">
                <input className="input" value={formCuenta.nombre} onChange={(e) => setFormCuenta({ ...formCuenta, nombre: e.target.value })} required />
              </Campo>
              <Campo etiqueta="Usuario">
                <input className="input" value={formCuenta.usuario} onChange={(e) => setFormCuenta({ ...formCuenta, usuario: e.target.value })} required />
              </Campo>
              <Campo etiqueta="Contraseña">
                <input type="password" className="input" minLength={8} value={formCuenta.password} onChange={(e) => setFormCuenta({ ...formCuenta, password: e.target.value })} required />
              </Campo>
              <button className="btn-primary w-full" disabled={guardando}>{guardando ? "Guardando…" : "Agregar cuenta"}</button>
            </form>
          </div>
        )}
      </Modal>

      <VisorEjemplo ejemplo={ejemplo} onCerrar={() => setEjemplo(null)} />

      <Modal abierto={!!review} titulo="Revisión IA" onCerrar={() => setReview(null)} ancho="max-w-xl">
        {review && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <Chip estado={review.status === "failed" ? "failed"
                : review.resultado === "validado" ? "ok"
                : review.resultado === "con_errores" ? "venc" : "porvenc"}
                texto={review.resultado ?? review.status} />
              {review.confianza != null && (
                <span className="text-sm text-slate-500">Confianza: {(review.confianza * 100).toFixed(0)}%</span>
              )}
            </div>
            {review.accion_aplicada && (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
                Acción aplicada: {review.accion_aplicada}
              </p>
            )}
            <ul className="space-y-2 text-sm">
              {review.hallazgos.map((h, i) => (
                <li key={i} className="rounded-lg bg-slate-50 px-3 py-2">
                  {h.tipo === "error" ? "⛔" : h.tipo === "warning" ? "⚠️" : "✅"} {h.mensaje}
                </li>
              ))}
            </ul>
            <button className="btn-primary w-full" onClick={() => setReview(null)}>Entendido</button>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function ContratoDetalle() {
  return (
    <Suspense fallback={<Spinner />}>
      <ContratoDetalleInner />
    </Suspense>
  );
}

const ACCESO: Record<string, { texto: string; pill: string; dot: string; nota: string; aviso: string }> = {
  activa: { texto: "Activa", pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500", nota: "#15803d", aviso: "Acceso habilitado" },
  solicitada: { texto: "Solicitada", pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500", nota: "#b45309", aviso: "Acceso solicitado — pendiente" },
  sin_acceso: { texto: "Sin acceso", pill: "bg-red-50 text-red-700", dot: "bg-red-500", nota: "#b91c1c", aviso: "Requiere habilitación" },
};

function idPlataforma(p: PlataformaContrato): string | null {
  return p.id ?? p.faena_plataforma_id ?? null;
}

function iniciales(nombre: string): string {
  const partes = nombre.split(/\s+/).filter(Boolean);
  const sigla = (partes.length > 1 ? partes.map((p) => p[0]).join("") : nombre).slice(0, 4);
  return sigla.toUpperCase();
}

function fmtDia(iso: string | null): string {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("es-CL");
}

function calcularVigencia(inicio: string | null, termino: string | null) {
  const a = inicio ? new Date(inicio.slice(0, 10) + "T00:00:00") : null;
  const b = termino ? new Date(termino.slice(0, 10) + "T00:00:00") : null;
  if (!a || !b || Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()) || b <= a) return null;
  const dia = 86400000;
  const total = Math.max(1, Math.round((b.getTime() - a.getTime()) / dia));
  const transcurridos = Math.min(total, Math.max(0, Math.round((Date.now() - a.getTime()) / dia)));
  const restantes = Math.max(0, Math.round((b.getTime() - Date.now()) / dia));
  const meses = Math.max(1, Math.round(total / 30));
  return { total, transcurridos, restantes, meses, pct: Math.round((transcurridos / total) * 100) };
}

function Atajo({ titulo, valor, sub, onIr }: { titulo: string; valor: string; sub: string; onIr: () => void }) {
  return (
    <button type="button" onClick={onIr} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-[#3D62F5] hover:bg-white">
      <div className="text-xs font-medium text-slate-500">{titulo}</div>
      <div className="mt-1 text-xl font-extrabold text-slate-900">{valor}</div>
      <div className="text-xs text-slate-500">{sub} · Ver →</div>
    </button>
  );
}

function contar(filas: DocumentoFila[], tipo: "contrato" | "trabajador" | "equipo") {
  const mias = filas.filter((d) => (d.dueno?.tipo ?? "contrato") === tipo);
  return { total: mias.length, vencidos: mias.filter((d) => d.estado_calc === "venc").length };
}


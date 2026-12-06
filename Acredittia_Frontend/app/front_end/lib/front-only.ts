/** Estado local de las vistas que Gonzalo pidió y el backend aún no cubre. */

export type EstadoLab =
  | "pendiente"
  | "cargado"
  | "aprobado"
  | "observado"
  | "rechazado";

export type PeriodoLab = {
  id: string;
  etiqueta: string;
  desde: string;
  hasta: string;
  cierra: string;
  estado: "abierto" | "cerrado" | "planificado";
};

export type DocLab = {
  id: string;
  periodoId: string;
  titulo: string;
  contrato: string;
  sujeto: string;
  tipoSujeto: "empresa" | "trabajador";
  estado: EstadoLab;
  archivo?: string;
  observaciones: { id: string; autor: string; texto: string; at: string; tipo: "observacion" | "correccion" | "aprobacion" | "rechazo" | "carga" }[];
};

export type PeriodoNuevo = { etiqueta: string; desde: string; hasta: string; cierra: string };

const KEY_LAB = "acredittia.front.laboral.v1";
const KEY_ADC = "acredittia.front.adc-contratos.v1";
const KEY_CORREO = "acredittia.front.correo-alertas.v1";

function leer<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function escribir(key: string, valor: unknown) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(valor));
}

const PERIODOS_SEED: PeriodoLab[] = [
  { id: "2026-09", etiqueta: "Septiembre 2026", desde: "2026-09-01", hasta: "2026-09-30", cierra: "2026-10-05", estado: "cerrado" },
  { id: "2026-10", etiqueta: "Octubre 2026", desde: "2026-10-01", hasta: "2026-10-31", cierra: "2026-11-05", estado: "abierto" },
  { id: "2026-11", etiqueta: "Noviembre 2026", desde: "2026-11-01", hasta: "2026-11-30", cierra: "2026-12-05", estado: "planificado" },
];

const DOCS_SEED: DocLab[] = [
  doc("d1", "2026-10", "Libro de remuneraciones", "Contrato de Servicio", "Tiex SpA", "empresa", "aprobado", "libro-oct.pdf"),
  doc("d2", "2026-10", "Cotizaciones AFP", "Contrato de Servicio", "Tiex SpA", "empresa", "cargado", "afp-oct.pdf"),
  doc("d3", "2026-10", "Cotizaciones de salud", "Contrato de Servicio", "Tiex SpA", "empresa", "observado", "salud-oct.pdf",
    [{ id: "o1", autor: "Auditoría", texto: "Falta la planilla de 3 trabajadores nuevos.", at: "2026-10-20T11:10:00", tipo: "observacion" }]),
  doc("d4", "2026-10", "Certificado Mutual", "Contrato de Servicio", "Tiex SpA", "empresa", "pendiente"),
  doc("d5", "2026-10", "F30-1 Dirección del Trabajo", "Contrato de Servicio", "Tiex SpA", "empresa", "pendiente"),
  doc("d6", "2026-10", "Contrato de trabajo", "Contrato de Servicio", "Roberto Díaz Soto", "trabajador", "cargado", "ct-roberto.pdf"),
  doc("d7", "2026-10", "Liquidación de sueldo", "Contrato de Servicio", "Roberto Díaz Soto", "trabajador", "pendiente"),
  doc("d8", "2026-10", "Asistencia del período", "Contrato de Servicio", "Roberto Díaz Soto", "trabajador", "rechazado", "asistencia.xls",
    [{ id: "o2", autor: "Auditoría", texto: "Las horas extras no coinciden con el libro.", at: "2026-10-22T09:00:00", tipo: "rechazo" }]),
  doc("d9", "2026-09", "Libro de remuneraciones", "Contrato de Servicio", "Tiex SpA", "empresa", "aprobado", "libro-sep.pdf"),
  doc("d10", "2026-09", "Cotizaciones AFP", "Contrato de Servicio", "Tiex SpA", "empresa", "aprobado", "afp-sep.pdf"),
];

function doc(
  id: string, periodoId: string, titulo: string, contrato: string, sujeto: string,
  tipoSujeto: "empresa" | "trabajador", estado: EstadoLab, archivo?: string,
  observaciones: DocLab["observaciones"] = [],
): DocLab {
  return { id, periodoId, titulo, contrato, sujeto, tipoSujeto, estado, archivo, observaciones };
}

export type EstadoLaboral = { periodos: PeriodoLab[]; docs: DocLab[] };

export function cargarLaboral(): EstadoLaboral {
  const seed = { periodos: PERIODOS_SEED, docs: DOCS_SEED };
  const saved = leer<EstadoLaboral>(KEY_LAB, seed);
  if (!saved.periodos?.length) return seed;
  return saved;
}

export function guardarLaboral(estado: EstadoLaboral) {
  escribir(KEY_LAB, estado);
}

export function kpisLaboral(docs: DocLab[]) {
  const n = docs.length || 1;
  const cuenta = (e: EstadoLab) => docs.filter((d) => d.estado === e).length;
  const aprobados = cuenta("aprobado");
  const observados = cuenta("observado");
  const rechazados = cuenta("rechazado");
  const pendientes = cuenta("pendiente") + cuenta("cargado");
  return {
    total: docs.length,
    aprobados,
    observados,
    rechazados,
    pendientes,
    pct: Math.round((aprobados / n) * 100),
  };
}

export type ExtraContratos = Record<string, string[]>;

export function cargarAdcExtras(): ExtraContratos {
  return leer<ExtraContratos>(KEY_ADC, {});
}

export function guardarAdcExtras(mapa: ExtraContratos) {
  escribir(KEY_ADC, mapa);
}

export type ReglaCorreo = {
  evento: string;
  descripcion: string;
  jefe: boolean;
  adc: boolean;
  ventanaDias: 7 | 15 | 30;
  activo: boolean;
};

export const REGLAS_CORREO_SEED: ReglaCorreo[] = [
  { evento: "vence_30", descripcion: "Documentos que vencen en la ventana configurada", jefe: true, adc: true, ventanaDias: 30, activo: true },
  { evento: "faltantes", descripcion: "Documentos obligatorios aún sin cargar", jefe: true, adc: true, ventanaDias: 15, activo: true },
  { evento: "vencidos", descripcion: "Documentos ya vencidos", jefe: true, adc: true, ventanaDias: 7, activo: true },
  { evento: "periodo_cierra", descripcion: "Período laboral próximo a cerrar", jefe: true, adc: false, ventanaDias: 7, activo: true },
  { evento: "observado", descripcion: "Documento laboral observado o rechazado", jefe: false, adc: true, ventanaDias: 7, activo: true },
];

export function cargarReglasCorreo(): ReglaCorreo[] {
  return leer(KEY_CORREO, REGLAS_CORREO_SEED);
}

export function guardarReglasCorreo(reglas: ReglaCorreo[]) {
  escribir(KEY_CORREO, reglas);
}

export const AUDITORIA_SEED = [
  { id: "a1", cuando: "2026-10-24 18:12", quien: "demo@acredittia.cl", accion: "Descargó", detalle: "Póliza RC · Contrato de Servicio", sensible: true },
  { id: "a2", cuando: "2026-10-24 17:40", quien: "admin@acredittia.cl", accion: "Cambió rol", detalle: "ADC → Jefe · Carolina Soto", sensible: false },
  { id: "a3", cuando: "2026-10-24 16:05", quien: "demo@acredittia.cl", accion: "Invitó usuario", detalle: "ADC a Contrato de Servicio", sensible: false },
  { id: "a4", cuando: "2026-10-23 11:22", quien: "admin@acredittia.cl", accion: "Impersonó", detalle: "Entró como Tiex SpA", sensible: true },
  { id: "a5", cuando: "2026-10-23 09:01", quien: "sistema", accion: "Inicio de sesión", detalle: "demo@acredittia.cl · Santiago", sensible: false },
  { id: "a6", cuando: "2026-10-22 19:44", quien: "demo@acredittia.cl", accion: "Eliminó archivo", detalle: "Asistencia octubre · Roberto Díaz", sensible: true },
];

export const SAAS_SEED = {
  empresasActivas: 18,
  usuariosActivos: 142,
  sesionesMes: 980,
  minutosPromedio: 24,
  docsProcesados: 4120,
  bajaActividad: 3,
  evolucion: [
    { mes: "May", empresas: 11, usuarios: 70, docs: 1800 },
    { mes: "Jun", empresas: 13, usuarios: 88, docs: 2200 },
    { mes: "Jul", empresas: 14, usuarios: 101, docs: 2650 },
    { mes: "Ago", empresas: 16, usuarios: 118, docs: 3100 },
    { mes: "Sep", empresas: 17, usuarios: 130, docs: 3680 },
    { mes: "Oct", empresas: 18, usuarios: 142, docs: 4120 },
  ],
};

export const SALUD_SEED = [
  { empresa: "Andes Transportes", motivo: "Acreditación bajo 40%", nivel: "critica", contratos: 2, vencidos: 31 },
  { empresa: "Servimin Ltda.", motivo: "Sin actividad hace 21 días", nivel: "alta", contratos: 1, vencidos: 4 },
  { empresa: "Tiex SpA", motivo: "12 documentos por vencer en 15 días", nivel: "media", contratos: 3, vencidos: 2 },
  { empresa: "NorSur Operaciones", motivo: "Período laboral sin cerrar", nivel: "media", contratos: 1, vencidos: 0 },
];

export const BUSQUEDA_SEED = [
  { tipo: "Empresa", nombre: "Tiex SpA", extra: "RUT 76.543.210-9 · 3 contratos" },
  { tipo: "Contrato", nombre: "Contrato de Servicio", extra: "Los Pelambres · COD-79223" },
  { tipo: "Trabajador", nombre: "Roberto Díaz Soto", extra: "12.345.678-5 · Operador de equipo" },
  { tipo: "Usuario", nombre: "demo@acredittia.cl", extra: "Jefe de acreditaciones" },
];

/* ─── Demo Gonzalo: chat, docs faena, arranque, agentes, áreas, multi-contrato ─── */

const KEY_DEMO = "acredittia.front.demo-contrato.v1";
const KEY_MULTI = "acredittia.front.multi-contrato.v1";
const KEY_REUSO = "acredittia.front.reuso-docs.v1";
const KEY_AREAS_REQ = "acredittia.front.req-areas.v1";

export type MsgChat = { id: string; rol: "ia" | "user"; texto: string; at: string };

export type DocFaena = {
  id: string;
  titulo: string;
  tipo: string;
  version: string;
  fecha: string;
  requisitos: number;
  fuente: "Mandante" | "Empresa";
};

export type ReqTerrenoLocal = {
  id: string;
  texto: string;
  fuente: string;
  efecto: "alerta" | "informativo";
  alertas: number;
};

export type AlertaTerreno = {
  id: string;
  texto: string;
  fuente: string;
  sujeto: string;
};

export type ItemArranque = {
  id: string;
  ambito: "empresa" | "personal" | "equipo";
  titulo: string;
  obligatorio: boolean;
  cargado: boolean;
  archivo?: string;
};

export type MsgAgente = { id: string; de: "agente" | "trabajador"; texto: string; at: string; adjunto?: string };

export type ConvAgente = {
  id: string;
  nombre: string;
  telefono: string;
  cargo: string;
  estado: "al_dia" | "esperando" | "respondio";
  ultimo: string;
  preview: string;
  msgs: MsgAgente[];
};

export type EncargadoArea = { iniciales: string; nombre: string; email: string };

export type AreaContrato = {
  id: string;
  nombre: string;
  requisitos: number;
  avisos: number;
  encargados: EncargadoArea[];
};

export type ConfigAlertasIA = {
  canalCorreo: boolean;
  canalWhatsapp: boolean;
  copiaAcreditaciones: boolean;
  diasVencimiento: number;
  diasFaltantes: number;
  areas: AreaContrato[];
  /** grupo de requisitos → areaId */
  mapping: Record<string, string>;
};

export type EstadoDemoContrato = {
  chat: MsgChat[];
  docsFaena: DocFaena[];
  terreno: ReqTerrenoLocal[];
  alertasTerreno: AlertaTerreno[];
  arranque: ItemArranque[];
  agentes: ConvAgente[];
  alertasCfg: ConfigAlertasIA;
};

function seedDemo(codigo: string): EstadoDemoContrato {
  const now = new Date().toISOString();
  return {
    chat: [
      {
        id: "m0",
        rol: "ia",
        texto: `Hola, soy el asistente del contrato ${codigo}. Puedo responderte sobre el estado, vencimientos y alertas, y también agregar o eliminar requisitos. ¿Qué necesitas?`,
        at: now,
      },
    ],
    docsFaena: [
      { id: "df1", titulo: "Estándar de Vehículos y Camiones — Transporte de Carga", tipo: "Estándar", version: "Rev. 5", fecha: "01 mar 2026", requisitos: 6, fuente: "Mandante" },
      { id: "df2", titulo: "Estándar de Acreditación de Contratistas — Los Pelambres", tipo: "Estándar", version: "Rev. 7", fecha: "15 ene 2026", requisitos: 2, fuente: "Mandante" },
      { id: "df3", titulo: "Reglamento de Tránsito Faena v.16", tipo: "Reglamento", version: "v.16", fecha: "10 feb 2026", requisitos: 3, fuente: "Mandante" },
      { id: "df4", titulo: "Manual de Emergencias y Evacuación", tipo: "Manual", version: "Rev. 3", fecha: "20 ene 2026", requisitos: 1, fuente: "Mandante" },
    ],
    terreno: [
      { id: "rt1", texto: "Antigüedad máxima de vehículos y equipos: 10 años", fuente: "Estándar de Vehículos y Camiones — Transporte de Carga", efecto: "alerta", alertas: 2 },
      { id: "rt2", texto: "Láminas reflectantes según plano MLP", fuente: "Estándar de Vehículos y Camiones — Transporte de Carga", efecto: "informativo", alertas: 0 },
      { id: "rt3", texto: "Inducción general obligatoria antes del primer ingreso", fuente: "Estándar de Acreditación de Contratistas — Los Pelambres", efecto: "informativo", alertas: 0 },
      { id: "rt4", texto: "Velocidad máxima en caminos internos 40 km/h", fuente: "Reglamento de Tránsito Faena v.16", efecto: "informativo", alertas: 0 },
    ],
    alertasTerreno: [
      { id: "at1", texto: "Camión Tolva Mercedes-Benz Arocs 4145 (SBXC-34) es del año 2014: tiene 12 años y supera la antigüedad máxima de 10 años.", fuente: "Estándar de Vehículos y Camiones — Transporte de Carga", sujeto: "SBXC-34" },
      { id: "at2", texto: "Tracto-camión Actros 2653 + semirremolque tolva (SKLW-73) es del año 2015: tiene 11 años y supera la antigüedad máxima de 10 años.", fuente: "Estándar de Vehículos y Camiones — Transporte de Carga", sujeto: "SKLW-73" },
    ],
    arranque: [
      itemArr("a1", "empresa", "Contrato u Orden de Compra Firmada", true, true, "contrato-oc.pdf"),
      itemArr("a2", "empresa", "Boleta de Garantía de Fiel Cumplimiento", true, false),
      itemArr("a3", "empresa", "Póliza de Seguro de Responsabilidad Civil", true, false),
      itemArr("a4", "empresa", "Programa de Trabajo / Carta Gantt", true, true, "gantt.pdf"),
      itemArr("a5", "empresa", "Matriz de Riesgos del Proyecto (IPER)", true, false),
      itemArr("a6", "empresa", "Plan de Prevención de Riesgos HSE", true, false),
      itemArr("a7", "empresa", "Procedimientos de Trabajo Seguro del Servicio", true, false),
      itemArr("a8", "empresa", "Organigrama del Proyecto", false, false),
      itemArr("a9", "personal", "Nómina Inicial de Personal del Proyecto", true, true, "nomina.pdf"),
      itemArr("a10", "personal", "Registro de Inducción General de Arranque", true, false),
      itemArr("a11", "personal", "Charla de Riesgos Específicos del Proyecto", true, false),
      itemArr("a12", "equipo", "Listado de Equipos del Contrato", true, false),
      itemArr("a13", "equipo", "Certificado de Revisión Técnica de Ingreso", true, false),
    ],
    agentes: [
      conv("c1", "Rivas Contreras Juan Pablo", "+56 9 9362 8718", "Operador Camión Tolva", "al_dia", "Hace 5 días", "Excelente", [
        { id: "1", de: "agente", texto: "Hola Juan, soy el asistente de acreditación. ¿Me puedes enviar tu Cédula de Identidad?", at: "09:35" },
        { id: "2", de: "trabajador", texto: "Buenas, perfecto", at: "10:29" },
        { id: "3", de: "trabajador", texto: "IMG_2674.jpg", at: "13:50", adjunto: "IMG_2674.jpg" },
        { id: "4", de: "agente", texto: "Recibido. Cédula legible y vigente. Ya quedó cargada.", at: "15:37" },
      ]),
      conv("c2", "Gallardo Pérez Luis", "+56 9 8123 4455", "Conductor", "esperando", "Hace 4 días", "Agente: Perfecto, te dejo un recordatorio…", [
        { id: "1", de: "agente", texto: "Luis, tu Anexo de Contrato está vencido. ¿Cuándo lo renuevas?", at: "11:00" },
        { id: "2", de: "trabajador", texto: "La próxima semana tengo hora", at: "11:20" },
        { id: "3", de: "agente", texto: "Perfecto, te dejo un recordatorio para ese día.", at: "11:22" },
      ]),
      conv("c3", "Bravo Díaz Sergio", "+56 9 7001 2233", "Ayudante", "respondio", "Hace 4 días", "Lo tengo en la casa, en la tarde te lo mando", [
        { id: "1", de: "agente", texto: "Sergio, falta tu Contrato de Trabajo. ¿Lo tienes a mano?", at: "08:10" },
        { id: "2", de: "trabajador", texto: "Lo tengo en la casa, en la tarde te lo mando", at: "08:40" },
      ]),
    ],
    alertasCfg: {
      canalCorreo: true,
      canalWhatsapp: true,
      copiaAcreditaciones: true,
      diasVencimiento: 30,
      diasFaltantes: 7,
      areas: [
        area("seg", "Seguridad", 2, 3, [{ iniciales: "CR", nombre: "Carolina Rojas", email: "carolina.rojas@demospa.cl" }, { iniciales: "LP", nombre: "Luis Pizarro", email: "luis.pizarro@demospa.cl" }]),
        area("cap", "Capacitaciones", 4, 6, [{ iniciales: "FA", nombre: "Felipe Araya", email: "felipe.araya@demospa.cl" }]),
        area("rrhh", "Recursos Humanos", 7, 12, [{ iniciales: "PF", nombre: "Paula Fuentes", email: "rrhh@acredittia.cl" }]),
        area("mant", "Mantención y Flota", 10, 16, [{ iniciales: "MD", nombre: "Marcelo Díaz", email: "marcelo.diaz@demospa.cl" }]),
        area("prev", "Prevención de Riesgos", 10, 3, [{ iniciales: "AC", nombre: "Andrea Castillo", email: "andrea.castillo@demospa.cl" }]),
        area("acre", "Acreditaciones", 0, 0, [{ iniciales: "JS", nombre: "José Soto", email: "jose.soto@demospa.cl" }]),
      ],
      mapping: {
        "Exámenes médicos": "seg",
        "Cursos y capacitaciones": "cap",
        "Documentos laborales y personales": "rrhh",
        "Vehículos y equipos": "mant",
        "Empresa y SSO": "prev",
      },
    },
  };
}

function itemArr(
  id: string, ambito: ItemArranque["ambito"], titulo: string, obligatorio: boolean, cargado: boolean, archivo?: string,
): ItemArranque {
  return { id, ambito, titulo, obligatorio, cargado, archivo };
}

function conv(
  id: string, nombre: string, telefono: string, cargo: string,
  estado: ConvAgente["estado"], ultimo: string, preview: string, msgs: MsgAgente[],
): ConvAgente {
  return { id, nombre, telefono, cargo, estado, ultimo, preview, msgs };
}

function area(id: string, nombre: string, requisitos: number, avisos: number, encargados: EncargadoArea[]): AreaContrato {
  return { id, nombre, requisitos, avisos, encargados };
}

type DemoStore = Record<string, EstadoDemoContrato>;

export function cargarDemoContrato(contratoId: string, codigo = "CT"): EstadoDemoContrato {
  const all = leer<DemoStore>(KEY_DEMO, {});
  if (!all[contratoId]) {
    all[contratoId] = seedDemo(codigo);
    escribir(KEY_DEMO, all);
  }
  return all[contratoId];
}

export function guardarDemoContrato(contratoId: string, estado: EstadoDemoContrato) {
  const all = leer<DemoStore>(KEY_DEMO, {});
  all[contratoId] = estado;
  escribir(KEY_DEMO, all);
}

/** personaKey (rut o id) → lista de contratoIds extras (además del API). */
export type MultiContratoMap = Record<string, string[]>;

export function cargarMultiContrato(): MultiContratoMap {
  return leer(KEY_MULTI, {});
}

export function guardarMultiContrato(mapa: MultiContratoMap) {
  escribir(KEY_MULTI, mapa);
}

/** docKey (rut|titulo) → contratoIds donde se reutiliza. */
export type ReusoDocsMap = Record<string, string[]>;

export function cargarReusoDocs(): ReusoDocsMap {
  return leer(KEY_REUSO, {});
}

export function guardarReusoDocs(mapa: ReusoDocsMap) {
  escribir(KEY_REUSO, mapa);
}

/** requisitoId → areaId (overlay local sobre requisitos del API). */
export type AreasReqMap = Record<string, string>;

export function cargarAreasReq(contratoId: string): AreasReqMap {
  const all = leer<Record<string, AreasReqMap>>(KEY_AREAS_REQ, {});
  return all[contratoId] ?? {};
}

export function guardarAreasReq(contratoId: string, mapa: AreasReqMap) {
  const all = leer<Record<string, AreasReqMap>>(KEY_AREAS_REQ, {});
  all[contratoId] = mapa;
  escribir(KEY_AREAS_REQ, all);
}

export const GRUPOS_REQ_AREA = [
  "Exámenes médicos",
  "Cursos y capacitaciones",
  "Documentos laborales y personales",
  "Vehículos y equipos",
  "Empresa y SSO",
] as const;

export function responderChatLocal(pregunta: string, ctx: { codigo: string; faena: string }): string {
  const q = pregunta.toLowerCase();
  if (/vence|vencim|30/.test(q)) {
    return `En los próximos 30 días hay 1 documento por vencer en ${ctx.faena} y 4 ya vencidos. Revisa la pestaña Alertas IA o Documentos.`;
  }
  if (/alerta/.test(q)) {
    return "Hay alertas activas por antigüedad de equipos (Documentos Faena) y documentos laborales vencidos. Prioriza Mantención y Flota y Recursos Humanos.";
  }
  if (/bloquead|falta.*rivas|quién|quien/.test(q)) {
    return "Nadie está bloqueado ahora. Rivas Contreras Juan Pablo está acreditado al 100%. Gallardo Pérez Luis tiene Anexo vencido (esperando respuesta del agente).";
  }
  if (/agrega|añade|agregar/.test(q)) {
    return "Para agregar un requisito ve a 📐 Requisitos, elige la plataforma (o Carpeta de Arranque / Otro) y pulsa + Agregar. También puedes marcarlo como opcional.";
  }
  if (/elimina|quitar|borra/.test(q)) {
    return "Para eliminar un requisito abre 📐 Requisitos, busca el ítem y usa Eliminar. Si es de Carpeta de Arranque, también puedes quitarlo en esa pestaña.";
  }
  if (/lista|requisitos del contrato|cómo va|como va|estado/.test(q)) {
    return `El contrato ${ctx.codigo} en ${ctx.faena} está en progreso: personal ~73% acreditado y equipos ~57%. La Carpeta de Arranque aún no está completa.`;
  }
  return `Entendido. Sobre «${pregunta.trim()}»: revisa Resumen para el panorama, Alertas IA para avisos por área, o Requisitos para vincular cada ítem a una plataforma / arranque / opcional.`;
}


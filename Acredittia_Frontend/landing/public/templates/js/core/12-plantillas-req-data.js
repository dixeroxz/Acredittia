/* =================== PLANTILLAS DE REQUISITOS =================== */
// Empresa — Los Pelambres (Antofagasta Minerals) — 10 documentos
const REQ_EMPRESA=[
  {t:'Contrato de Servicio',o:true,ej:'contrato'},
  {t:'Estrategias de Control de Seguridad y Salud Ocupacional',o:true,ej:'programa'},
  {t:'Declaración del Representante Legal',o:true,ej:'mutual'},
  {t:'Reunión de Arranque',o:true,ej:'rioshs'},
  {t:'Programa de Trabajo SSO',o:true,ej:'programa'},
  {t:'Copia Carta Inicio Actividades SERNAGEOMIN',o:true,ej:'sii'},
  {t:'Matriz de Riesgo',o:true,ej:'f30'},
  {t:'Procedimiento de Emergencia',o:true,ej:'seguro'},
  {t:'Certificado Ley 16.744',o:true,ej:'mutual'},
  {t:'Jornada Excepcional de Trabajo',o:false,ej:'contrato'},
];
// Personal — Los Pelambres — 13 documentos
const REQ_PERSONAL=[
  {t:'Cédula de Identidad',o:true,ej:'licencia'},
  {t:'Contrato de Trabajo',o:true,ej:'contrato'},
  {t:'Anexo Contrato',o:true,ej:'contrato'},
  {t:'Certificado de Salud y Examen de Altura',o:true,ej:'altura'},
  {t:'Inducción Hombre Nuevo',o:true,ej:'induccion'},
  {t:'Reglamento Interno',o:true,ej:'rioshs'},
  {t:'Certificado de Estudios',o:true,ej:'estudios'},
  {t:'Finiquito Anterior',o:false,ej:'finiquito'},
  {t:'Consentimiento Alcohol y Drogas',o:true,ej:'consentimiento'},
  {t:'ODI Curso COVID',o:true,ej:'odi'},
  {t:'Certificado de Residencia',o:false,ej:'residencia'},
  {t:'IRL Mina y Chancado',o:true,ej:'irlmina'},
  {t:'Manejo Defensivo',o:true,ej:'curso'},
];
// Equipo — Los Pelambres — 10 documentos
const REQ_EQUIPO=[
  {t:'Permiso de Circulación',o:true,ej:'circulacion'},
  {t:'SOAP',o:true,ej:'soap'},
  {t:'Revisión Técnica',o:true,ej:'revtec'},
  {t:'GPS',o:true,ej:'gps'},
  {t:'Certificado Incorporación Multiflota GPS MLP',o:true,ej:'gps'},
  {t:'Certificado de Láminas',o:true,ej:'extintor'},
  {t:'Inspección Visual',o:true,ej:'checklist'},
  {t:'Certificado de Mantenciones',o:true,ej:'mantencion'},
  {t:'Certificado de Operatividad',o:true,ej:'mantencion'},
  {t:'Certificado Barra Antivuelcos (solo camionetas)',o:false,ej:'barra'},
];
// EMSIPOR — Licencia Interna Mina — 9 documentos (solo conductores)
const REQ_EMSIPOR=[
  {t:'Solicitud AIC Mina',o:true,ej:'f07'},
  {t:'Fotografía Trabajador',o:true,ej:'residencia'},
  {t:'Licencia Municipal de Conducir',o:true,ej:'licencia'},
  {t:'Hoja de Vida del Conductor',o:true,ej:'licencia'},
  {t:'Psicosensométrico Riguroso',o:true,ej:'psico'},
  {t:'Curso Manejo Defensivo y Alta Montaña',o:true,ej:'curso'},
  {t:'Examen Práctico Mina',o:true,ej:'irlmina'},
  {t:'Anexo Faena',o:true,ej:'contrato'},
  {t:'Anexo Mina',o:true,ej:'contrato'},
];

// Requisitos típicos de una Carpeta de Arranque de contrato — se usan como resultado simulado
// de la detección IA al subir un Excel/archivo con el checklist de arranque (ver
// arranqueUploadHandle). Se agregan como requisitos "personalizados" del vínculo 'arranque'.
const ARRANQUE_DETECTED = {
  empresa: [
    {t:'Contrato u Orden de Compra Firmada',o:true},
    {t:'Boleta de Garantía de Fiel Cumplimiento',o:true},
    {t:'Póliza de Seguro de Responsabilidad Civil',o:true},
    {t:'Programa de Trabajo / Carta Gantt',o:true},
    {t:'Matriz de Riesgos del Proyecto (IPER)',o:true},
    {t:'Plan de Prevención de Riesgos HSE',o:true},
    {t:'Organigrama del Proyecto',o:false},
  ],
  personal: [
    {t:'Nómina Inicial de Personal del Proyecto',o:true},
    {t:'Inducción General de Arranque',o:true},
    {t:'Charla de Riesgos Específicos del Proyecto',o:true},
    {t:'Examen Ocupacional de Ingreso',o:true},
  ],
  equipo: [
    {t:'Listado de Equipos y Maquinaria del Proyecto',o:true},
    {t:'Certificado de Revisión Técnica de Ingreso',o:true},
  ],
};

// Algunos contratos tienen un mandante/plataforma con requisitos 100% propios (distintos a los
// genéricos ACREDITTIA de arriba) — cuando existe un override para ese contrato, se usa
// exclusivamente esa lista en vez de REQ_PERSONAL/REQ_EQUIPO/REQ_EMPRESA. Es una constante fija
// (no depende del seed) para que funcione tanto en la primera carga como al recuperar desde caché.
// Requisitos exigidos por Codelco vía plataforma SUCAL — compartidos entre Andina y El Teniente.
const REQ_SUCAL_PERSONAL = [
  {t:'Autorización del Trabajador/a para Uso y Almacenamiento de Datos Personales',o:true},
  {t:'Certificado de Aprobación de Exámenes de Salud',o:true},
  {t:'Registro de la Charla de Inducción Persona Nueva',o:true},
  {t:'Anexo de Exclusividad',o:true},
  {t:'ODI/IRL Información de Riesgos Laborales',o:true},
  {t:'Anexo de Trabajador Firmado por el Empleador y el Trabajador',o:true},
  {t:'Contrato de Trabajo Firmado por el Empleador y el Trabajador',o:true},
  {t:'Foto Digital Tamaño Carné',o:true},
  {t:'Copia Cédula de Identidad, Visa o Pasaporte',o:true},
];
const REQ_SUCAL_EQUIPO = [
  {t:'Copia del Certificado de Revisión Técnica o Certificado de Homologación',o:true},
  {t:'Copia Permiso de Circulación Vigente',o:true},
  {t:'Seguro Obligatorio',o:true},
  {t:'Certificado de Frenado',o:true},
  {t:'Certificado de Mantención',o:true},
  {t:'Certificado de Seguridad de Cabina',o:true},
  {t:'Certificado de Instalación GPS',o:true},
  {t:'Certificado de Frenos ABS',o:true},
  {t:'Certificado de Cuñas',o:true},
];
const REQ_SUCAL_EMPRESA = [
  {t:'Carta de Adjudicación, Carta de Pronto Inicio, Contrato Firmado o Acta de Inicio de Actividades',o:true},
  {t:'Certificado de Afiliación a Organismo Administrador de Seguro Vigente',o:true},
];

const CONTRATO_REQ_OVERRIDE = {
  // ── and1 / ten1: Codelco Andina y El Teniente — mandante exige solo lo que pide SUCAL ──
  and1: { personal: REQ_SUCAL_PERSONAL, equipo: REQ_SUCAL_EQUIPO, empresa: REQ_SUCAL_EMPRESA },
  ten1: { personal: REQ_SUCAL_PERSONAL, equipo: REQ_SUCAL_EQUIPO, empresa: REQ_SUCAL_EMPRESA },
  // ── eol1: Servicios Parque Eólico Antofagasta I — mandante exige solo lo que pide METACONTRATAS ──
  eol1: {
    personal: [
      {t:'Certificado de Competencia',o:true},
      {t:'Contrato Individual de Trabajo (Dependientes) o Contrato a Honorarios (Independientes)',o:true},
      {t:'Curso Teórico/Práctico Manejo a la Defensiva y Conducción 4x4 en Alta Montaña',o:true},
      {t:'Examen de Alcohol y Drogas',o:true},
      {t:'Examen Pre-Ocupacional u Ocupacional del Trabajador (antigüedad máxima 2 años)',o:true},
      {t:'Examen Psicosensotécnico Riguroso — Vehículo Liviano o Pesado / Operador de Maquinaria',o:true},
      {t:'Finiquito de Término de Contrato Anterior, Anexo Traslado o Constancia en la Inspección del Trabajo',o:true},
      {t:'Hoja de Vida de Conductor',o:true},
      {t:'Licencia de Conducir (Vehículos Menores)',o:true},
      {t:'Licencia de Conducir Operadores',o:true},
      {t:'Registro de Información de Riesgos Laborales (IRL) y Medio Ambiente Específicos de la Obra',o:true},
      {t:'Registro de Charla de Inducción del Propietario',o:true},
      {t:'Registro de Entrega de Elementos de Protección Personal (EPP/EPI)',o:true},
      {t:'Registro de Entrega del Reglamento Interno de Orden, Higiene y Seguridad a los Trabajadores (RIOHS)',o:true},
      {t:'Seguro de Accidentes para Trabajadores Independientes (Ley 16.744 — ACHS, Mutual, ISL)',o:true},
      {t:'Visa Temporaria o de Trabajo',o:true},
    ],
    equipo: [
      {t:'Última Revisión y Mantención (Certificado de Revisión Técnica)',o:true},
      {t:'Seguro Obligatorio (SOAP)',o:true},
      {t:'Padrón o Contrato de Arrendamiento',o:true},
      {t:'Certificado de Anotaciones Vigentes',o:true},
      {t:'Certificado de Autorización de Transporte Remunerado',o:true},
    ],
    empresa: [
      {t:'Acta de Constitución del Comité Paritario o Bipartito (si procede) de Higiene y Seguridad',o:true},
      {t:'Certificado de Adhesión a Organismo Administrador de la Ley N° 16.744',o:true},
      {t:'Certificado de Cumplimiento de las Obligaciones Laborales y Previsionales (F30-1)',o:true},
      {t:'Estudio Técnico de EPP',o:true},
      {t:'Información General de la Empresa (Ficha de Empresa)',o:true},
      {t:'Matriz de Identificación de Peligros, Evaluación de Riesgos y Medidas de Control (IPER)',o:true},
      {t:'Nómina de Reporte Mensual de la Empresa',o:true},
      {t:'Plan de Emergencia',o:true},
      {t:'Plan de Prevención de Riesgos (HSE)',o:true},
      {t:'Plan de Seguridad de Conducción y Vial',o:true},
      {t:'Recepción del Plan H&S del Propietario',o:true},
      {t:'Recepción del Reglamento Especial para Empresas Contratistas y Subcontratistas del Propietario',o:true},
      {t:'Reglamento Interno con Cartas de Presentación (SEREMI - Inspección - Mutual)',o:true},
    ],
  },
};

function reqTemplate(cat,cid){
  const ov=cid && CONTRATO_REQ_OVERRIDE[cid];
  if(ov && ov[cat]) return ov[cat];
  return cat==='empresa'?REQ_EMPRESA:cat==='personal'?REQ_PERSONAL:REQ_EQUIPO;
}


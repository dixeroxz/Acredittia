/* =================== FAENAS DE CHILE =================== */
/* =================== FAENAS ACTIVAS =================== */
// 8 faenas activas agrupadas por empresa mandante
const FAENAS=[
  // ── AMSA (Antofagasta Minerals) ────────────────────────────────
  {id:'flp',  n:'Los Pelambres',    emp:'Antofagasta Minerals', grp:'AMSA', reg:'Región de Coquimbo',     soon:false, ph:'#2448E0', logo:'assets/brand/logo_amsa.png',  color:'#dbeafe', colorT:'#1e3a8a'},
  {id:'fcen', n:'Minera Centinela', emp:'Antofagasta Minerals', grp:'AMSA', reg:'Región de Antofagasta',  soon:false, ph:'#3D62F5', logo:'assets/brand/logo_amsa.png',  color:'#dbeafe', colorT:'#1e3a8a'},
  {id:'fzal', n:'Zaldívar',         emp:'Antofagasta Minerals', grp:'AMSA', reg:'Región de Antofagasta',  soon:false, ph:'#1a3db8', logo:'assets/brand/logo_amsa.png',  color:'#dbeafe', colorT:'#1e3a8a'},
  {id:'fant', n:'Antucoya',         emp:'Antofagasta Minerals', grp:'AMSA', reg:'Región de Antofagasta',  soon:false, ph:'#4F75FF', logo:'assets/brand/logo_amsa.png',  color:'#dbeafe', colorT:'#1e3a8a'},
  // ── Lundin Mining ──────────────────────────────────────────────
  {id:'fcan', n:'Candelaria',       emp:'Lundin Mining',        grp:'Lundin', reg:'Región de Atacama',    soon:false, ph:'#b45309', logo:'assets/brand/logo_lundin.jpg', color:'#fef3c7', colorT:'#78350f'},
  {id:'fcas', n:'Caserones',        emp:'Lundin Mining',        grp:'Lundin', reg:'Región de Atacama',    soon:false, ph:'#d97706', logo:'assets/brand/logo_lundin.jpg', color:'#fef3c7', colorT:'#78350f'},
  // ── Codelco ────────────────────────────────────────────────────
  {id:'fand', n:'Andina',           emp:'Codelco',              grp:'Codelco',reg:"Región de Valparaíso", soon:false, ph:'#dc2626', logo:'assets/brand/logo_codelco.webp',color:'#fee2e2',colorT:'#7f1d1d'},
  {id:'ften', n:'El Teniente',      emp:'Codelco',              grp:'Codelco',reg:"Región de O'Higgins",  soon:false, ph:'#b91c1c', logo:'assets/brand/logo_codelco.webp',color:'#fee2e2',colorT:'#7f1d1d'},
  // ── Energía Renovable ────────────────────────────────────────────
  {id:'feol', n:'Parque Eólico Antofagasta I', emp:'Repsol', grp:'Energía', reg:'Región de Antofagasta', soon:false, ph:'#0EA5E9', logo:'assets/brand/logo_repsol.svg', color:'#e0f2fe', colorT:'#0c4a6e'},
];

function getFaena(id){return FAENAS.find(f=>f.id===id)||{id,n:'—',emp:'—',grp:'—',reg:'—',soon:true,ph:'#94a3b8'}}
// Tema de marca del mandante (usado para "ambientar" la vista de un contrato con sus propios colores)
function mandanteTheme(f){
  return { ph: (f&&f.ph)||'#3D62F5', bg: (f&&f.color)||'#eef2ff', tx: (f&&f.colorT)||'#1e3a8a' };
}

/* Plataformas de acreditación por faena */
const FAENA_PLATFORMS={
  // ── Los Pelambres ──
  flp:[
    {nom:'SIGA',        desc:'Sistema de Gestión de Acceso MLP',  url:'https://www.siga.com',         color:'#e8f5e9', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Acreditación habilitada'},
    {nom:'DIRECTIC',    desc:'Portal de Ingreso Contratistas',     url:'https://www.directic.com',     color:'#e0f2fe', est:'solicitada', estC:'#92400e',estBg:'#fef3c7', nota:'Acceso solicitado — pendiente'},
    {nom:'SGES',        desc:'Sistema de Gestión Estadística',     url:'https://www.sges.com',         color:'#f3e8ff', est:'sin acceso', estC:'#991b1b',estBg:'#fee2e2', nota:'Requiere habilitación SIGS'},
    {nom:'Academia MLP',desc:'Plataforma de Capacitaciones',       url:'https://www.academiamlp.com',  color:'#fff7ed', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Cursos obligatorios asignados'},
    {nom:'EMSIPOR',     desc:'Licencia Interna Mina',              url:'https://www.emsipor.com',      color:'#dbeafe', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Conductores habilitados'},
  ],
  // ── Centinela ──
  fcen:[
    {nom:'SIGA',         desc:'Sistema de Gestión de Acceso AMSA', url:'https://www.siga.com',         color:'#e8f5e9', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Acreditación habilitada'},
    {nom:'INTELICONTROL',desc:'Control de Acceso Centinela',        url:'https://www.intelicontrol.cl', color:'#e0f2fe', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Integración activa'},
    {nom:'CAPACITA-CEN', desc:'Plataforma E-Learning Centinela',    url:'https://capacita.centinela.cl',color:'#fff7ed', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Cursos asignados'},
    {nom:'SISMIN',       desc:'Sistema Minero Centinela',           url:'https://www.sismin.cl',        color:'#f3e8ff', est:'solicitada', estC:'#92400e',estBg:'#fef3c7', nota:'Habilitación en proceso'},
  ],
  // ── Zaldívar ──
  fzal:[
    {nom:'SIGA',         desc:'Sistema de Gestión de Acceso AMSA', url:'https://www.siga.com',         color:'#e8f5e9', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Acreditación habilitada'},
    {nom:'WEBCONTROL',   desc:'Portal de Contratistas Zaldívar',   url:'https://www.webcontrol.cl',    color:'#e0f2fe', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Acceso activo'},
    {nom:'CAPACITA-ZAL', desc:'E-Learning Zaldívar',               url:'https://capacita.zaldivar.cl', color:'#fff7ed', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Cursos habilitados'},
    {nom:'SALUD OC. ZAL',desc:'Salud Ocupacional Zaldívar',        url:'https://salud.zaldivar.cl',    color:'#f3e8ff', est:'sin acceso', estC:'#991b1b',estBg:'#fee2e2', nota:'Requiere acreditación previa'},
  ],
  // ── Antucoya ──
  fant:[
    {nom:'SIGA',         desc:'Sistema de Gestión de Acceso AMSA', url:'https://www.siga.com',         color:'#e8f5e9', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Acreditación habilitada'},
    {nom:'INTELICONTROL',desc:'Control de Acceso Antucoya',         url:'https://www.intelicontrol.cl', color:'#e0f2fe', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Integración activa'},
    {nom:'CAPACITA-ANT', desc:'E-Learning Antucoya',                url:'https://capacita.antucoya.cl', color:'#fff7ed', est:'solicitada', estC:'#92400e',estBg:'#fef3c7', nota:'Solicitud enviada'},
  ],
  // ── Candelaria ──
  fcan:[
    {nom:'PORTAL CAN.',  desc:'Portal Contratistas Candelaria',    url:'https://portal.candelaria.cl', color:'#fff7ed', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Acceso activo'},
    {nom:'WEBCONTROL',   desc:'Sistema Gestión Contratistas',      url:'https://www.webcontrol.cl',    color:'#e0f2fe', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Documentos cargados'},
    {nom:'SIGA',         desc:'Sistema de Gestión de Acceso',      url:'https://www.siga.com',         color:'#e8f5e9', est:'solicitada', estC:'#92400e',estBg:'#fef3c7', nota:'En proceso de habilitación'},
    {nom:'E-LEARNING CAN',desc:'Capacitaciones Candelaria',        url:'https://elearning.candelaria.cl',color:'#f3e8ff',est:'activa',    estC:'#15803d',estBg:'#dcfce7', nota:'Cursos obligatorios activos'},
  ],
  // ── Caserones ──
  fcas:[
    {nom:'PORTAL CAS.',  desc:'Portal Contratistas Caserones',     url:'https://portal.caserones.cl',  color:'#fff7ed', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Acceso activo'},
    {nom:'WEBCONTROL',   desc:'Sistema Gestión Contratistas',      url:'https://www.webcontrol.cl',    color:'#e0f2fe', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Sincronización activa'},
    {nom:'CAPACITA-CAS', desc:'E-Learning Caserones',              url:'https://capacita.caserones.cl',color:'#f3e8ff', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Cursos asignados'},
  ],
  // ── Andina ──
  fand:[
    {nom:'META CONTRATAS',desc:'Portal Contratistas Codelco',      url:'https://metacontratas.codelco.cl',color:'#fee2e2',est:'activa',   estC:'#15803d',estBg:'#dcfce7', nota:'Acreditación activa'},
    {nom:'WEBCONTROL',    desc:'Gestión Documental Andina',        url:'https://www.webcontrol.cl',    color:'#e0f2fe', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Documentos sincronizados'},
    {nom:'INDUCCIONES AND',desc:'Plataforma Inducción Codelco',    url:'https://inducciones.andina.codelco.cl',color:'#f3e8ff',est:'activa',estC:'#15803d',estBg:'#dcfce7',nota:'Inducción completada'},
    {nom:'SIGA',          desc:'Sistema de Gestión de Acceso',     url:'https://www.siga.com',         color:'#e8f5e9', est:'sin acceso', estC:'#991b1b',estBg:'#fee2e2', nota:'No requerido en Andina'},
  ],
  // ── El Teniente ──
  ften:[
    {nom:'META CONTRATAS',desc:'Portal Contratistas Codelco',      url:'https://metacontratas.codelco.cl',color:'#fee2e2',est:'activa',   estC:'#15803d',estBg:'#dcfce7', nota:'Acreditación activa'},
    {nom:'WEBCONTROL',    desc:'Gestión Documental El Teniente',   url:'https://www.webcontrol.cl',    color:'#e0f2fe', est:'activa',     estC:'#15803d',estBg:'#dcfce7', nota:'Documentos al día'},
    {nom:'ACADEMIA TEN.', desc:'Capacitaciones El Teniente',       url:'https://academia.elteniente.cl',color:'#fff7ed', est:'activa',    estC:'#15803d',estBg:'#dcfce7', nota:'Cursos activos'},
    {nom:'META INDUCC.',  desc:'Inducción Hombre Nuevo Codelco',   url:'https://induccion.codelco.cl', color:'#f3e8ff', est:'solicitada', estC:'#92400e',estBg:'#fef3c7', nota:'Solicitud en revisión'},
  ],
  // ── Parque Eólico Antofagasta I ──
  feol:[
    {nom:'METACONTRATAS', desc:'Sistema de Gestión de Contratistas', url:'https://www.metacontratas.com', color:'#f3e5f5', est:'activa', estC:'#15803d',estBg:'#dcfce7', nota:'Plataforma exigida por el mandante'},
  ],
};


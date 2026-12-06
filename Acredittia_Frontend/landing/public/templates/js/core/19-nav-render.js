/* =================== NAV / RENDER =================== */
let nav={screen:'dashboard',faena:null,proj:null,cat:null,subject:null};
const $=s=>document.querySelector(s);
function enterApp(){ showLogin(); }
// Screens que puede ver un Administrador de Contrato (ADC): solo el detalle de su propio contrato.
const ADC_ALLOWED_SCREENS=['cats','roster','detalle','empresa'];
function isAdc(){ return currentRole==='contract_admin'; }
function adcRedirect(){ projTab='resumen'; nav={screen:'cats',proj:getContrato(currentContratoId)}; window.scrollTo(0,0); render(); }
function navTo(screen){
  if(isAdc() && !ADC_ALLOWED_SCREENS.includes(screen)){ adcRedirect(); return; }
  nav={screen}; window.scrollTo(0,0); render();
}
function goHome(){ if(isAdc()){ adcRedirect(); return; } nav={screen:'proyectos'}; window.scrollTo(0,0); render(); }
function goFaenas(){ if(isAdc()){ adcRedirect(); return; } nav={screen:'faenas'}; window.scrollTo(0,0); render(); }
function openFaena(fid){ if(isAdc()){ adcRedirect(); return; } nav={screen:'contratos',faena:getFaena(fid)}; window.scrollTo(0,0); render(); }
function openProj(cid){ if(isAdc() && cid!==currentContratoId) cid=currentContratoId; projTab='resumen'; nav={screen:'cats',proj:getContrato(cid)}; window.scrollTo(0,0); render(); }
function openCat(cid,cat){ if(isAdc() && cid!==currentContratoId) cid=currentContratoId; const p=getContrato(cid); nav={screen: cat==='empresa'?'empresa':'roster', proj:p, cat}; window.scrollTo(0,0); render(); }
function openSubject(cid,cat,id){ if(isAdc() && cid!==currentContratoId) cid=currentContratoId; nav={screen:'detalle',proj:getContrato(cid),cat,subject:find(cat,id)}; window.scrollTo(0,0); render(); }

const HEADERS={admin_home:['Panel Admin','Vista global de empresas y acreditaciones en ACREDITTIA.'],equipos_global:['Equipos','Toda tu flota en proceso de acreditación, agrupada por patente.'],
  dashboard:['Bienvenido','Aquí tienes el resumen de tu operación minera.'],
  proyectos:['Mis proyectos','Todas tus acreditaciones a lo largo de Chile.'],
  personas:['Personas','Todo tu personal en proceso de acreditación.'],
  acreditaciones:['Faenas','Administra y controla las faenas asociadas a tus proyectos.'],
  alertas:['Alertas','Monitorea y gestiona las alertas críticas de tus proyectos.'],
  reportes:['Reportes','Indicadores y exportables de cumplimiento.'],
  documentos:['Documentos','Repositorio y ejemplos de documentos.'],
  config:['Configuración','Preferencias de tu cuenta y empresa.'],
  requisitos:['Requisitos','Gestiona los requisitos exigidos en contratos y faenas.'],
  calendario:['Calendario','Visualiza vencimientos y eventos importantes.'],
  integraciones:['Integraciones','Conecta ACREDITTIA con otras plataformas y herramientas.'],
  mandantes:['Mandantes','Empresas mandantes y grupos mineros que administran tus faenas.'],
  cargos:['Cargos','Catálogo de cargos operativos y sus requisitos documentales.'],
  plantillas:['Plantillas','Plantillas de requisitos por empresa, personal, equipo y conductores.']
};
const TOPMAP={dashboard:'dashboard',proyectos:'contratos',faenas:'contratos',contratos:'contratos',cats:'contratos',roster:'contratos',detalle:'contratos',empresa:'contratos',personas:'personas',equipos_global:'equipos_global',acreditaciones:'acreditaciones',alertas:'alertas',reportes:'reportes',documentos:'documentos',config:'config',admin_home:'admin_home',requisitos:'requisitos',calendario:'calendario',integraciones:'integraciones',mandantes:'mandantes',cargos:'cargos',plantillas:'plantillas'};

function render(){
  const v=$('#view');
  // Load admin companies async when needed
async function ensureAdminCompanies(){
  if(adminCompanies.length===0) await loadAdminCompanies();
}
const map={dashboard:viewDashboard,proyectos:viewContratosTable,faenas:viewFaenas,contratos:viewContratosTable,cats:viewCats,roster:viewRoster,detalle:viewDetalle,empresa:viewEmpresa,personas:viewPersonalTable,equipos_global:viewEquiposTable,acreditaciones:viewFaenasPanel,alertas:viewAlertasTable,reportes:viewReportesPanel,documentos:viewDocumentos,config:viewConfig,requisitos:viewRequisitosTable,calendario:viewCalendario,integraciones:viewIntegraciones,mandantes:viewMandantes,cargos:viewCargos,plantillas:viewPlantillas,admin_home:()=>{ ensureAdminCompanies(); return viewAdmin_home(); }};
  v.innerHTML=(map[nav.screen]||viewDashboard)();
  updateChrome();
}
// Ítems de navegación ocultos para un Administrador de Contrato (ADC) — solo administra su propio contrato.
const ADC_HIDDEN_NAV=['contratos','mandantes','personas','equipos_global','cargos','requisitos','plantillas','reportes','alertas','calendario','integraciones','config'];
function updateChrome(){
  const top=TOPMAP[nav.screen]||'dashboard';
  document.querySelectorAll('.snavi').forEach(a=>a.classList.toggle('active',a.dataset.s===top));
  document.querySelectorAll('.snavi[data-s]').forEach(a=>{ a.style.display=(isAdc()&&ADC_HIDDEN_NAV.includes(a.dataset.s))?'none':''; });
  const deepProj=['cats','roster','detalle','empresa','contratos','faenas'].includes(nav.screen);
  const h=HEADERS[top]||HEADERS.dashboard;
  $('#hgreet').textContent=deepProj?'':h[0]; $('#hsub').textContent=deepProj?'':h[1];
  let al;
  if(isAdc()){ const dc=contratoDocCounts(currentContratoId); al=dc.vc+dc.pv; }
  else { const g=globalStats(); al=g.venc+g.porvenc; }
  $('#navAlert').textContent=al; $('#navAlert').style.display=al?'grid':'none';
  $('.bell .bdot').style.display=al?'block':'none';
  renderCrumbs();
  updateAbn();
  // Dynamic user display
  const dispName = currentCompanyName || (currentUser&&currentUser.email) || 'Usuario';
  const dispEmail = currentUser&&currentUser.email || '';
  const dispRole = currentRole==='admin' ? 'Administrador' : currentRole==='contract_admin' ? 'Administrador de Contrato' : 'Empresa';
  // Header chip
  const uavEl = document.querySelector('.uav');
  const uinfoB = document.querySelector('.uchip .uinfo b');
  const uinfoS = document.querySelector('.uchip .uinfo small');
  if(uavEl) uavEl.textContent = dispName.charAt(0).toUpperCase();
  if(uinfoB) uinfoB.textContent = dispName;
  if(uinfoS) uinfoS.textContent = currentRole==='admin' ? 'Administrador · ACREDITTIA' : currentRole==='contract_admin' ? 'ADC · ' + dispEmail : dispEmail;
  // Sidebar user section
  const suAv = document.getElementById('su-av');
  const suName = document.getElementById('su-name');
  const suRole = document.getElementById('su-role');
  if(suAv) suAv.textContent = dispName.charAt(0).toUpperCase();
  if(suName) suName.textContent = dispName;
  if(suRole) suRole.textContent = dispRole;
  // Update sidebar org name — para ADC mostramos el contrato al que está restringido
  const orgnm = document.querySelector('.orgsw .orgnm');
  if(orgnm) orgnm.textContent = isAdc() ? ((getContrato(currentContratoId)||{}).nombre || 'Mi contrato') : (currentCompanyName || 'Mi empresa');
  // Update page title greeting
  const hgreet = document.getElementById('hgreet');
  if(hgreet && !hgreet.textContent.includes('←') && nav.screen==='dashboard') {
    hgreet.textContent = currentRole==='admin' ? 'Panel Admin' : 'Hola, ' + dispName.split(' ')[0] + '!';
  }
}
function renderCrumbs(){
  const deep=['faenas','contratos','cats','roster','detalle','empresa'].includes(nav.screen);
  if(!deep){ $('#crumbs').innerHTML=''; return; }
  let h=`<a onclick="goHome()">Proyectos</a>`;
  if(nav.screen==='faenas'){ h+=`<span class="sep">›</span><span>Faenas de Chile</span>`; }
  if(nav.faena){ h+=`<span class="sep">›</span><span>${nav.faena.n}</span>`; }
  if(nav.proj){ h+=`<span class="sep">›</span><a onclick="openProj('${nav.proj.id}')">${nav.proj.nombre}</a>`; }
  if(nav.cat){ const lbl=CATS[nav.cat].label;
    h+=`<span class="sep">›</span><a onclick="openCat('${nav.proj.id}','${nav.cat}')">${lbl}</a>`; }
  if(nav.subject){ h+=`<span class="sep">›</span><span>${nav.subject.nombre}</span>`; }
  $('#crumbs').innerHTML=h;
}


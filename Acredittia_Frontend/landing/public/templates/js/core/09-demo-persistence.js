/* =================== DEMO PERSISTENCE (localStorage) =================== */
const DEMO_VERSION = 'v10'; // bump this to force a re-seed after faena/data changes
const DEMO_KEYS = ['contratos_demo','workers_demo','equipos_demo','empresaState_demo','customPlatforms_demo','platformReqs_demo','platformUsers_demo'];

async function initDemoSession(){
  currentCompanyId = 'demo';
  // If version changed, wipe old localStorage so we re-seed with fresh data
  if(localStorage.getItem('demo_version') !== DEMO_VERSION){
    DEMO_KEYS.forEach(k=>localStorage.removeItem(k));
    localStorage.setItem('demo_version', DEMO_VERSION);
  }
  const savedC = localStorage.getItem('contratos_demo');
  const savedW = localStorage.getItem('workers_demo');
  const savedE = localStorage.getItem('equipos_demo');
  const savedEs = localStorage.getItem('empresaState_demo');
  const savedCp = localStorage.getItem('customPlatforms_demo');
  const savedPr = localStorage.getItem('platformReqs_demo');
  const savedPu = localStorage.getItem('platformUsers_demo');

  if(savedC){
    // Tenemos datos guardados — cargar desde localStorage
    try{
      CONTRATOS = JSON.parse(savedC);
      if(savedW) personal = JSON.parse(savedW);
      if(savedE) equipos  = JSON.parse(savedE);
      if(savedEs) Object.assign(empresaState, JSON.parse(savedEs));
      if(savedCp) CUSTOM_PLATFORMS = JSON.parse(savedCp);
      if(savedPr) PLATFORM_REQS = JSON.parse(savedPr);
      if(savedPu) PLATFORM_USERS = JSON.parse(savedPu);
      // Reparar docs si faltan (seguridad)
      personal.forEach(s=>{ if(!s.docs||!s.docs.length) s.docs=mkDocsLevel('personal',s.tstatus||'falta',s.vg||'',undefined,s.contrato); });
      equipos.forEach(s=>{  if(!s.docs||!s.docs.length) s.docs=mkDocsLevel('equipo', s.tstatus||'falta',s.vg||'',undefined,s.contrato); });
    }catch(e){ console.warn('Demo load error:',e); seedDemo(); saveDemoState(); }
  } else {
    // Primera vez — generar datos y guardar
    seedDemo();
    saveDemoState();
  }
  render();
}

function saveDemoState(){
  localStorage.setItem('contratos_demo',       JSON.stringify(CONTRATOS));
  localStorage.setItem('workers_demo',         JSON.stringify(personal));
  localStorage.setItem('equipos_demo',         JSON.stringify(equipos));
  localStorage.setItem('empresaState_demo',    JSON.stringify(empresaState));
  localStorage.setItem('customPlatforms_demo', JSON.stringify(CUSTOM_PLATFORMS));
  localStorage.setItem('platformReqs_demo',    JSON.stringify(PLATFORM_REQS));
  localStorage.setItem('platformUsers_demo',   JSON.stringify(PLATFORM_USERS));
}

function resetDemoData(){
  if(!confirm('¿Resetear todos los datos demo a los valores originales? Esto no se puede deshacer.')) return;
  DEMO_KEYS.forEach(k=>localStorage.removeItem(k));
  localStorage.setItem('demo_version', DEMO_VERSION);
  empresaState={}; CUSTOM_PLATFORMS={}; PLATFORM_REQS={}; PLATFORM_USERS={};
  seedDemo();
  saveDemoState();
  render();
  toast('Datos demo reseteados correctamente.');
}

function saveDemoEmpresaState(){
  if(currentCompanyId==='demo') saveDemoState();
}

async function fsaveSubject(cat, s) {
  if (!db || currentCompanyId === 'tiex') return;
  const col = cat === 'personal' ? 'workers' : 'equipos';
  try {
    await db.collection('companies').doc(currentCompanyId)
      .collection(col).doc(s.id).set(sanitize(s));
  } catch(e) { console.warn('Firestore save error:', e); }
}

async function fsaveContrato(c) {
  if (!db || currentCompanyId === 'tiex') return;
  try {
    await db.collection('companies').doc(currentCompanyId)
      .collection('contratos').doc(c.id).set(sanitize(c));
  } catch(e) { console.warn('Firestore save contrato error:', e); }
}


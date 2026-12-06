
/* =================== FIREBASE CONFIG =================== */
// Reemplaza estos valores con tu proyecto Firebase real
// Ve a: console.firebase.google.com → Tu proyecto → Configuración → SDK
const firebaseConfig = {
  apiKey: "AIzaSyCaQM8mxFytiw871NHkKDul-7qFdIC9z_k",
  authDomain: "acredittia.firebaseapp.com",
  projectId: "acredittia",
  storageBucket: "acredittia.firebasestorage.app",
  messagingSenderId: "630969156053",
  appId: "1:630969156053:web:52de50e820b8cfc5533d5c",
  measurementId: "G-X9J9HJGGRT"
};

// Credenciales demo (cuando Firebase no está configurado)
const DEMO_USERS = {
  'admin@acredittia.cl': { pass: 'Admin2026!', role: 'admin', nombre: 'Admin ACREDITTIA' },
  'demo@acredittia.cl':  { pass: 'Demo2026!',  role: 'company', nombre: 'DEMO SpA', companyId: 'demo' },
  // Administrador de Contrato (ADC) — solo ve su contrato asignado. Cuenta local (no requiere Firebase)
  // y usa companyId:'demo' para compartir exactamente los mismos datos que la cuenta de la empresa.
  'jose.soto@acredittia.cl': { pass: 'Contrato2026!', role: 'contract_admin', nombre: 'José Soto', companyId: 'demo', contratoId: 'lp1', localOnly: true }
};

const FB_CONFIGURED = !firebaseConfig.apiKey.startsWith('REEMPLAZA');
let auth = null, db = null;
let currentStatus = null; // 'pending' | 'approved' | 'rejected' | null

if (FB_CONFIGURED) {
  try {
    firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db   = firebase.firestore();
  } catch(e) { console.warn('Firebase init error:', e); }
}

/* =================== AUTH STATE =================== */
let currentUser   = null;
let currentRole   = null;
let currentCompanyId = null;
let currentCompanyName = '';
let currentContratoId = null; // solo aplica a role 'contract_admin' — contrato al que queda restringido
let viewingCompany = null;
let realtimeUnsub = [];
let _rendering = false;

if (auth) {
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      currentUser = user;
      await loadUserRole(user);
      if (!$('#app').classList.contains('hidden')) {
        render();
      }
    } else {
      currentUser = null; currentRole = null;
    }
  });
}

async function loadUserRole(user) {
  if (!db) return;
  try {
    const doc = await db.collection('users').doc(user.uid).get();
    if (doc.exists) {
      const d = doc.data();
      currentRole      = d.role || 'company';
      currentCompanyId = d.companyId || user.uid;
      currentStatus    = d.status || 'approved'; // legacy records = approved
      currentCompanyName = d.empresa || d.nombre || '';
    } else {
      currentRole = user.email === 'admin@acredittia.cl' ? 'admin' : 'company';
      currentCompanyId = user.uid;
      currentStatus = 'approved';
      await db.collection('users').doc(user.uid).set({
        email: user.email, role: currentRole,
        companyId: currentCompanyId, status: 'approved',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }
  } catch(e) { console.warn('Firestore error:', e); }
  // La cuenta demo siempre usa el flujo de datos demo local (seedDemo/localStorage),
  // sin importar qué companyId le haya quedado asignado en Firestore.
  if (user.email === 'demo@acredittia.cl') { currentCompanyId = 'demo'; currentRole = 'company'; currentStatus = 'approved'; currentContratoId = null; }
}

/* =================== LOGIN / REGISTER =================== */
function showLogin() {
  $('#landing').classList.add('hidden');
  $('#app').classList.add('hidden');
  $('#login-screen').classList.remove('hidden');
  window.scrollTo(0, 0);
}

function backToLanding() {
  $('#login-screen').classList.add('hidden');
  $('#landing').classList.remove('hidden');
}

function switchTab(tab) {
  $('#tab-login').classList.toggle('on', tab === 'login');
  $('#tab-register').classList.toggle('on', tab === 'register');
  document.querySelectorAll('.lform').forEach(f => f.classList.remove('active'));
  $('#lform-' + tab).classList.add('active');
  $('#l-err').textContent = '';
  $('#r-err').textContent = '';
}

async function doLogin() {
  const email = $('#l-email').value.trim();
  const pass  = $('#l-pass').value;
  const btn   = $('#l-btn');
  const err   = $('#l-err');
  if (!email || !pass) { err.textContent = 'Ingresa tu correo y contraseña.'; return; }
  btn.disabled = true; btn.textContent = 'Ingresando...'; err.textContent = '';

  // Cuentas locales marcadas localOnly (ej. ADC de prueba) — no pasan por Firebase,
  // así funcionan siempre sin depender de si existen como usuario real en el proyecto.
  const localUser = DEMO_USERS[email];
  if (localUser && localUser.localOnly) {
    if (localUser.pass === pass) {
      currentUser = { email, uid: email, displayName: localUser.nombre };
      currentRole = localUser.role;
      currentCompanyId = localUser.companyId || email;
      currentCompanyName = localUser.nombre;
      currentContratoId = localUser.contratoId || null;
      showApp();
    } else {
      err.textContent = 'Correo o contraseña incorrectos.';
    }
    btn.disabled = false; btn.textContent = 'Ingresar a la plataforma →';
    return;
  }

  if (FB_CONFIGURED && auth) {
    try {
      await auth.signInWithEmailAndPassword(email, pass);
      await loadUserRole(auth.currentUser);
      if (currentStatus === 'pending') {
        await auth.signOut();
        showPendingScreen(currentCompanyName || email);
        btn.disabled = false; btn.textContent = 'Ingresar a la plataforma →';
        return;
      }
      if (currentStatus === 'rejected') {
        await auth.signOut();
        err.textContent = 'Tu solicitud fue rechazada. Contacta a soporte@acredittia.cl para más información.';
        btn.disabled = false; btn.textContent = 'Ingresar a la plataforma →';
        return;
      }
      showApp();
    } catch(e) {
      err.textContent = e.code === 'auth/user-not-found' || e.code === 'auth/wrong-password'
        ? 'Correo o contraseña incorrectos.'
        : 'Error al ingresar: ' + e.message;
    }
  } else {
    // Demo mode
    const u = DEMO_USERS[email];
    if (u && u.pass === pass) {
      currentUser = { email, uid: email, displayName: u.nombre };
      currentRole = u.role;
      currentCompanyId = u.companyId || email;
      currentCompanyName = u.nombre;
      currentContratoId = u.contratoId || null;
      showApp();
    } else {
      err.textContent = 'Correo o contraseña incorrectos.';
    }
  }
  btn.disabled = false; btn.textContent = 'Ingresar a la plataforma →';
}

async function doRegister() {
  const empresa = $('#r-empresa').value.trim();
  const rut     = $('#r-rut').value.trim();
  const email   = $('#r-email').value.trim();
  const pass    = $('#r-pass').value;
  const pass2   = $('#r-pass2').value;
  const btn     = $('#r-btn');
  const err     = $('#r-err');

  if (!empresa || !email || !pass) { err.textContent = 'Completa todos los campos.'; return; }
  if (pass.length < 6) { err.textContent = 'La contraseña debe tener al menos 6 caracteres.'; return; }
  if (pass !== pass2)  { err.textContent = 'Las contraseñas no coinciden.'; return; }

  if (!FB_CONFIGURED || !auth) {
    err.textContent = 'Firebase no configurado. Configura tu proyecto primero.'; return;
  }

  btn.disabled = true; btn.textContent = 'Creando cuenta...'; err.textContent = '';
  try {
    const cred = await auth.createUserWithEmailAndPassword(email, pass);
    const uid  = cred.user.uid;
    await db.collection('users').doc(uid).set({
      email, role: 'company', companyId: uid, status: 'pending',
      empresa, rut, createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    await db.collection('companies').doc(uid).set({
      nombre: empresa, rut, email, uid, status: 'pending',
      workers: [], contratos: [],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    // Sign out immediately — must wait for admin approval
    await auth.signOut();
    showPendingScreen(empresa);
  } catch(e) {
    err.textContent = e.code === 'auth/email-already-in-use'
      ? 'Este correo ya está registrado.'
      : 'Error: ' + e.message;
    btn.disabled = false; btn.textContent = 'Crear cuenta y comenzar →';
  }
}

function showPendingScreen(empresa) {
  $('#login-screen').classList.add('hidden');
  $('#landing').classList.add('hidden');
  $('#app').classList.add('hidden');
  let ps = document.getElementById('pending-screen');
  if (!ps) {
    ps = document.createElement('div');
    ps.id = 'pending-screen';
    ps.style.cssText = 'position:fixed;inset:0;background:#0B1628;display:flex;align-items:center;justify-content:center;z-index:9999;font-family:inherit';
    document.body.appendChild(ps);
  }
  ps.innerHTML = `
    <div style="max-width:480px;width:92%;text-align:center;padding:20px">
      <div style="font-size:3rem;margin-bottom:20px">⏳</div>
      <div style="font-size:1.4rem;font-weight:700;color:#F1F5F9;margin-bottom:12px">Solicitud en revisión</div>
      <div style="color:#94A3B8;font-size:.95rem;line-height:1.6;margin-bottom:28px">
        <b style="color:#CBD5E1">${empresa}</b> ha sido registrada exitosamente.<br>
        El equipo de ACREDITTIA revisará tu solicitud y recibirás un correo cuando tu cuenta esté activa.<br><br>
        Si tienes dudas escríbenos a <a href="mailto:soporte@acredittia.cl" style="color:var(--cyan,#06B6D4)">soporte@acredittia.cl</a>
      </div>
      <button onclick="document.getElementById('pending-screen').style.display='none';document.getElementById('landing').classList.remove('hidden');"
        style="padding:12px 28px;background:linear-gradient(135deg,#2563EB,#06B6D4);color:#fff;border:none;border-radius:10px;font-size:.95rem;font-weight:600;cursor:pointer">
        Volver al inicio
      </button>
    </div>`;
  ps.style.display = 'flex';
  window.scrollTo(0, 0);
}

function doLogout() {
  if (auth && FB_CONFIGURED) auth.signOut();
  currentUser = null; currentRole = null; currentCompanyId = null; currentStatus = null; currentContratoId = null; viewingCompany = null;
  const ps = document.getElementById('pending-screen');
  if (ps) ps.style.display = 'none';
  $('#app').classList.add('hidden');
  $('#landing').classList.remove('hidden');
  window.scrollTo(0, 0);
  toast('Sesión cerrada');
}

/* =================== SHOW APP =================== */
function showApp() {
  $('#login-screen').classList.add('hidden');
  $('#landing').classList.add('hidden');
  $('#app').classList.remove('hidden');
  window.scrollTo(0, 0);
  viewingCompany = null;
  if (currentRole === 'admin') {
    navTo('admin_home');
  } else {
    // Load company data
    if (currentCompanyId === 'demo') {
      initDemoSession().then(()=>{ navTo('dashboard'); });
      return;
    } else if (currentCompanyId !== 'tiex') loadCompanyData();
    setupRealtimeSync();
    navTo('dashboard');
  }
}

/* =================== COMPANY DATA (new companies) =================== */
function loadCompanyData() {
  const uid = currentCompanyId;
  const w = localStorage.getItem('workers_' + uid);
  const e = localStorage.getItem('equipos_' + uid);
  if (w) personal = JSON.parse(w);
  if (e) equipos  = JSON.parse(e);
  const c = localStorage.getItem('contratos_' + uid);
  if (c) CONTRATOS = JSON.parse(c);
  const cp = localStorage.getItem('customPlatforms_' + uid);
  if (cp) CUSTOM_PLATFORMS = JSON.parse(cp);
  const pr = localStorage.getItem('platformReqs_' + uid);
  if (pr) PLATFORM_REQS = JSON.parse(pr);
  const pu = localStorage.getItem('platformUsers_' + uid);
  if (pu) PLATFORM_USERS = JSON.parse(pu);
  const es = localStorage.getItem('empresaState_' + uid);
  if (es) Object.assign(empresaState, JSON.parse(es));
}

function saveCompanyData() {
  if (!currentCompanyId || currentCompanyId === 'tiex') return;
  const uid = currentCompanyId;
  localStorage.setItem('workers_' + uid, JSON.stringify(personal));
  localStorage.setItem('equipos_' + uid, JSON.stringify(equipos));
  localStorage.setItem('contratos_' + uid, JSON.stringify(CONTRATOS));
  localStorage.setItem('customPlatforms_' + uid, JSON.stringify(CUSTOM_PLATFORMS));
  localStorage.setItem('platformReqs_' + uid, JSON.stringify(PLATFORM_REQS));
  localStorage.setItem('platformUsers_' + uid, JSON.stringify(PLATFORM_USERS));
  localStorage.setItem('empresaState_' + uid, JSON.stringify(empresaState));
}

// Override confirmAdd to also save
const _origConfirmAdd = typeof confirmAdd !== 'undefined' ? confirmAdd : null;

/* =================== ADMIN VIEWS =================== */
let adminCompanies = []; // loaded from Firestore

let pendingCompanies = []; // companies awaiting admin approval

async function loadAdminCompanies() {
  adminCompanies = [
    { id: 'demo', nombre: 'DEMO SpA', rut: '76.111.222-3', email: 'demo@acredittia.cl',
      workers: personal.length, equipos: equipos.length, contratos: CONTRATOS.length, pct: 68, status: 'approved' }
  ];
  pendingCompanies = [];
  if (db) {
    try {
      const snap = await db.collection('companies').get();
      snap.forEach(doc => {
        const d = doc.data();
        if (doc.id === 'tiex') return;
        const w = JSON.parse(localStorage.getItem('workers_' + doc.id) || '[]');
        const entry = { id: doc.id, nombre: d.nombre, rut: d.rut, email: d.email,
          workers: w.length, equipos: 0, contratos: 0, pct: 0, status: d.status || 'approved',
          createdAt: d.createdAt };
        if (d.status === 'pending') pendingCompanies.push(entry);
        else adminCompanies.push(entry);
      });
    } catch(e) { console.warn('Firestore companies error:', e); }
  }
  render();
}

async function approveCompany(id) {
  if (!db) return;
  try {
    // companyId === uid in the registration flow, so update both docs directly
    await db.collection('companies').doc(id).update({ status: 'approved' });
    await db.collection('users').doc(id).update({ status: 'approved' }).catch(()=>{});
    toast('Empresa aprobada — ya puede ingresar a la plataforma.');
    loadAdminCompanies();
  } catch(e) { toast('Error al aprobar: ' + e.message + ' — revisa las reglas de Firestore.'); }
}

async function rejectCompany(id) {
  if (!confirm('¿Rechazar esta solicitud? La empresa no podrá ingresar a la plataforma.')) return;
  if (!db) return;
  try {
    await db.collection('companies').doc(id).update({ status: 'rejected' });
    await db.collection('users').doc(id).update({ status: 'rejected' }).catch(()=>{});
    toast('Solicitud rechazada.');
    loadAdminCompanies();
  } catch(e) { toast('Error al rechazar: ' + e.message + ' — revisa las reglas de Firestore.'); }
}

function viewAdmin_home() {
  return `
  <div class="admin-header">
    <div class="admin-badge">🛡️ ADMIN · ACREDITTIA</div>
    <div class="admin-title">Panel de Administración</div>
    <div class="admin-sub">Vista global de todas las empresas y acreditaciones en la plataforma.</div>
  </div>
  <div class="content" style="padding:28px 34px">
    <div class="admin-stats">
      <div class="astat"><span class="asn">${adminCompanies.length}</span><span class="ast">Empresas activas</span></div>
      <div class="astat"><span class="asn" style="${pendingCompanies.length>0?'color:#F59E0B':''}">${pendingCompanies.length}</span><span class="ast">Solicitudes pendientes</span></div>
      <div class="astat"><span class="asn">${adminCompanies.reduce((a,c)=>a+c.workers,0)}</span><span class="ast">Trabajadores en plataforma</span></div>
      <div class="astat"><span class="asn">8</span><span class="ast">Faenas integradas</span></div>
    </div>

    ${pendingCompanies.length > 0 ? `
    <div style="background:#1a2a1a;border:1px solid #F59E0B;border-radius:12px;padding:20px;margin-bottom:28px">
      <h3 style="color:#F59E0B;margin-bottom:16px;font-size:1rem;display:flex;align-items:center;gap:8px">
        ⏳ Solicitudes pendientes de aprobación <span style="background:#F59E0B;color:#000;border-radius:999px;padding:1px 9px;font-size:.78rem;font-weight:700">${pendingCompanies.length}</span>
      </h3>
      ${pendingCompanies.map(c => `
      <div style="background:#0F1E2F;border:1px solid #1E3A5F;border-radius:10px;padding:14px 18px;display:flex;align-items:center;gap:14px;margin-bottom:10px;flex-wrap:wrap">
        <div style="flex:1;min-width:180px">
          <div style="color:#F1F5F9;font-weight:600;font-size:.92rem">${c.nombre}</div>
          <div style="color:#64748B;font-size:.78rem;margin-top:2px">${c.rut||'Sin RUT'} · ${c.email||''}</div>
        </div>
        <div style="display:flex;gap:8px;flex-shrink:0">
          <button onclick="approveCompany('${c.id}')"
            style="padding:7px 18px;background:#16a34a;color:#fff;border:none;border-radius:8px;font-size:.82rem;font-weight:600;cursor:pointer">
            ✓ Aprobar
          </button>
          <button onclick="rejectCompany('${c.id}')"
            style="padding:7px 14px;background:transparent;color:#EF4444;border:1px solid #EF4444;border-radius:8px;font-size:.82rem;cursor:pointer">
            ✕ Rechazar
          </button>
        </div>
      </div>`).join('')}
    </div>` : ''}

    <h3 style="color:#F1F5F9;margin-bottom:16px;font-size:1.1rem">Empresas activas</h3>
    <div class="company-grid">
      ${adminCompanies.map(c => `
      <div class="cmpcard" onclick="adminViewCompany('${c.id}')">
        <div class="cmptop">
          <div class="cmpic">🏢</div>
          <div>
            <h3>${c.nombre}</h3>
            <div class="cmpsub">${c.rut || 'Sin RUT'} · ${c.email || ''}</div>
          </div>
          <span class="cmpstatus" style="margin-left:auto">Activa</span>
        </div>
        <div style="display:flex;gap:18px;font-size:.82rem;color:#475569;margin-bottom:10px">
          <span>👷 ${c.workers} personas</span>
          <span>🚛 ${c.equipos} equipos</span>
          <span>📁 ${c.contratos} contratos</span>
        </div>
        <div class="cmpbar"><i style="width:${c.pct}%"></i></div>
        <div class="cmpmeta"><span>Cumplimiento</span><span style="color:var(--cyan);font-weight:700">${c.pct}%</span></div>
      </div>`).join('')}
      <div class="cmpcard" style="border-style:dashed;cursor:default;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:160px">
        <div style="font-size:2rem">➕</div>
        <div style="color:#475569;font-size:.9rem;text-align:center">Nuevas empresas pueden<br>registrarse desde el landing</div>
      </div>
    </div>
  </div>`;
}

function adminViewCompany(cid) {
  viewingCompany = cid;
  if (cid === 'demo') {
    initDemoSession().then(()=>navTo('dashboard'));
  } else if (cid === 'tiex') {
    seed();
    navTo('dashboard');
  } else {
    // Load new company data
    const savedW = JSON.parse(localStorage.getItem('workers_' + cid) || '[]');
    const savedE = JSON.parse(localStorage.getItem('equipos_' + cid) || '[]');
    personal = savedW; equipos = savedE;
    CONTRATOS = JSON.parse(localStorage.getItem('contratos_' + cid) || '[]');
    navTo('dashboard');
  }
}

/* =================== SIDEBAR LOGOUT BUTTON =================== */
// Override render to inject logout + admin info in sidebar
const _origUpdateChrome = updateChrome;
function updateChrome() {
  _origUpdateChrome();
  // Add user info to sidebar
  const side = document.querySelector('.side');
  if (!side) return;
  let userInfo = side.querySelector('.user-info-bar');
  if (!userInfo) {
    userInfo = document.createElement('div');
    userInfo.className = 'user-info-bar';
    userInfo.style.cssText = 'padding:12px 10px;border-top:1px solid #1E3A5F;margin-top:8px';
    side.appendChild(userInfo);
  }
  const name = currentUser ? (currentUser.displayName || currentUser.email || '') : '';
  const roleLabel = currentRole === 'admin' ? '🛡️ Admin' : '🏢 Empresa';
  userInfo.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
      <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--cyan),#6B8FFF);display:grid;place-items:center;font-weight:700;color:#fff;font-size:.85rem;flex-shrink:0">${name.charAt(0).toUpperCase()}</div>
      <div style="flex:1;min-width:0"><div style="color:#F1F5F9;font-size:.82rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</div><div style="color:#475569;font-size:.72rem">${roleLabel}</div></div>
    </div>
    ${currentRole==='admin' && viewingCompany ? `<button onclick="navTo('admin_home');viewingCompany=null;seed();" style="width:100%;padding:7px;border:1px solid #1E3A5F;border-radius:8px;background:transparent;color:#94A3B8;font-size:.78rem;cursor:pointer;margin-bottom:8px">← Volver al panel admin</button>` : ''}
    ${currentCompanyId==='demo'?`<button onclick="resetDemoData()" style="width:100%;padding:7px;border:1px solid #1E3A5F;border-radius:8px;background:transparent;color:#94A3B8;font-size:.72rem;cursor:pointer;margin-bottom:6px">↺ Resetear datos demo</button>`:''}
    <button onclick="doLogout()" style="width:100%;padding:8px;border:1px solid #1E3A5F;border-radius:9px;background:transparent;color:#EF4444;font-size:.82rem;font-weight:600;cursor:pointer">Cerrar sesión</button>
  `;
}


/* =================== FIRESTORE REAL-TIME SYNC =================== */
function sanitize(obj) {
  // Remove undefined values for Firestore
  return JSON.parse(JSON.stringify(obj, (k,v) => v === undefined ? null : v));
}

function setupRealtimeSync() {
  if (!db || currentCompanyId === 'tiex') return;
  // Clean up old listeners
  realtimeUnsub.forEach(u => u());
  realtimeUnsub = [];

  const cid = currentCompanyId;

  // Workers
  const unsubW = db.collection('companies').doc(cid).collection('workers')
    .onSnapshot(snap => {
      if (_rendering) return;
      const loaded = snap.docs.map(d => {
        const data = d.data();
        if (!data.docs || !data.docs.length) {
          data.docs = mkDocsLevel('personal', data.tstatus||'falta', data.vg||'', undefined, data.contrato);
        }
        return data;
      });
      personal = loaded;
      if (!$('#app').classList.contains('hidden')) { _rendering=true; render(); _rendering=false; }
    }, err => console.warn('Workers listener error:', err));

  // Equipos
  const unsubE = db.collection('companies').doc(cid).collection('equipos')
    .onSnapshot(snap => {
      if (_rendering) return;
      const loaded = snap.docs.map(d => {
        const data = d.data();
        if (!data.docs || !data.docs.length) {
          data.docs = mkDocsLevel('equipo', data.tstatus||'falta', data.vg||'', undefined, data.contrato);
        }
        return data;
      });
      equipos = loaded;
      if (!$('#app').classList.contains('hidden')) { _rendering=true; render(); _rendering=false; }
    }, err => console.warn('Equipos listener error:', err));

  // Contratos
  const unsubC = db.collection('companies').doc(cid).collection('contratos')
    .onSnapshot(snap => {
      if (_rendering || snap.empty) return;
      CONTRATOS = snap.docs.map(d => d.data());
      if (!$('#app').classList.contains('hidden')) { _rendering=true; render(); _rendering=false; }
    }, err => console.warn('Contratos listener error:', err));

  realtimeUnsub = [unsubW, unsubE, unsubC];
}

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

/* =================== FECHA =================== */
const HOY = new Date('2026-06-01');
function parseD(s){return new Date(s+'T00:00:00')}
function diasPara(s){ return Math.round((parseD(s)-HOY)/86400000); }
function fmt(s){ const d=parseD(s); return d.toLocaleDateString('es-CL',{day:'2-digit',month:'short',year:'numeric'}); }
function addDays(n){ const d=new Date(HOY); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); }

/* =================== CATEGORÍAS =================== */
const CATS={
  empresa:{label:'Empresa',icon:'🏢',desc:'Acredita a tu empresa contratista',color:'linear-gradient(135deg,#3D62F5,#2448E0)'},
  personal:{label:'Personal',icon:'👷',desc:'Acredita a tus trabajadores',color:'linear-gradient(135deg,#4F75FF,#3D62F5)'},
  equipo:{label:'Equipo',icon:'🚛',desc:'Acredita vehículos y maquinaria',color:'linear-gradient(135deg,#6B8FFF,#4F75FF)'}
};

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

/* =================== DOCUMENTOS DE EJEMPLO =================== */
/* Laboratorios y talleres aceptados por Minera Los Pelambres */
const LAB_MEDICOS_MLP=[
  {nom:'Centro Asistencial Parque Las Américas',loc:'Lampa, RM',cert:'Autorizado ACHS'},
  {nom:'Clínica Médica Serena Norte',loc:'La Serena, IV Región',cert:'Autorizado MLP 2024'},
  {nom:'IST — Instituto de Seguridad del Trabajo',loc:'Coquimbo, IV Región',cert:'Convenio MLP'},
  {nom:'Mutual de Seguridad C.Ch.C.',loc:'Santiago y regiones',cert:'Nacional'},
  {nom:'Centro Médico Alto del Norte SpA',loc:'Illapel, IV Región',cert:'Autorizado MLP 2025'},
  {nom:'ACHS — Asoc. Chilena de Seguridad',loc:'Nacional',cert:'Nacional'},
];
const TALLERES_MLP=[
  {nom:'Tecno-Maq Servicios Industriales Ltda.',loc:'Salamanca, IV Región',cert:'Autorizado MLP — Tracto-camiones y semirremolques'},
  {nom:'SINCA Ingeniería y Mantención SpA',loc:'La Serena, IV Región',cert:'Autorizado MLP — Equipos de levante y alzahombres'},
  {nom:'Taller Autorizado Volvo Norte',loc:'Coquimbo, IV Región',cert:'Concesionario oficial — Tracto-camiones Volvo'},
  {nom:'CertiFaena Ltda.',loc:'Santiago y IV Región',cert:'Certificados de Operatividad y Láminas'},
  {nom:'Mantención del Norte SpA',loc:'Salamanca / La Serena',cert:'Autorizado MLP — Camionetas 4x4 y buses'},
  {nom:'Taller Mercedes-Benz Trucks Norte',loc:'La Serena, IV Región',cert:'Concesionario oficial — Mercedes-Benz'},
];
const PROVEEDORES_GPS_MLP=[
  {nom:'Wisetrack Chile S.A.',loc:'Nacional',cert:'Integración directa SIGA/MLP'},
  {nom:'MiFlota GPS Ltda.',loc:'Santiago — soporte remoto',cert:'Homologado MLP 2025'},
  {nom:'SafeTrack Systems SpA',loc:'La Serena, IV Región',cert:'Homologado MLP — API SIGA'},
];

const EJEMPLOS={
  contrato:{
    nombre:'Contrato de Trabajo',
    ref:'Contrato de Trabajo.pdf · Anexo Contrato.pdf',
    campos:[['Empleador','Tiex SpA'],['RUT empleador','76.543.210-9'],['Representante legal','Administrador Tiex SpA'],['Trabajador','[Nombre trabajador]'],['RUT trabajador','[RUT]'],['Cargo','Conductor de Camión'],['Faena','Minera Los Pelambres'],['Fecha inicio','01-01-2026'],['Tipo','Plazo Fijo / Indefinido'],['Renovación','No'],['N° contrato MLP','4530058051']],
    notas:['✓ Firmado por ambas partes','✓ Timbre o sello empresa','✓ Indicar N° contrato con el mandante','✓ Cargo debe coincidir con el registrado en SIGA'],
    tip:'El contrato debe mencionar explícitamente la faena (Los Pelambres) y el N° de contrato con el mandante (MLP). Sin esto SIGA no valida la relación laboral. El Anexo de Contrato de Faena es un documento separado y también obligatorio.'},
  examen:{
    nombre:'Certificado de Salud y Examen de Altura',
    ref:'Certificado de Salud.pdf',
    campos:[['Centro asistencial','Centro Asistencial Parque Las Américas'],['Folio','0005579540'],['Empresa','Tiex SpA'],['Trabajador','[Nombre trabajador]'],['Cargo evaluado','Conductor de Camión'],['Fecha evaluación','[Fecha]'],['Resultado','APTO'],['Altitud evaluada','≥ 2.400 msnm (Los Pelambres)'],['Validez','12 meses']],
    notas:['✓ Centro debe estar en la lista de autorizados MLP','✓ Resultado explícito: APTO / NO APTO','✓ Altitud mínima evaluada: 2.400 msnm','✓ Folio y sello del centro médico visibles','✓ Vigencia de 12 meses desde la evaluación'],
    labs:LAB_MEDICOS_MLP,
    tip:'Los Pelambres exige evaluación de salud con aptitud para altura ≥ 2.400 msnm. El centro médico debe estar en la lista autorizada. La evaluación con resultado NO APTO impide el acceso a la faena.'},
  altura:{
    nombre:'Examen de Altura Geográfica',
    ref:'Certificado de Salud.pdf',
    campos:[['Centro asistencial','[Autorizado MLP]'],['Aptitud','APTO sobre 2.400 msnm'],['Saturación O₂ basal','≥ 92%'],['Tensión arterial','Normal'],['ECG','Normal'],['Validez','12 meses']],
    notas:['✓ Altitud evaluada debe ser ≥ 2.400 msnm','✓ Incluir ECG y saturación O₂','✓ Centro en lista MLP autorizada','✓ Firma médico con matrícula visible'],
    labs:LAB_MEDICOS_MLP,
    tip:'Sin este certificado no se puede ingresar a la faena. Se renueva cada 12 meses. Si el trabajador ha tenido episodios de mal de altura, puede requerir evaluación adicional.'},
  induccion:{
    nombre:'Inducción Hombre Nuevo — SSO MLP',
    ref:'Inducción Hombre Nuevo.pdf',
    campos:[['Nombre curso','INDUCCION SSO MLP'],['Relator','SERCOL'],['Plataforma','Academia MLP'],['Resultado','APROBADO'],['Nota','96%'],['Vigencia','24 meses'],['N° intentos','3 oportunidades'],['Duración online','Autoguiado'],['Faena','Los Pelambres']],
    notas:['✓ Puntaje mínimo aprobatorio: 70%','✓ El certificado lo emite directamente Academia MLP','✓ Nombre y RUT deben coincidir con SIGA','✓ Vigencia: 24 meses desde la aprobación','✓ No se acepta certificado de otra faena'],
    tip:'La inducción SSO MLP se toma online en la plataforma Academia MLP. El trabajador tiene 3 intentos. El certificado es emitido automáticamente por la plataforma al aprobar y se valida directo en SIGA.'},
  odi:{
    nombre:'ODI — Obligación de Informar los Riesgos Laborales',
    ref:'ODI.pdf',
    campos:[['Base legal','DS 44 / Art. 15'],['Cargo','Conductor de Camión'],['Empresa','Tiex SpA'],['RUT empresa','76.543.210-9'],['Faena','Minera Los Pelambres'],['N° contrato','4530058051'],['Área','Operaciones'],['Firma trabajador','Sí'],['Testigo','Supervisor'],['Fecha','[Fecha ingreso]']],
    notas:['✓ Debe mencionar N° de contrato MLP','✓ Firmado por trabajador y supervisor','✓ Indicar hora inicio y término de la charla','✓ Describir los riesgos específicos del cargo','✓ Se debe actualizar ante nuevos riesgos'],
    tip:'Documento legal obligatorio (DS 44). Informa los riesgos laborales específicos del cargo y la faena. Debe hacerse al ingreso y actualizarse ante cambios en las condiciones de trabajo. Sin firma del trabajador no es válido.'},
  rioshs:{
    nombre:'Reglamento Interno de Orden, Higiene y Seguridad (RIOHS)',
    ref:'Reglamento Interno.pdf',
    campos:[['Empresa','Tiex SpA'],['Entregado a DT','Sí'],['Registro SEREMI Salud','Sí'],['Versión vigente','2025'],['Firma recepción','Trabajador'],['Vigencia','Permanente (actualizar ante cambios)']],
    notas:['✓ Debe estar entregado a la Dirección del Trabajo','✓ Firmado y recibido por el trabajador','✓ Versión actualizada (año vigente)','✓ Incluir normas de conducta en faena minera'],
    tip:'El trabajador debe recibir y firmar el RIOHS al inicio de la relación laboral. La versión entregada debe estar registrada en la DT. Sin este documento el trabajador no puede ingresar a faena.'},
  curso:{
    nombre:'Certificado Manejo a la Defensiva y Alta Montaña',
    ref:'Manejo a la Defensiva.pdf',
    campos:[['N° certificado','22-707182'],['Trabajador','[Nombre trabajador]'],['Curso','Manejo a la Defensiva y Alta Montaña'],['OTEC','[Autorizado SENCE]'],['Duración','16 horas'],['Validez','2 años'],['Relator','Instructor certificado']],
    notas:['✓ N° certificado visible','✓ Nombre y RUT del trabajador correctos','✓ Firma y sello del relator / OTEC','✓ Incluir módulo Alta Montaña (específico MLP)','✓ Vigencia 2 años desde la aprobación'],
    tip:'Los Pelambres exige el módulo de Alta Montaña incluido en el curso. No se acepta certificado solo de "Manejo Defensivo" sin el módulo de montaña. El curso debe impartirlo un OTEC con código SENCE vigente.'},
  irlmina:{
    nombre:'Certificado IRL Mina y Chancado',
    ref:'IRL Mina y Chancado.pdf',
    campos:[['N° certificado','22-632457'],['Trabajador','[Nombre trabajador]'],['Curso','IRL Mina y Chancado'],['Plataforma','Academia MLP'],['Nota','Aprobado'],['Vigencia','1 año'],['Faena','Los Pelambres']],
    notas:['✓ Emitido por Academia MLP (plataforma oficial)','✓ N° certificado visible','✓ Vigencia 1 año — renovar antes de vencer','✓ Nombre y RUT deben coincidir con SIGA'],
    tip:'IRL (Instructivo de Riesgos Laborales) específico para las áreas de Mina y Chancado. Disponible en Academia MLP. Vigencia de solo 1 año — ¡renovar con tiempo! Sin este certificado el trabajador no puede operar en esas áreas.'},
  consentimiento:{
    nombre:'Consentimiento Alcohol y Drogas',
    ref:'Consentimiento Alcohol y Drogas.pdf',
    campos:[['Trabajador','[Nombre trabajador]'],['RUT','[RUT]'],['Empresa','Tiex SpA'],['Fecha','[Fecha firma]'],['Firma trabajador','Sí'],['Aceptación controles aleatorios','Sí']],
    notas:['✓ Firma original del trabajador','✓ Fecha de firma (no anterior al contrato)','✓ No requiere notario — es declaración jurada simple','✓ Una copia para la empresa, una para SIGA'],
    tip:'El trabajador declara aceptar controles aleatorios de alcohol y drogas. Sin este documento firmado no se puede ingresar a Los Pelambres. Se firma una sola vez (no se renueva salvo cambio de empleador).'},
  residencia:{
    nombre:'Certificado de Residencia (Cartola Hogar)',
    ref:'Certificado de Residencia.pdf',
    campos:[['Emisor','Registro Social de Hogares'],['N° folio','[Folio único]'],['Trabajador','[Nombre trabajador]'],['Dirección','[Dirección actualizada]'],['Última actualización','[Fecha]'],['Tramo vulnerabilidad','[Tramo]']],
    notas:['✓ Emitido desde plataforma RSH (chileatiende.gob.cl)','✓ No mayor a 3 meses de antigüedad','✓ Dirección debe coincidir con la del contrato','✓ Documento opcional — verificar si lo pide el contrato'],
    tip:'La Cartola Hogar del RSH (Registro Social de Hogares) es la forma estándar de acreditar residencia. Es gratis y se descarga desde www.chileatiende.gob.cl. No mayor a 3 meses de emisión.'},
  finiquito:{
    nombre:'Finiquito Empresa Anterior',
    ref:'Finiquito anterior.pdf',
    campos:[['Empresa anterior','[Nombre empresa]'],['Fecha término','[Fecha]'],['Causal','[Artículo 159/160/161]'],['Firma trabajador','Sí'],['Ratificado ante notario','Sí (recomendado)'],['Montos pagados','Incluidos']],
    notas:['✓ Firmado por ambas partes','✓ Idealmente ratificado ante notario o Inspector DT','✓ Causal de despido visible','✓ Liquidación de haberes incluida','✓ Documento opcional — solo si lo exige el contrato'],
    tip:'El finiquito anterior acredita que el trabajador no tiene obligaciones pendientes con empleadores anteriores. No siempre es obligatorio, pero cuando Los Pelambres lo pide, debe estar notariado.'},
  estudios:{
    nombre:'Certificado de Estudios',
    ref:'Certificado Estudios.pdf',
    campos:[['Establecimiento','[Nombre colegio/universidad]'],['Título / nivel','[Indicar]'],['Año egreso','[Año]'],['RUT alumno','[RUT trabajador]'],['Estado','Original o copia legalizada']],
    notas:['✓ Emitido por el establecimiento educacional','✓ Nombre completo sin abreviaturas','✓ Para técnicos: indicar especialidad','✓ Puede pedirse copia autorizada ante notario'],
    tip:'Requerido para cargos especializados (técnicos, operadores calificados). El nivel de estudios debe ser acorde al cargo. Se puede reemplazar por licencia de conducir profesional en cargos de conductor.'},
  licencia:{
    nombre:'Licencia Municipal de Conducir',
    ref:'Licencia de Conducir',
    campos:[['Clase','A2 / A3 / B / C1 (según equipo)'],['Municipalidad emisora','—'],['N° licencia','—'],['Vigencia','Según control en RC'],['Restricciones','Ninguna (verificar)']],
    notas:['✓ Clase adecuada para el equipo asignado (tracto = A3)','✓ Sin restricciones que impidan el cargo','✓ Vigente al momento de ingreso','✓ Para conductores de camión: Clase A2 o A3'],
    tip:'Para conductores de tracto-camiones se requiere Clase A3. Camionetas requieren B o C1. Verificar en el Registro Civil que no tenga suspensiones vigentes. La clase debe coincidir con el equipo declarado en SIGA.'},
  psico:{
    nombre:'Psicosensométrico Riguroso',
    ref:'Psicosensométrico',
    campos:[['Centro','[Autorizado Sernageomin]'],['Resultado','APTO'],['Pruebas','Reflejos, visión periférica, psicomotricidad, tiempo reacción'],['Validez','2 años'],['Tipo','Riguroso (no estándar)']],
    notas:['✓ Tipo RIGUROSO — no se acepta el estándar','✓ Centro autorizado por Sernageomin','✓ Incluir informe psicológico completo','✓ Validez 2 años — igual que la LIM'],
    labs:LAB_MEDICOS_MLP,
    tip:'Para la LIM (Licencia Interna de Mina) se exige el psicosensométrico RIGUROSO, que incluye evaluación psicológica completa y pruebas de campo visual, tiempo de reacción y psicomotricidad fina. El estándar no es válido para este proceso.'},
  f07:{
    nombre:'Solicitud AIC Mina (Formulario EMSIPOR)',
    ref:'Formulario AIC',
    campos:[['Tipo','AIC — Autorización Ingreso Conductor'],['Empresa','Tiex SpA'],['N° contrato','TIEX-MLP-TOP-2026'],['Conductor','[Nombre trabajador]'],['RUT','[RUT]'],['Tipo vehículo','[Según equipo asignado]'],['Área mina autorizada','Mina, Chancado, Depósito de Relaves'],['Plataforma','SIGA']],
    notas:['✓ Completar en sistema SIGA por el área de Acreditación','✓ Adjuntar todos los documentos EMSIPOR antes de enviar','✓ El supervisor de turno debe validar la solicitud','✓ Requiere aprobación del Jefe de Turno Mina'],
    tip:'La Solicitud AIC es el formulario de inicio del trámite de Licencia Interna de Mina. Se ingresa directamente en SIGA por el encargado de acreditación de Tiex SpA. Sin esta solicitud aprobada, el resto de los documentos no se pueden procesar en EMSIPOR.'},
  revtec:{
    nombre:'Revisión Técnica',
    ref:'Revisión Técnica MTT',
    campos:[['Planta','Autorizada MTT'],['Tipo equipo','[Tracto / camioneta / bus]'],['Resultado','APROBADA'],['Fecha revisión','[Fecha]'],['Próxima revisión','[Fecha]'],['N° planta','—']],
    notas:['✓ Planta certificada por MTT','✓ No se acepta "con observaciones"','✓ Tracto-camiones: revisión anual','✓ Camionetas: según año del vehículo'],
    tip:'La revisión técnica debe estar aprobada (no "con observaciones"). Los tracto-camiones tienen revisión anual independiente del año de fabricación. Verificar que el N° de placa coincida exactamente con el SIGA.'},
  soap:{
    nombre:'Seguro Obligatorio de Accidentes Personales (SOAP)',
    campos:[['Compañía aseguradora','[Nombre aseguradora]'],['Vehículo asegurado','[Patente]'],['Cobertura','Daños a terceros'],['Vigencia','Anual (enero a diciembre)'],['N° póliza','—']],
    notas:['✓ Vigente al momento de ingreso a faena','✓ Patente debe coincidir con SIGA','✓ No se acepta SOAP expirado ni de otro vehículo','✓ Renovación anual (año calendario)'],
    tip:'Renovación anual obligatoria en enero. Si el SOAP vence mientras el equipo está activo en faena, debe renovarse de inmediato — Los Pelambres no admite equipos sin SOAP vigente en sus instalaciones.'},
  gps:{
    nombre:'Certificado de Incorporación Multiflota GPS MLP',
    campos:[['Proveedor GPS','[Homologado MLP]'],['Patente equipo','[Patente]'],['Tipo','Seguimiento satelital en tiempo real'],['Integración SIGA','Sí'],['Estado','Activo'],['Período cobertura','[Fecha inicio – fin]']],
    notas:['✓ Proveedor en lista homologada MLP','✓ GPS instalado y verificado por el proveedor','✓ Señal activa en zona mina','✓ Integración con plataforma SIGA verificada'],
    talleres:PROVEEDORES_GPS_MLP,
    tallerLabel:'Proveedores GPS homologados por MLP',
    tip:'Los Pelambres exige GPS con integración a su plataforma SIGA para seguimiento en tiempo real dentro de la faena. Solo se aceptan proveedores de la lista homologada. El certificado debe indicar el período de cobertura del servicio.'},
  mantencion:{
    nombre:'Certificado de Mantenciones y Operatividad',
    campos:[['Taller','[Autorizado MLP]'],['Tipo servicio','Mantención preventiva + operatividad'],['Equipo','[Marca / Modelo / Patente]'],['Km / Horas al servicio','[Indicar]'],['Último servicio','[Fecha]'],['Próximo servicio','[Fecha]'],['Resultado inspección','APTO para operar']],
    notas:['✓ Taller en lista autorizada MLP','✓ Firma y timbre del mecánico responsable','✓ Indicar próxima fecha de mantención','✓ Para equipos de levante: incluir prueba de carga','✓ Vigencia máxima del certificado: 3 meses'],
    talleres:TALLERES_MLP,
    tallerLabel:'Talleres autorizados por Minera Los Pelambres',
    tip:'Los Pelambres exige que las mantenciones y certificados de operatividad sean emitidos por talleres de su lista autorizada. Un certificado de taller no autorizado será rechazado en garita. Vigencia máxima: 3 meses.'},
  seguro:{
    nombre:'Seguro Responsabilidad Civil',
    campos:[['Compañía','[Aseguradora]'],['Asegurado','Tiex SpA'],['Monto cobertura','UF 5.000 mínimo'],['Tipo','Responsabilidad civil daños a terceros'],['Vigencia','Anual']],
    notas:['✓ Monto mínimo: UF 5.000 (verificar bases del contrato)','✓ Póliza a nombre de la empresa contratista','✓ Vigente durante toda la ejecución del contrato','✓ Certificado de vigencia, no la póliza completa'],
    tip:'El monto mínimo de cobertura está definido en las bases del contrato MLP. Generalmente UF 5.000 para transporte general. Verificar si el contrato exige cobertura adicional para cargas peligrosas.'},
  f30:{
    nombre:'Certificado F30-1 (Obligaciones Laborales y Previsionales)',
    campos:[['Emisor','Dirección del Trabajo'],['Estado','Sin deudas'],['Empresa','Tiex SpA'],['RUT','76.543.210-9'],['Validez','30 días corridos']],
    notas:['✓ Emitido desde www.dt.gob.cl','✓ Vigencia solo 30 días — solicitar cerca de la entrega','✓ Estado: "Sin deudas" (cualquier deuda bloquea)','✓ Incluir todas las sucursales de la empresa'],
    tip:'¡Atención! El F30-1 vence a los 30 días. Solicitar el día antes de presentarlo. Si la empresa tiene deudas previsionales, MLP puede retener pagos hasta regularizar. Se descarga gratis desde www.dt.gob.cl.'},
  mutual:{
    nombre:'Certificado Ley 16.744 (Adhesión Mutualidad)',
    campos:[['Organismo administrador','Mutual de Seguridad / ACHS / IST'],['Empresa','Tiex SpA'],['Ley','16.744'],['Estado','Vigente'],['Trabajadores cubiertos','Todos los del contrato']],
    notas:['✓ Todos los trabajadores del contrato deben estar cubiertos','✓ Emitido por el organismo administrador','✓ Indica N° de adherentes activos','✓ Sin este certificado no se puede iniciar operaciones'],
    tip:'Acredita que la empresa está adherida a la Ley 16.744 (Seguro de Accidentes del Trabajo). Sin este certificado MLP no permite el inicio de actividades. Los trabajadores subcontratados también deben estar cubiertos.'},
  rioshs:{
    nombre:'Reglamento Interno de Orden, Higiene y Seguridad (RIOHS)',
    campos:[['Empresa','Tiex SpA'],['Entregado a DT','Sí'],['Registro SEREMI Salud','Sí'],['Versión','[Año vigente]'],['Firma recepción','Trabajador'],['Vigencia','Permanente']],
    notas:['✓ Debe entregarse a la DT (registro obligatorio)','✓ Cada trabajador debe firmarlo al ingresar','✓ Versión actualizada — revisar anualmente','✓ Incluir normas específicas de faena minera'],
    tip:'La versión entregada al trabajador debe ser la misma registrada en la DT. MLP puede pedir el acuse de recibo de la DT como comprobante. Actualizar el RIOHS ante cambios en la ley o en las condiciones de trabajo.'},
  programa:{
    nombre:'Programa de Prevención de Riesgos (SSO)',
    campos:[['Responsable','Experto en Prevención (acreditado)'],['N° registro','—'],['Vigencia','Anual'],['Faena cubierta','Los Pelambres'],['Firma responsable','Sí']],
    notas:['✓ Firmado por Experto en Prevención con registro vigente','✓ Adaptado a la faena específica (Los Pelambres)','✓ Incluir matriz de riesgos del contrato','✓ Vigencia anual — renovar cada año'],
    tip:'El programa debe ser específico para la faena y el tipo de servicio. Un programa genérico puede ser rechazado por el área SSO de MLP. Incluir procedimientos de emergencia propios de alta montaña.'},
  sii:{
    nombre:'Copia Carta Inicio de Actividades (SERNAGEOMIN)',
    campos:[['Emisor','SERNAGEOMIN'],['Empresa','Tiex SpA'],['Giro autorizado','Transporte minero'],['Región','IV Región de Coquimbo'],['Estado','Vigente']],
    notas:['✓ Solo empresas que ingresan por primera vez a la faena','✓ Vigente y con sello original SERNAGEOMIN','✓ Giro debe incluir "transporte en faenas mineras"','✓ Solicitar en oficina regional SERNAGEOMIN Coquimbo'],
    tip:'Requerido por MLP al iniciar operaciones. Acredita que la empresa está autorizada para operar en faenas mineras ante el organismo regulador. El giro declarado ante SERNAGEOMIN debe coincidir con el tipo de servicio del contrato.'},
  circulacion:{
    nombre:'Permiso de Circulación',
    campos:[['Municipalidad emisora','[Municipalidad]'],['Patente','[Patente equipo]'],['Tipo vehículo','[Tracto / camioneta / bus]'],['Vigencia','Anual'],['Fecha renovación','Marzo o Junio (según tipo)']],
    notas:['✓ Año vigente — no se acepta vencido','✓ Patente debe coincidir con el registro en SIGA','✓ Para semirremolques: permiso de circulación propio','✓ Pesados: renovación en junio'],
    tip:'Los tractocamiones y semirremolques renuevan en junio; camionetas y buses en marzo-mayo. El permiso del semirremolque es independiente del tracto. Sin permiso vigente el equipo no puede ingresar a garita.'},
  extintor:{
    nombre:'Certificado de Láminas (Mica/Tapas)',
    campos:[['Equipo','[Patente]'],['Tipo','Láminas retro-reflectantes'],['Norma','DS 158 / estándar MLP'],['Inspector','[Taller autorizado MLP]'],['Vigencia','1 año']],
    notas:['✓ Láminas sin roturas, suciedad o decoloración','✓ Posición exacta según estándar MLP (plano de laminado)','✓ Emitido por taller en lista autorizada MLP','✓ Vigencia 1 año — revisar al renovar mantención'],
    talleres:TALLERES_MLP,
    tallerLabel:'Talleres autorizados para certificar láminas en MLP',
    tip:'Los Pelambres tiene un estándar propio de laminado para vehículos en faena (colores, posición y tamaño de láminas según tipo de equipo). Solicitar el plano de laminado al área de Acreditación MLP antes de certificar.'},
  barra:{
    nombre:'Certificado Barra Antivuelcos (Roll Bar)',
    campos:[['Aplica a','Camionetas doble cabina en área Mina'],['Tubo','Ø ≥ 50 mm, espesor ≥ 3 mm'],['Certificado','Fabricante o taller certificado'],['Soldadura','Inspeccionada'],['Anclaje','Estructura de chasis']],
    notas:['✓ Obligatoria para camionetas que ingresan al área Mina','✓ Certificado del fabricante o soldador calificado','✓ Tubo de acero (no hierro colado)','✓ Verificar que no obstruya visibilidad trasera'],
    talleres:TALLERES_MLP,
    tallerLabel:'Talleres autorizados para instalar y certificar barras en MLP',
    tip:'Solo aplica a camionetas de doble cabina que operan dentro del área Mina. En superficie (acceso, oficinas) no es obligatoria. El Roll Bar debe estar instalado correctamente — no se acepta barra "postiza" o desmontable.'},
  checklist:{
    nombre:'Inspección Visual (Check List de Garita)',
    campos:[['Revisor','Inspector Protección Industrial MLP'],['Garita','Principal / Sector Mina'],['Resultado','Aprobado'],['Observaciones','[Indicar si hay]'],['Próxima revisión','[Según programa]']],
    notas:['✓ Se realiza en garita al ingresar por primera vez','✓ Inspector MLP revisa el equipo en presencia del conductor','✓ Cualquier observación debe corregirse antes del ingreso','✓ El resultado se registra en SIGA automáticamente'],
    tip:'La inspección visual de garita es el último paso antes del ingreso. El inspector verifica láminas, GPS activo, extintores, documentación en cabina y estado general del vehículo. Si hay observaciones el equipo queda en cuarentena hasta corregir.'},
  gases:{
    nombre:'Certificado Emisión de Gases',
    campos:[['Planta revisión','[Autorizada MTT]'],['Resultado','APROBADO'],['Equipo','[Patente]'],['Validez','Según revisión técnica']],
    notas:['✓ Se obtiene junto a la revisión técnica','✓ Niveles de CO, HC y NOx dentro de norma','✓ Para equipos diesel: verificar opacímetro'],
    tip:'Se obtiene como parte de la revisión técnica vehicular. Para camiones diesel, el nivel de opacidad de humos debe estar dentro de norma EURO 3 como mínimo (MLP puede exigir EURO 5 para equipos nuevos).'},
  psico:{
    nombre:'Psicosensométrico Riguroso',
    campos:[['Centro','[Autorizado Sernageomin/MLP]'],['Resultado','APTO'],['Pruebas','Reflejos, visión, psicomotricidad, atención'],['Tipo','Riguroso (no estándar)'],['Validez','2 años']],
    notas:['✓ Tipo RIGUROSO — el estándar no es válido para LIM','✓ Centro en lista autorizada','✓ Informe psicológico adjunto','✓ Validez 2 años (igual que la LIM)'],
    labs:LAB_MEDICOS_MLP,
    tip:'Para la LIM se exige el psicosensométrico RIGUROSO, que incluye evaluación psicológica completa además de las pruebas físicas estándar. El tipo estándar NO es válido para este proceso.'},
};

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

/* =================== CONTRATOS / PROYECTOS =================== */
// Un proyecto de acreditación = un CONTRATO dentro de una FAENA.
// Puede haber 2 (o más) contratos en la misma faena → se distinguen por NOMBRE DE CONTRATO.
// === Contratos reales de TIEX (transporte minero) ===
let CONTRATOS=[
  {id:'c0', nombre:'MLP Operaciones', cod:'TIEX-MLP-OP-2025', faena:'flp'},
  {id:'c1', nombre:'MLP 4100', cod:'TIEX-MLP-4100-2025', faena:'flp'},
  {id:'c2', nombre:'MLP PAO', cod:'TIEX-MLP-PAO-2025', faena:'flp'},
  {id:'c3', nombre:'Candelaria', cod:'TIEX-CAN-2025', faena:'fcan'},
  {id:'c4', nombre:'Centinela', cod:'TIEX-CEN-2025', faena:'fcen'},
  {id:'c5', nombre:'El Teniente', cod:'TIEX-TEN-2025', faena:'ften'},
];
function getContrato(id){ const c=CONTRATOS.find(x=>x.id===id); if(!c)return null; return {...c, faenaObj:getFaena(c.faena)}; }
function contratosDeFaena(fid){ return CONTRATOS.filter(c=>c.faena===fid); }

function deleteContrato(id){
  const ct=getContrato(id);
  if(!ct) return;
  const perCount=personal.filter(s=>s.contrato===id).length;
  const eqCount=equipos.filter(s=>s.contrato===id).length;
  const warn=perCount>0||eqCount>0
    ?`<div style="background:#fef3c7;border:1px solid #fcd34d;border-radius:10px;padding:12px;margin:14px 0;font-size:.8rem;color:#92400e">
        <strong>⚠️ Este contrato tiene datos asociados:</strong><br>
        ${perCount>0?`• ${perCount} trabajador(es) en el roster<br>`:''}
        ${eqCount>0?`• ${eqCount} equipo(s)/vehículo(s) en el roster<br>`:''}
        Al eliminar el contrato se eliminarán también estos registros.
      </div>`
    :'<div style="font-size:.82rem;color:#64748b;margin:14px 0">Este contrato no tiene personal ni equipos asociados.</div>';
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box" style="max-width:480px;width:95vw">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:4px">
      <div style="width:36px;height:36px;background:#fee2e2;border-radius:10px;display:grid;place-items:center;font-size:1.1rem">🗑</div>
      <h3 style="margin:0;font-size:1.05rem;color:#dc2626">Eliminar contrato</h3>
    </div>
    <div style="font-size:.85rem;color:#64748b;margin-bottom:4px">¿Estás seguro de que deseas eliminar el contrato <strong style="color:#1E293B">${ct.nombre}</strong>?</div>
    ${warn}
    <div class="row" style="margin-top:16px">
      <button class="cancelbtn" onclick="closeModal()">Cancelar</button>
      <button style="background:#dc2626;color:#fff;border:none;padding:8px 20px;border-radius:10px;font-weight:700;font-size:.88rem;cursor:pointer" onclick="confirmDeleteContrato('${id}')">Sí, eliminar contrato</button>
    </div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}

function confirmDeleteContrato(id){
  // Remove from memory
  const removedPersonal=personal.filter(s=>s.contrato===id);
  const removedEquipos=equipos.filter(s=>s.contrato===id);
  CONTRATOS=CONTRATOS.filter(c=>c.id!==id);
  personal=personal.filter(s=>s.contrato!==id);
  equipos=equipos.filter(s=>s.contrato!==id);
  delete empresaState[id];
  delete CUSTOM_PLATFORMS[id];
  Object.keys(PLATFORM_REQS).forEach(k=>{ if(k.startsWith(id+'::')) delete PLATFORM_REQS[k]; });
  // Persist deletions
  persistState();
  if(db && currentCompanyId && currentCompanyId!=='demo'){
    const cid=currentCompanyId;
    db.collection('companies').doc(cid).collection('contratos').doc(id).delete().catch(e=>console.warn(e));
    removedPersonal.forEach(s=>db.collection('companies').doc(cid).collection('workers').doc(s.id).delete().catch(e=>{}));
    removedEquipos.forEach(s=>db.collection('companies').doc(cid).collection('equipos').doc(s.id).delete().catch(e=>{}));
  }
  closeModal();
  toast('Contrato eliminado correctamente.');
  if(nav.proj&&nav.proj.id===id){ nav={screen:'contratos'}; }
  render();
}

/* coordenadas aprox. por región para el mapa de Chile (viewBox 0 0 240 680) */
const REGCOORD={
  'Arica y Parinacota':{x:150,y:34},'Tarapacá':{x:150,y:80},'Antofagasta':{x:146,y:150},
  'Atacama':{x:140,y:225},'Coquimbo':{x:132,y:295},'Valparaíso':{x:120,y:352},
  'Metropolitana':{x:128,y:378},"O'Higgins":{x:124,y:408},'Maule':{x:120,y:442},
  'Ñuble':{x:118,y:472},'Biobío':{x:112,y:500},'La Araucanía':{x:110,y:535},
  'Los Ríos':{x:106,y:565},'Los Lagos':{x:104,y:595},'Aysén':{x:96,y:625},'Magallanes':{x:90,y:655}
};

/* =================== ROSTERS (datos ficticios) =================== */
// estado documento de un sujeto: {t,o,ej, estado:'ok'|'falta', vence:'YYYY-MM-DD'|null, files:[]}
function mkDocs(cat, plan, plat, cid){
  // plan: array paralelo a template con [estado, diasVence]; si falta => estado 'falta'
  // plat: nombre de la plataforma del mandante que exige estos documentos (default SIGA)
  // cid: contrato — si tiene requisitos propios (CONTRATO_REQ_OVERRIDE), se usan esos en vez de los genéricos
  const tpl=reqTemplate(cat,cid); plat=plat||'SIGA';
  return tpl.map((r,i)=>{
    const p=plan&&plan[i];
    if(!p) return {...r,plat,estado:'falta',vence:null,files:[]};
    return {...r,plat,estado:'ok',vence: p[1]!=null? addDays(p[1]) : null, files:['documento.pdf']};
  });
}
// genera plan "casi completo" con algunos vencimientos
function planFull(cat,overrides,cid){
  const tpl=reqTemplate(cat,cid);
  const base=tpl.map((r,i)=> r.o||Math.random()>.4 ? ['ok', [180,365,90,120,300][i%5]] : null);
  if(overrides) overrides.forEach(o=>{ base[o.i]= o.miss? null : ['ok', o.v]; });
  return base;
}

let personal=[]; let equipos=[];
/* === Datos reales de TIEX [nombre, rut/patente, cargo/tipo, contrato, nivel, vigencia] === */
const TIEX_PER=[["Castro Juan","016.458.275-2","Conductor Nacional","c0","falta",""],["Esquivel Cristian","017.117.262-4","Conductor Nacional","c0","falta",""],["Vicencio Humberto","015.066.367-9","Conductor Nacional","c0","falta",""],["Ruiz Jose","010.909.894-9","Conductor Nacional","c1","ok","2026-02-28"],["Aguilar Ismael","013.455.041-4","Conductor Nacional","c1","ok","2026-02-28"],["Pozo Ricardo","013.911.892-8","Conductor Nacional","c0","falta",""],["Muñoz Javier","018.151.535-K","Conductor Nacional","c0","falta",""],["Sandoval Luis","016.198.434-5","Conductor Nacional","c0","falta",""],["Roco Alfredo","011.784.946-5","Conductor Nacional","c1","ok","2026-02-28"],["Vilches Leonardo","016.204.857-0","Conductor Nacional","c0","falta",""],["Cruz Carlos","009.879.731-9","Conductor Nacional","c1","ok","2026-02-28"],["Albarenga Jeremias","19.658.591-5","Operador de Modulo","c0","falta",""],["Zambrano Felipe","18.900.111-2","Conductor","c1","ok","2026-02-28"],["Mondiglio Luis","018.762.718-4","Supervisor-Operador","c1","ok","2026-02-28"],["Borquez Luis","013.497.865-1","Conductor Nacional","c1","ok","2026-02-28"],["Bahamondes Richard","17.555.222-3","Conductor","c1","falta","2026-03-03"],["Lucero Carolina","18.333.444-5","Conductor","c1","ok",""],["Gonzalez Edicto","010.648.595-K","Conductor Nacional","c0","ok",""],["Flores Luis","007.148.715-6","Conductor Nacional","c0","ok",""],["Guevara Juan","015.119.022-7","Conductor Nacional","c0","ok",""],["Carrizo Luis","013.174.945-7","Conductor Nacional","c0","ok",""],["Silva Roberto","011.364.047-2","Operador de Modulo","c0","ok",""],["Cortes Victor","013.180.956-5","Supervisor-Escolta","c0","ok",""],["Alarcon Jose","008.660.877-4","Conductor Nacional","c3","falta",""],["Vasquez Sergio","012.405.735-3","Conductor Nacional","c3","falta",""],["Vicencio Humberto","015.066.367-9","Conductor Nacional","c3","falta",""],["Reyes Antonio","011.600.499-2","Conductor Nacional","c3","falta",""],["Castro Renato","010.477.599-3","Conductor Nacional","c3","falta",""],["Galvez Pablo","016.091.705-9","Conductor Nacional","c3","falta",""],["Madariaga Eduardo","006.881.454-5","Conductor Nacional","c3","falta",""],["Pastenes Julio","009.307.682-6","Conductor Nacional","c3","falta",""],["Palma Eliecer","013.603.481-2","Conductor Nacional","c3","falta",""],["Palma Eliecer","013.603.481-2","Conductor Nacional","c0","venc",""],["Alarcon Jose","008.660.877-4","Conductor Nacional","c2","ok",""],["Fredes Felipe","018.397.594-3","Supervisor","c4","ok",""],["Rivera Juan","016.046.229-9","Supervisor","c4","falta",""],["Cueto Cristian","013.183.595-7","Conductor Nacional","c4","ok",""],["Sepulveda Eduardo","016.218.419-9","Conductor Nacional","c4","ok",""],["Abaca Felipe","017.954.954-9","Conductor Nacional","c4","ok",""],["Rivera Jose","011.137.905-K","Supervisor","c4","ok",""],["Loyola Hector","016.577.435-3","Conductor Nacional","c4","ok",""],["Morales Nicolas","010.961.493-9","Conductor Nacional","c4","ok",""],["Arias Fredy","013.453.121-5","Supervisor","c4","ok",""],["Sepulveda Diego","017.748.601-9","Conductor Nacional","c4","ok",""],["Muñoz Raul","016.873.091-8","Conductor Nacional","c4","ok",""],["Reyes Antonio","011.600.499-2","Conductor Nacional","c4","ok",""],["Godoy Victor","016.539.832-7","Conductor Nacional","c4","ok",""],["Aguilar Ismael","013.455.041-4","Conductor Nacional","c5","ok",""],["Castro Renato","010.477.599-3","Conductor Nacional","c5","ok",""],["Esquivel Cristian","017.117.262-4","Conductor Nacional","c5","ok",""],["Reyes Antonio","011.600.499-2","Conductor Nacional","c5","ok",""],["Vasquez Sergio","012.405.735-3","Conductor Nacional","c5","ok",""],["Galvez Pablo","016.091.705-9","Conductor Nacional","c5","ok",""],["Pastenes Julio","009.307.682-6","Conductor Nacional","c5","ok",""],["Reyes Antonio","011.600.499-2","Conductor Nacional","c2","ok","2026-03-20"],["Valenzuela Eduardo","014.161.456-8","Conductor Nacional","c0","ok",""],["Alfaro Cristian","015.462.758-8","Conductor","c0","falta",""],["Norca Gutierrez","20.111.222-3","Prevencionista","c2","ok",""],["Reyes Cristian","012.956.158-0","Supervisor-Escolta","c2","ok",""],["Rivera Juan","016.046.229-9","Supervisor","c5","falta","2026-03-20"],["Arancibia Jorge","17.222.333-4","Supervisor","c5","falta","2026-03-20"],["Castro Tomas","016.244.326-7","Supervisor-Operador","c5","falta","2026-03-20"],["Cueto Cristian","013.183.595-7","Conductor Nacional","c5","falta","2026-03-20"]];
const TIEX_EQ=[["Volvo FH","LXDY88","Tracto-Camión","c1","baja",""],["Volvo FH","LXDY86","Tracto-Camión","c1","ok",""],["Volvo FH","RPDC68","Tracto-Camión","c1","ok",""],["Volvo FH","RPDC71","Tracto-Camión","c1","ok",""],["Mercedes Benz Actros 3358","VBPD21","Tracto-Camión","c1","ok",""],["Mercedes Benz Actros 2653","VBSV64","Tracto-Camión","c1","ok",""],["Mercedes Benz Actros 2653","VBSV47","Tracto-Camión","c1","ok",""],["Mercedes Benz Actros 2653","VBSV62","Tracto-Camión","c1","ok",""],["Volvo FH","RPDC70","Tracto-Camión","c1","proc",""],["Randon SR PT CS 0226","GRCJ38","Semirremolque","c1","ok",""],["Randon SR PT CS 0230","PXCP32","Semirremolque","c1","ok",""],["Randon SR PT CS 0230","PXKD22","Semirremolque","c1","ok",""],["Randon SR PT CS 0230","PXKD23","Semirremolque","c1","ok",""],["Randon SR PT CS 0230","PXKD24","Semirremolque","c1","venc",""],["Randon SR PT CS 0228","JL5050","Semirremolque","c1","venc",""],["Randon SR PT CS 0228","JL5051","Semirremolque","c1","ok",""],["Randon SR CS AL 0335","PXCP30","Semirremolque","c1","ok",""],["Randon SR PT RB 0330","JWPW95","Semirremolque","c1","ok",""],["Randon SR PT RB 0330","JWPW98","Semirremolque","c1","venc",""],["Goren SR CB CD 4M80","GRJF88","Semirremolque","c1","venc",""],["Randon SR CT PD 0345","JH3568","Semirremolque","c1","venc",""],["Goren 24M","JL3510","Rampla Plana","c0","ok",""],["Titan Rampla","JK1595","Semirremolque","c0","ok",""],["Titan CB 16","KDHP70","Semirremolque","c1","ok",""],["Goren SR 4M","PXJP30","Semirremolque","c1","ok",""],["Goren SR 4M","PXFS75","Semirremolque","c1","ok",""],["Cometto 31 MS","JF8415","Semirremolque","c1","ok",""],["Cometto MGSL 4","GRFP66","Semirremolque","c1","ok",""],["Goldhofer THP SL4","JK2963","Semirremolque","c1","ok",""],["Cometto 31 MS","JF8418","Semirremolque","c1","ok",""],["Cometto 31 MS","JL6248","Semirremolque","c1","ok",""],["Kamag K 2504","JL1541","Semirremolque","c0","ok",""],["Randon SR CS AL 0335","KDHP67","Semirremolque","c0","ok",""],["Titan Cama Baja","KDHP83","Semirremolque","c0","ok",""],["Volvo FH","KSBD97","Tracto-Camión","c0","ok",""],["Volvo FH","LXDY87","Tracto-Camión","c0","ok",""],["Volvo FH","PBFG49","Tracto-Camión","c0","ok",""],["Volvo FH","PJJP63","Tracto-Camión","c0","ok",""],["Volvo FH","PJJP64","Tracto-Camión","c0","ok",""],["Goldhofer THP/SL","PXKD33","Semirremolque","c0","ok",""],["Freightliner CA116","SWDL25","Tracto-Camión","c0","ok",""],["Mercedes Benz Actros 2653","VBSV60","Tracto-Camión","c0","ok",""],["Volvo FH","LXXL83","Tracto-Camión","c4","ok",""],["Volvo FH","PYCF79","Tracto-Camión","c4","ok",""],["Tremac Cama Baja","JE9740","Semirremolque","c4","ok",""]];

function mkDocsLevel(cat,lv,vg,plat,cid){
  const tpl=reqTemplate(cat,cid); const vgFut = vg && parseD(vg)>=HOY; plat=plat||'SIGA';
  return tpl.map((r,idx)=>{
    const okD=(days)=>({...r,plat,estado:'ok',vence:(vgFut?vg:addDays(days)),files:['documento.pdf']});
    const faltaD=()=>({...r,plat,estado:'falta',vence:null,files:[]});
    if(lv==='ok') return okD(150+(idx*37)%200);
    if(lv==='venc'){ if(idx===0||idx===2) return {...r,plat,estado:'ok',vence:(vg&&parseD(vg)<HOY?vg:addDays(-(4+idx*5))),files:['documento.pdf']}; return okD(120+(idx*29)%160); }
    if(lv==='proc') return idx%2===0?okD(90+(idx*31)%150):faltaD();
    if(lv==='baja') return faltaD();
    return idx===0?okD(200):faltaD();
  });
}
function seed(){
  const colorsP=['#2448E0','#3D62F5','#1a3db8','#4F75FF'];
  const colorsE=['#1E3A8A','#2448E0','#163278','#3D62F5'];
  personal=TIEX_PER.map((p,i)=>({id:'p'+i,nombre:p[0],rut:p[1],cargo:p[2],contrato:p[3],tstatus:p[4],color:colorsP[i%colorsP.length],docs:mkDocsLevel('personal',p[4],p[5])}));
  equipos=TIEX_EQ.map((e,i)=>({id:'e'+i,nombre:e[0],rut:e[1],cargo:e[2],contrato:e[3],tstatus:e[4],color:colorsE[i%colorsE.length],docs:mkDocsLevel('equipo',e[4],e[5])}));
}
seed();

function rosterFor(cat,contratoId){
  const arr = cat==='personal'?personal: cat==='equipo'?equipos: [];
  return arr.filter(x=>x.contrato===contratoId);
}
function rosterContrato(cid){ return [...personal.filter(p=>p.contrato===cid), ...equipos.filter(e=>e.contrato===cid)]; }

/* =================== ESTADO DOC / ALERTAS =================== */
function docStatus(d){
  if(d.estado!=='ok') return 'falta';
  if(d.vence==null) return 'ok';
  const dd=diasPara(d.vence);
  if(dd<0) return 'venc';
  if(dd<=30) return 'porvenc';
  return 'ok';
}
function subjectStats(s){
  let total=s.docs.length, ok=0, falta=0, venc=0, porvenc=0;
  s.docs.forEach(d=>{ const st=docStatus(d);
    if(st==='ok')ok++; else if(st==='falta'){falta++; if(d.o)/*obligatorio faltante*/;}
    else if(st==='venc')venc++; else if(st==='porvenc')porvenc++; });
  const cumplidos=ok+venc+porvenc; // existe documento
  const pct=Math.round((ok)/total*100);
  return {total,ok,falta,venc,porvenc,pct,cumplidos};
}
function subjectAlert(s){
  const st=subjectStats(s);
  if(st.venc>0) return {cls:'a-venc',txt:`⛔ ${st.venc} vencido${st.venc>1?'s':''}`};
  if(st.porvenc>0) return {cls:'a-porvenc',txt:`⏰ ${st.porvenc} por vencer`};
  if(st.falta>0) return {cls:'a-falta',txt:`📋 ${st.falta} pendiente${st.falta>1?'s':''}`};
  return {cls:'a-ok',txt:'✓ Al día'};
}

/* =================== EMPRESA (estado a nivel contrato) =================== */
const empresaState={}; // faenaId -> docs[]
function getEmpresaDocs(fid){
  if(!empresaState[fid]) empresaState[fid]=mkDocs('empresa', planFull('empresa',[{i:2,v:18},{i:5,miss:true}],fid), undefined, fid);
  return empresaState[fid];
}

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

/* =================== ESTADÍSTICAS GLOBALES =================== */
function allSubjects(){ return [...personal.map(x=>({...x,cat:'personal'})),...equipos.map(x=>({...x,cat:'equipo'}))]; }
function globalStats(){
  let venc=0,porvenc=0,falta=0,okDocs=0,totDocs=0;
  allSubjects().forEach(s=>{ const st=subjectStats(s); venc+=st.venc;porvenc+=st.porvenc;falta+=st.falta;okDocs+=st.ok;totDocs+=st.total; });
  CONTRATOS.forEach(c=>{ getEmpresaDocs(c.id).forEach(d=>{ totDocs++; const ds=docStatus(d); if(ds==='ok')okDocs++; else if(ds==='venc')venc++; else if(ds==='porvenc')porvenc++; else falta++; }); });
  return {venc,porvenc,falta,okDocs,totDocs};
}
function contratoStats(cid){
  let ok=0,tot=0,personas=personal.filter(p=>p.contrato===cid).length;
  rosterContrato(cid).forEach(s=>{const st=subjectStats(s);ok+=st.ok;tot+=st.total;});
  getEmpresaDocs(cid).forEach(d=>{tot++;if(docStatus(d)==='ok')ok++;});
  const pct=tot?Math.round(ok/tot*100):0;
  return {ok,tot,pct,personas};
}

/* =================== DASHBOARD =================== */
function donutSvgSmall(pct,color){
  const r=22,c=26,ci=2*Math.PI*r,dash=Math.min(pct/100,1)*ci;
  return `<div class="donut-kpi"><svg width="52" height="52" viewBox="0 0 52 52"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="rgba(15,23,42,.08)" stroke-width="5"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${color}" stroke-width="5" stroke-dasharray="${dash} ${ci}" stroke-linecap="round"/></svg><span class="pct-label">${pct}%</span></div>`;
}
function viewDashboard(){
  const g=globalStats();
  const al=g.venc+g.porvenc;
  const pct=g.totDocs?Math.round(g.okDocs/g.totDocs*100):0;
  const faenasActivas=CONTRATOS.length;
  const byRut={};personal.forEach(s=>{byRut[s.rut]=1;});
  const personasUnicas=Object.keys(byRut).length;
  const byPat={};equipos.forEach(e=>{byPat[e.rut]=1;});
  const equiposUnicos=Object.keys(byPat).length;
  const perAcred=personal.filter(s=>subjectStats(s).pct>=70).length;
  const eqAcred=equipos.filter(s=>subjectStats(s).pct>=70).length;

  // 5 KPI cards
  const kpis=`<div class="dkpis5">
    <div class="dkpi5"><div class="ic5">📋</div><div><div class="kt">Contratos activos</div><div class="kn">${faenasActivas}</div><div class="ks">de ${faenasActivas} contratos totales</div></div></div>
    <div class="dkpi5"><div class="ic5">🏔️</div><div><div class="kt">Faenas activas</div><div class="kn">${faenasActivas}</div><div class="ks">de ${faenasActivas} faenas totales</div></div></div>
    <div class="dkpi5"><div class="ic5">👥</div><div><div class="kt">Personal acreditado</div><div class="kn">${perAcred}</div><div class="ks ok">de ${personasUnicas} trabajadores</div></div></div>
    <div class="dkpi5"><div class="ic5">🚛</div><div><div class="kt">Equipos acreditados</div><div class="kn">${eqAcred}</div><div class="ks ok">de ${equiposUnicos} equipos</div></div></div>
    <div class="dkpi5">${donutSvgSmall(pct,pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444')}<div><div class="kt">Cumplimiento general</div><div class="kn">${pct}%</div><div class="ks ok">+6% vs. semana anterior</div></div></div>
  </div>`;

  // Contract table rows
  const ctRows=CONTRATOS.slice(0,8).map(ct=>{
    const p=getContrato(ct.id); if(!p)return''; const cs=contratoStats(ct.id);
    const bar=cs.pct>=70?'#10B981':cs.pct>=40?'#F59E0B':'#EF4444';
    const chipC=cs.pct>=70?'activo':cs.pct>=40?'por-vencer':'vencido';
    const chipT=cs.pct>=70?'Activo':cs.pct>=40?'Por vencer':'Vencido';
    const al=subjectStats({docs:rosterContrato(ct.id).flatMap(s=>s.docs)||[]});
    const alN=(al.venc||0)+(al.porvenc||0);
    const perCt=personal.filter(s=>s.contrato===ct.id).length;
    const eqCt=equipos.filter(s=>s.contrato===ct.id).length;
    return `<tr>
      <td><div class="ct-link" onclick="openProj('${ct.id}')">${p.nombre}</div><div class="sub">${p.faenaObj.n}</div></td>
      <td><span class="chip ${chipC}">${chipT}</span></td>
      <td><div style="display:flex;align-items:center;gap:6px"><div class="tbar"><i style="width:${cs.pct}%;background:${bar}"></i></div><span style="font-size:.78rem;font-weight:600;color:${bar}">${cs.pct}%</span></div></td>
      <td style="font-size:.8rem">${perCt} / ${perCt} <div class="sub">${perCt?Math.round(cs.pct)+'%':'-'}</div></td>
      <td style="font-size:.8rem">${eqCt} / ${eqCt} <div class="sub">${eqCt?Math.round(cs.pct)+'%':'-'}</div></td>
      <td>${alN>0?`<span class="chip por-vencer">${alN}</span>`:'<span style="color:#94A3B8">0</span>'}</td>
      <td><span class="act-ico" onclick="openProj('${ct.id}')" title="Ver">👁</span></td>
    </tr>`;
  }).join('');

  // Acciones pendientes (documentos sin cargar) — estilo lista accionable, con botón Solucionar
  const faltantes=[]; allSubjects().forEach(s=>s.docs.forEach(d=>{if(docStatus(d)==='falta')faltantes.push({s,d});}));
  faltantes.sort((a,b)=>(b.d.o?1:0)-(a.d.o?1:0));
  const pendTotal=faltantes.length;
  const pendRows=faltantes.slice(0,5).map(x=>{
    const ct=getContrato(x.s.contrato); if(!ct)return'';
    const sev=x.d.o?['alta','Alta']:['media','Media'];
    return `<div style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid var(--linea)">
      <span class="chip ${sev[0]==='alta'?'vencido':'por-vencer'}" style="font-size:.65rem;flex-shrink:0">${sev[1]}</span>
      <div style="flex:1;min-width:0">
        <div style="font-size:.85rem;font-weight:700;color:var(--txt)">${x.s.nombre}</div>
        <div style="font-size:.76rem;color:var(--gris)">${x.d.t} · sin cargar · <span style="color:var(--azul)">${ct.faenaObj.n}</span></div>
      </div>
      <button class="btn-outline" style="font-size:.74rem;padding:6px 14px;flex-shrink:0" onclick="openSubject('${x.s.contrato}','${x.s.cat||'personal'}','${x.s.id}')">Solucionar</button>
    </div>`;
  }).join('') || `<div style="padding:20px;color:var(--gris);font-size:.85rem;text-align:center">✅ No hay documentos pendientes por cargar</div>`;
  const pendPanel=`<div class="dpanel" style="padding:0;overflow:hidden;margin-bottom:20px">
    <div class="ph" style="padding:16px 20px 14px;border-bottom:1px solid var(--linea);display:flex;align-items:center;justify-content:space-between">
      <div><h3 style="font-size:1rem">Acciones pendientes</h3><p style="font-size:.78rem;color:var(--gris);margin:2px 0 0">Documentos que faltan por cargar — resuélvelos desde aquí.</p></div>
      <span class="chip vencido" style="font-size:.72rem">${pendTotal} pendiente${pendTotal!==1?'s':''}</span>
    </div>
    ${pendRows}
    ${pendTotal>5?`<div style="padding:12px 20px;text-align:center"><span class="linkbtn" style="font-size:.8rem" onclick="navTo('alertas')">Ver los ${pendTotal} pendientes →</span></div>`:''}
  </div>`;

  // Alerts
  const crit=[]; allSubjects().forEach(s=>s.docs.forEach(d=>{const ds=docStatus(d);if(ds==='venc'||ds==='porvenc')crit.push({s,d,ds,dias:d.vence?diasPara(d.vence):0});}));
  crit.sort((a,b)=>a.dias-b.dias);
  const alertRows=crit.slice(0,5).map(x=>{
    const r=x.ds==='venc'; const ct=getContrato(x.s.contrato); if(!ct)return'';
    return `<div class="arow ${r?'r':'y'}" style="cursor:pointer" onclick="navTo('alertas')">
      <div class="ai2">${r?'⚠️':'⏰'}</div>
      <div class="at" style="flex:1;min-width:0"><b>${x.d.t}</b><small>${x.s.nombre} · ${ct.faenaObj.n}</small></div>
      <span class="ago" style="color:${r?'#f87171':'#fbbf24'}">${r?'Vencido':x.dias+'d'}</span>
    </div>`;
  }).join('') || `<div style="padding:16px;color:var(--gris);font-size:.85rem;text-align:center">✅ Sin alertas activas</div>`;

  // Bottom: donut + activity + upcoming
  const gOk=g.okDocs,gPv=g.porvenc,gVc=g.venc,tot2=gOk+gPv+gVc||1;
  const bigDonut=donutSvg(gOk,gPv,gVc,tot2,'Total');

  const recentItems=[
    {ico:'✅',txt:`Personal acreditado en ${CONTRATOS[0]?.faena||'faena'}`,sub:'CT-'+CONTRATOS[0]?.id?.slice(0,6)||'---',time:'Hoy, 10:15'},
    {ico:'⚠️',txt:'Documento por vencer próximamente',sub:'Revisar alertas',time:'Ayer'},
    {ico:'📋',txt:'Nuevo requisito: Inducción de Faena',sub:'Todas las faenas',time:'Ayer'}
  ];
  const recentHtml=recentItems.map(it=>`<div style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--linea)">
    <div style="width:30px;height:30px;border-radius:8px;background:#f1f5f9;display:grid;place-items:center;flex-shrink:0">${it.ico}</div>
    <div style="flex:1;min-width:0"><div style="font-size:.82rem;font-weight:600;color:var(--txt)">${it.txt}</div><div style="font-size:.72rem;color:var(--gris)">${it.sub}</div></div>
    <div style="font-size:.7rem;color:var(--gris);white-space:nowrap">${it.time}</div>
  </div>`).join('');

  const upcoming=crit.slice(0,3).map(x=>{
    const ct=getContrato(x.s.contrato); if(!ct)return'';
    const r=x.ds==='venc'; const d=new Date(); d.setDate(d.getDate()+(x.dias||0));
    const dateStr=d.toLocaleDateString('es-CL',{day:'2-digit',month:'short'}).toUpperCase();
    return `<div style="display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--linea);align-items:center">
      <div style="width:44px;text-align:center;flex-shrink:0"><div style="font-size:1.1rem;font-weight:800;color:var(--azul)">${dateStr.split(' ')[0]}</div><div style="font-size:.62rem;color:var(--gris)">${dateStr.split(' ')[1]||''}</div></div>
      <div style="flex:1;min-width:0"><div style="font-size:.82rem;font-weight:600;color:var(--txt)">${x.d.t}</div><div style="font-size:.72rem;color:var(--gris)">${x.s.nombre}</div></div>
      <span class="chip ${r?'vencido':'por-vencer'}" style="font-size:.65rem">${r?'Vencido':'Vence en '+x.dias+'d'}</span>
    </div>`;
  }).join('') || `<div style="padding:12px;color:var(--gris);font-size:.85rem">Sin vencimientos próximos</div>`;

  return `
  ${kpis}
  <div style="display:flex;align-items:center;gap:10px;background:#F0FDF4;border:1px solid #86efac;border-radius:12px;padding:10px 16px;margin-bottom:20px">
    <span style="font-size:1.1rem">🛡️</span>
    <div style="font-size:.8rem;color:#166534"><b>Vigía IA activo</b> — cada documento que se sube en cualquier contrato se revisa al instante, sin cola de validación manual.</div>
  </div>
  ${pendPanel}
  <div class="dash-2col">
    <!-- Cumplimiento por contrato -->
    <div class="dpanel" style="padding:0;overflow:hidden">
      <div class="ph" style="padding:16px 20px 14px;border-bottom:1px solid var(--linea)">
        <h3 style="font-size:1rem">Cumplimiento por contrato</h3>
        <span class="linkbtn" style="font-size:.8rem" onclick="navTo('contratos')">Ver todos los contratos →</span>
      </div>
      <table class="vtable" style="background:transparent">
        <thead><tr>
          <th>Contrato / Faena</th><th>Estado</th><th>Cumplimiento</th>
          <th>Personal</th><th>Equipos</th><th>Alertas</th><th></th>
        </tr></thead>
        <tbody>${ctRows}</tbody>
      </table>
    </div>
    <!-- Alertas importantes -->
    <div class="acard" style="padding:0;overflow:hidden">
      <div class="ph" style="padding:16px 20px 14px;border-bottom:1px solid var(--linea)">
        <h3 style="font-size:1rem">Alertas importantes</h3>
        <span class="linkbtn" style="font-size:.8rem" onclick="navTo('alertas')">Ver todas (${al}) →</span>
      </div>
      <div style="padding:0 16px">
        ${alertRows}
      </div>
    </div>
  </div>

  <div class="dash-3bot">
    <!-- Acreditaciones por estado -->
    <div class="dpanel" style="padding:18px">
      <h3 style="font-size:.95rem;margin-bottom:14px">Acreditaciones por estado</h3>
      <div style="display:flex;gap:16px;align-items:center">
        ${bigDonut}
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;font-size:.8rem;padding:5px 0"><span style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:#3f8f5b;display:inline-block"></span>Acreditado</span><span style="font-weight:700">${gOk} <span style="color:#94A3B8;font-weight:400">${Math.round(gOk/tot2*100)}%</span></span></div>
          <div style="display:flex;justify-content:space-between;font-size:.8rem;padding:5px 0"><span style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:#d68a2e;display:inline-block"></span>Pendiente</span><span style="font-weight:700">${gPv} <span style="color:#94A3B8;font-weight:400">${Math.round(gPv/tot2*100)}%</span></span></div>
          <div style="display:flex;justify-content:space-between;font-size:.8rem;padding:5px 0"><span style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:#c0392b;display:inline-block"></span>Vencido</span><span style="font-weight:700">${gVc} <span style="color:#94A3B8;font-weight:400">${Math.round(gVc/tot2*100)}%</span></span></div>
        </div>
      </div>
    </div>
    <!-- Actividad reciente -->
    <div class="dpanel" style="padding:18px">
      <div class="ph" style="margin-bottom:2px"><h3 style="font-size:.95rem">Actividad reciente</h3><span class="linkbtn" style="font-size:.78rem" onclick="navTo('alertas')">Ver toda →</span></div>
      ${recentHtml}
    </div>
    <!-- Próximos vencimientos -->
    <div class="dpanel" style="padding:18px">
      <div class="ph" style="margin-bottom:2px"><h3 style="font-size:.95rem">Próximos vencimientos</h3><span class="linkbtn" style="font-size:.78rem" onclick="navTo('calendario')">Ver calendario →</span></div>
      ${upcoming}
    </div>
  </div>`;
}
function spark(color,vals){
  const w=160,h=38,max=Math.max(...vals),min=Math.min(...vals),rng=(max-min)||1;
  const pts=vals.map((v,i)=>`${(i/(vals.length-1))*w},${h-((v-min)/rng)*(h-6)-3}`).join(' ');
  return `<svg class="spark" width="100%" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polyline fill="none" stroke="${color}" stroke-width="2" points="${pts}"/></svg>`;
}

/* =================== PERSONAS (global, agrupadas por RUT) =================== */
function viewPersonas(){
  // agrupar por rut: una persona puede estar en varias faenas
  const byRut={};
  personal.forEach(s=>{(byRut[s.rut]=byRut[s.rut]||[]).push(s);});
  const ruts=Object.keys(byRut);
  let rows=ruts.map(rut=>{
    const recs=byRut[rut]; const s0=recs[0];
    // agregado entre todas las faenas de la persona
    let ok=0,tot=0,venc=0,pv=0,fa=0;
    recs.forEach(r=>{const st=subjectStats(r);ok+=st.ok;tot+=st.total;venc+=st.venc;pv+=st.porvenc;fa+=st.falta;});
    const pct=tot?Math.round(ok/tot*100):0;
    const al= venc>0?['a-venc',`⛔ ${venc} vencido${venc>1?'s':''}`]:pv>0?['a-porvenc',`⏰ ${pv} por vencer`]:fa>0?['a-falta',`📋 ${fa} pendiente${fa>1?'s':''}`]:['a-ok','✓ Al día'];
    const bar= venc>0?'var(--rojo)':pv>0?'var(--naranja)':fa>0?'var(--cyan)':'var(--verde)';
    const ini=s0.nombre.split(' ').slice(0,2).map(w=>w[0]).join('');
    const faenas=recs.map(r=>getContrato(r.contrato).faenaObj.n);
    const multi=recs.length>1?`<span class="multi">📍 ${recs.length} faenas</span>`:'';
    const sub= recs.length>1? faenas.join(' · ') : `${s0.cargo} · ${faenas[0]}`;
    return `<div class="pcard" onclick="openSubject('${s0.contrato}','personal','${s0.id}')">
      <div class="pic" style="background:${s0.color}">${ini}</div>
      <div class="pinfo"><h4>${s0.nombre}${multi}</h4><small>${rut} · ${sub}</small>
        <div class="bar"><i style="width:${pct}%;background:${bar}"></i></div></div>
      <div class="right"><span class="alert ${al[0]}">${al[1]}</span><small style="color:var(--gris)">${ok}/${tot} al día</small></div></div>`;
  }).join('');
  return `<h2 class="pagetitle" style="margin-bottom:4px">Personas acreditándose</h2><p class="pagesub">${ruts.length} personas · ${personal.length} acreditaciones en todos tus proyectos</p><div class="roster">${rows}</div>`;
}


/* =================== EQUIPOS GLOBAL (agrupados por patente) =================== */
const TIPOS_EQUIPO = ['Tracto-Camión','Camión','Camión Pluma','Camión Aljibe','Cama Baja','Semirremolque','Rampla Plana','Camioneta','JEEP','Bus','MINIBUS','Furgón','Automóvil','Grúa','Grúa Horquilla','Retroexcavadora','Motoniveladora','Equipo de levante','Equipo de producción','Otro'];

function viewEquiposGlobal(){
  if(!equipos.length) return `
    <h2 class="pagetitle" style="margin-bottom:4px">Equipos acreditándose</h2>
    <p class="pagesub">Aún no hay equipos registrados. Agrégalos desde un proyecto.</p>
    <div class="empty" style="padding:60px 20px">🚛<br><br>Sin equipos registrados.<br><small>Entra a un proyecto → categoría Equipo → Agregar equipo.</small></div>`;

  // Agrupar por patente (rut) — un equipo puede estar en varias faenas
  const byPat={};
  equipos.forEach(s=>{ const key=s.rut||s.id; (byPat[key]=byPat[key]||[]).push(s); });
  const patentes=Object.keys(byPat);

  // Stats globales
  const totalUnicos = patentes.length;
  const totalAcred  = equipos.length;
  const conVenc     = patentes.filter(p=>byPat[p].some(r=>subjectStats(r).venc>0)).length;
  const alDia       = patentes.filter(p=>byPat[p].every(r=>{ const st=subjectStats(r); return st.venc===0&&st.porvenc===0&&st.falta===0; })).length;

  // Renderizar una tarjeta de equipo
  function equipoCard(pat){
    const recs=byPat[pat]; const s0=recs[0];
    let ok=0,tot=0,venc=0,pv=0,fa=0;
    recs.forEach(r=>{ const st=subjectStats(r); ok+=st.ok; tot+=st.total; venc+=st.venc; pv+=st.porvenc; fa+=st.falta; });
    const pct=tot?Math.round(ok/tot*100):0;
    const al= venc>0?['a-venc',`⛔ ${venc} vencido${venc>1?'s':''}`]:
              pv>0?['a-porvenc',`⏰ ${pv} por vencer`]:
              fa>0?['a-falta',`📋 ${fa} pendiente${fa>1?'s':''}`]:['a-ok','✓ Al día'];
    const bar= venc>0?'var(--rojo)':pv>0?'var(--naranja)':fa>0?'var(--cyan)':'var(--verde)';
    const faenas=recs.map(r=>{ const ct=getContrato(r.contrato); return ct?ct.faenaObj.n:'—'; });
    const multi=recs.length>1?`<span class="multi">📍 ${recs.length} faenas</span>`:'';
    const sub=recs.length>1?faenas.join(' · '):(faenas[0]||'—');
    const marca = s0.marca ? `${s0.marca}${s0.modelo?' '+s0.modelo:''}` : s0.nombre;
    const anio  = s0.anio  ? ` · ${s0.anio}` : '';
    return `<div class="pcard" onclick="openSubject('${s0.contrato}','equipo','${s0.id}')">
      <div class="pic" style="background:${s0.color};font-size:1.3rem">🚛</div>
      <div class="pinfo">
        <h4>${pat}${multi}</h4>
        <small>${marca}${anio}</small>
        <small style="display:block;color:var(--gris);margin-top:2px">${sub}</small>
        <div class="bar" style="margin-top:8px"><i style="width:${pct}%;background:${bar}"></i></div>
      </div>
      <div class="right"><span class="alert ${al[0]}">${al[1]}</span><small style="color:var(--gris)">${ok}/${tot} al día</small></div>
    </div>`;
  }

  // Agrupar patentes por tipo de vehículo
  const byTipo={};
  patentes.forEach(pat=>{
    const s0=byPat[pat][0];
    const tipo = s0.tipo || s0.cargo || 'Otro';
    (byTipo[tipo]=byTipo[tipo]||[]).push(pat);
  });

  // Ordenar tipos según TIPOS_EQUIPO, luego los que no están en la lista
  const tiposOrdenados=[...TIPOS_EQUIPO.filter(t=>byTipo[t]), ...Object.keys(byTipo).filter(t=>!TIPOS_EQUIPO.includes(t))];

  // Renderizar por tipo
  const sections = tiposOrdenados.map(tipo=>{
    const pats = byTipo[tipo];
    const count = pats.length;
    const vencTipo = pats.filter(p=>byPat[p].some(r=>subjectStats(r).venc>0)).length;
    const badge = vencTipo>0 ? `<span class="alert a-venc" style="font-size:.7rem">⛔ ${vencTipo} con vencidos</span>` : '';
    return `
      <div style="margin-bottom:28px">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--linea)">
          <span style="font-size:1.1rem">${tipoIcon(tipo)}</span>
          <h3 style="font-size:1rem;font-weight:700;color:var(--azul)">${tipo}</h3>
          <span style="font-size:.78rem;color:var(--gris);background:var(--bg);padding:2px 10px;border-radius:12px;font-weight:600">${count} equipo${count>1?'s':''}</span>
          ${badge}
        </div>
        <div class="roster">${pats.map(equipoCard).join('')}</div>
      </div>`;
  }).join('');

  return `
  <h2 class="pagetitle" style="margin-bottom:4px">Equipos acreditándose</h2>
  <p class="pagesub">${totalUnicos} equipos únicos · ${totalAcred} acreditaciones · ${alDia} al día · ${conVenc} con vencimientos</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin-bottom:28px">
    <div class="kpi"><b>${totalUnicos}</b><span>Equipos únicos</span></div>
    <div class="kpi"><b>${totalAcred}</b><span>Acreditaciones activas</span></div>
    <div class="kpi ok"><b>${alDia}</b><span>Al día en todo</span></div>
    <div class="kpi bad"><b>${conVenc}</b><span>Con vencimientos</span></div>
  </div>
  ${sections}`;
}

function tipoIcon(tipo){
  const m={'Tracto-Camión':'🚛','Camión':'🚚','Camión Pluma':'🏗️','Camión Aljibe':'🚰','Cama Baja':'🚜','Semirremolque':'🚛','Rampla Plana':'🚛','Camioneta':'🚙','JEEP':'🚙','Bus':'🚌','MINIBUS':'🚐','Furgón':'🚐','Automóvil':'🚗','Grúa':'🏗️','Grúa Horquilla':'🏗️','Retroexcavadora':'🚜','Motoniveladora':'🚜'};
  return m[tipo]||'🔧';
}

/* =================== ALERTAS (global) =================== */
function tipoDoc(d){ const e=d.ej; if(['examen','altura','psico'].includes(e))return['Examen','examen']; if(e==='induccion')return['Inducción','induccion']; if(e==='curso')return['Cursos','cursos']; if(e==='odi'||e==='epp')return['Evaluación','eval']; return['Documento','doc']; }
function buildAlerts(){
  const items=[];
  allSubjects().forEach(s=>s.docs.forEach((d,i)=>{const ds=docStatus(d); if(ds==='venc'||ds==='porvenc'){
    const c=getContrato(s.contrato);
    items.push({id:s.id+'-'+i, s, d, i, ds, c, dias:d.vence?diasPara(d.vence):0, tipo:tipoDoc(d)});
  }}));
  items.sort((a,b)=>a.dias-b.dias);
  return items;
}
let alertSel=null;
function setAlert(id){ alertSel=id; const y=window.scrollY; render(); window.scrollTo(0,y); }

function viewAlertas(){
  const items=buildAlerts();
  const g=globalStats();
  const por7=items.filter(x=>x.ds==='porvenc'&&x.dias<=7).length;
  const venc=items.filter(x=>x.ds==='venc').length;
  const kpis=`<div class="ptkpis" style="grid-template-columns:repeat(4,1fr)">
    <div class="ptk red"><div class="top"><div class="ic" style="background:#fbe0dc">⚠️</div><div class="lbl">Alertas activas</div></div><div class="big">${items.length}</div><div class="sub" style="color:var(--rojo)">Requieren atención</div></div>
    <div class="ptk amber"><div class="top"><div class="ic" style="background:#fbeed2">⏰</div><div class="lbl">Por vencer (próx. 7 días)</div></div><div class="big">${por7}</div><div class="sub" style="color:var(--naranja-d)">Requieren atención</div></div>
    <div class="ptk red"><div class="top"><div class="ic" style="background:#fbeed2">⚠️</div><div class="lbl">Vencidas</div></div><div class="big">${venc}</div><div class="sub" style="color:var(--rojo)">Acción inmediata</div></div>
    <div class="ptk"><div class="top"><div class="ic" style="background:#dcefe2">✓</div><div class="lbl">Resueltas (30 días)</div></div><div class="big" style="color:var(--verde)">24</div><div class="sub">Sin incidencias</div></div>
  </div>`;

  if(!items.length) return `<div class="ppg">${kpis}<div class="wcard" style="text-align:center;padding:50px">✅ No hay alertas activas. Todo al día.</div></div>`;

  const sel = items.find(x=>x.id===alertSel) || items[0];
  const rows=items.map(x=>{ const r=x.ds==='venc'; const active=x.id===sel.id;
    const venceTxt = r?`<b style="color:var(--rojo)">Vencido</b><br><small>Hace ${Math.abs(x.dias)} días</small>`:`<b style="color:var(--naranja-d)">${x.dias} días</b><br><small>${fmt(x.d.vence)}</small>`;
    return `<tr class="${active?'arow-on':''}" onclick="setAlert('${x.id}')" style="cursor:pointer">
      <td><div style="display:flex;gap:11px;align-items:flex-start"><span class="aico ${r?'r':'y'}">${r?'⚠️':'⏰'}</span><div><b>${x.d.t}${r?' vencido':' por vencer'}</b><small style="display:block;color:var(--gris)">${x.s.nombre} · ${x.s.rut||''}</small></div></div></td>
      <td><span class="tbadge ${x.tipo[1]}">${x.tipo[0]}</span></td>
      <td><span style="display:inline-flex;gap:6px;align-items:center"><span class="mini-ic">⛰️</span>${x.c.faenaObj.n}</span></td>
      <td>1 persona</td>
      <td>${venceTxt}</td>
      <td><span class="estado ${r?'vencida':'porvenc'}" style="${r?'':'background:#dcefe2;color:#2f7d4f'}">Activa</span></td>
      <td class="dots">⋮</td></tr>`;
  }).join('');

  return `<div class="ppg">
    ${kpis}
    <div class="pcols" style="grid-template-columns:1fr 340px;margin-top:8px">
      <div class="wcard" style="padding:18px">
        <div class="toolrow"><input class="sinp" placeholder="🔍 Buscar alerta, persona o documento..." oninput="filterAlerts(this.value)"><select class="sel"><option>Estado: Activas</option></select><select class="sel"><option>Proyecto: Todos</option></select><select class="sel"><option>Tipo: Todos</option></select></div>
        <div style="overflow-x:auto;-webkit-overflow-scrolling:touch"><table class="ptable" id="atable"><thead><tr><th>Alerta</th><th>Tipo</th><th>Proyecto</th><th>Afecta a</th><th>Vencimiento</th><th>Estado</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
        <div class="tablefoot" style="text-align:left;color:var(--gris);font-size:.82rem">Mostrando ${items.length} alertas activas</div>
      </div>
      ${alertDetail(sel)}
    </div>
  </div>`;
}
function filterAlerts(q){ q=q.toLowerCase(); const t=document.getElementById('atable'); if(!t)return; t.querySelectorAll('tbody tr').forEach(tr=>tr.style.display=tr.textContent.toLowerCase().includes(q)?'':'none'); }
function alertDetail(x){
  const r=x.ds==='venc';
  const ini=x.s.cat==='personal'? x.s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('') : '🚛';
  const vtxt= r?`<span style="color:var(--rojo)">${fmt(x.d.vence)} (Hace ${Math.abs(x.dias)} días)</span>`:`<span style="color:var(--naranja-d)">${fmt(x.d.vence)} (En ${x.dias} días)</span>`;
  return `<div>
    <div class="wcard adet">
      <div class="adh"><span class="estado ${r?'vencida':'porvenc'}" style="${r?'':'background:#dcefe2;color:#2f7d4f'}">ACTIVA</span><span class="adx" onclick="setAlert('')">✕</span></div>
      <h3 style="margin:10px 0 6px">${x.d.t}${r?' vencido':' por vencer'}</h3>
      <p style="color:var(--gris);font-size:.9rem;margin-bottom:16px">El documento "${x.d.t}" de una o más personas ${r?'ha vencido':'está por vencer'}.</p>
      <div class="adf"><span>🗂️ Proyecto</span><b>${x.c.faenaObj.n}</b></div>
      <div class="adf"><span>🏷️ Tipo de alerta</span><b>${x.tipo[0]}</b></div>
      <div class="adf"><span>📅 Fecha de vencimiento</span><b>${vtxt}</b></div>
      <div class="adf"><span>👤 Afecta a</span><b>1 persona</b></div>
    </div>
    <div class="wcard" style="margin-top:16px">
      <div class="ph"><h3 style="font-size:1.02rem">Personas afectadas (1)</h3></div>
      <div style="display:flex;gap:11px;align-items:flex-start">
        <div class="pic" style="background:${x.s.color};width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-size:.8rem">${ini}</div>
        <div style="flex:1"><b>${x.s.nombre}</b><div style="color:var(--gris);font-size:.8rem">${x.s.rut} · ${x.s.cargo}<br>${empOf(x.s)}</div></div>
        <div style="text-align:right;font-size:.78rem"><b style="color:${r?'var(--rojo)':'var(--naranja-d)'}">${r?'Vencido':x.dias+' días'}</b><br><small style="color:var(--gris)">${fmt(x.d.vence)}</small></div>
      </div>
    </div>
    <div class="wcard" style="margin-top:16px">
      <h3 style="font-size:1.02rem;margin-bottom:10px">Acciones recomendadas</h3>
      <div class="recbox">Renovar ${x.d.t} para continuar cumpliendo con los requisitos del proyecto.</div>
      <button class="btn btn-orange" style="color:#fff;width:100%;padding:12px;margin-top:12px" onclick="openSubject('${x.s.contrato}','${x.s.cat}','${x.s.id}')">⬆ Acreditar documento</button>
      <button class="btn-edit" style="width:100%;margin-top:9px" onclick="toast('Recordatorio enviado ✓')">Enviar recordatorio</button>
    </div>
    <div class="wcard" style="margin-top:16px">
      <h3 style="font-size:1.02rem;margin-bottom:10px">Historial de la alerta</h3>
      <div class="hist"><span class="hd"></span><div><b style="font-weight:600">Alerta generada</b><div style="color:var(--gris);font-size:.8rem">${fmt(addDays(r?x.dias:x.dias-3))} · ACREDITTIA IA</div></div></div>
    </div>
  </div>`;
}

/* =================== FAENAS (panel) =================== */
function faenasConContratos(){ const ids=[...new Set(CONTRATOS.map(c=>c.faena))]; return ids.map(getFaena); }
function faenaStats(fid){
  const cs=CONTRATOS.filter(c=>c.faena===fid);
  let ok=0,pv=0,vc=0,fa=0,personas=0;
  cs.forEach(c=>{ const dc=contratoDocCounts(c.id); ok+=dc.ok;pv+=dc.pv;vc+=dc.vc;fa+=dc.fa; personas+=rosterContrato(c.id).length; });
  const tot=ok+pv+vc; const pct=tot?Math.round(ok/tot*100):0;
  const estado= tot===0?['Inactiva','inact']: pct>=70?['Activa','vigente']:['En evaluación','porvenc'];
  return {cs,ok,pv,vc,fa,tot,pct,personas,estado};
}
function donutSvg(ok,pv,vc,centerTop,centerBot){
  const tot=ok+pv+vc||1; const r=52,C=2*Math.PI*r; let off=0;
  const arcs=[['#3f8f5b',ok],['#d68a2e',pv],['#c0392b',vc]].map(([col,v])=>{const len=v/tot*C;const el=`<circle cx="85" cy="85" r="${r}" fill="none" stroke="${col}" stroke-width="18" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 85 85)"/>`;off+=len;return el;}).join('');
  return `<div class="donut"><svg width="170" height="170" viewBox="0 0 170 170"><circle cx="85" cy="85" r="52" fill="none" stroke="#eee5da" stroke-width="18"/>${arcs}</svg><div class="ctr"><div><b>${centerTop}</b><small>${centerBot}</small></div></div></div>`;
}
function viewFaenasPanel(){
  const fls=faenasConContratos();
  let gOk=0,gPv=0,gVc=0,gPers=0;
  const rows=fls.map(f=>{ const st=faenaStats(f.id);
    gOk+=st.ok;gPv+=st.pv;gVc+=st.vc;gPers+=st.personas;
    const cs=st.cs; const proy= cs.length>1?`${cs.length} contratos`:cs[0].nombre;
    const firstC=cs[0].id;
    return `<tr style="cursor:pointer" onclick="openProj('${firstC}')">
      <td><div class="pj"><div class="pic" style="background:linear-gradient(135deg,${f.ph},#0F172A);width:38px;height:38px;border-radius:10px"><svg width="20" height="18" viewBox="0 0 100 92"><path d="M50 6 L92 80 L66 80 L50 42 L34 80 L8 80 Z" fill="#f2cda0"/></svg></div><div><b>${f.n}</b><small>${f.reg.replace('Región de ','')}</small></div></div></td>
      <td>${proy}</td><td>${f.reg.replace('Región de ','')}</td><td>${st.personas}</td>
      <td><b>${st.ok}</b> / ${st.tot} <span class="pbar"><i style="width:${st.pct}%"></i></span> <small style="color:var(--gris)">${st.pct}%</small></td>
      <td><span class="estado ${st.estado[1]==='inact'?'':st.estado[1]}" style="${st.estado[1]==='inact'?'background:#ece4d9;color:#8a7d6d':''}">${st.estado[0]}</span></td>
      <td><b style="color:${st.pv>0?'var(--naranja-d)':'var(--gris)'}">${st.pv}</b></td>
      <td class="dots">⋯</td></tr>`;
  }).join('');

  // vencimientos próximos
  const venc=[]; allSubjects().forEach(s=>s.docs.forEach(d=>{if(docStatus(d)==='porvenc')venc.push({s,d,dias:diasPara(d.vence)});}));
  venc.sort((a,b)=>a.dias-b.dias);
  const vlist=venc.slice(0,4).map(v=>{const c=getContrato(v.s.contrato);const dd=parseD(v.d.vence);const day=dd.getDate();const mon=dd.toLocaleDateString('es-CL',{month:'short'}).toUpperCase().replace('.','');
    return `<div class="venc-it" onclick="openSubject('${v.s.contrato}','${v.s.cat}','${v.s.id}')"><div class="vdate"><b>${day}</b><small>${mon}</small></div><div class="vinfo"><b>${c.faenaObj.n}</b><small>${v.d.t} · ${v.s.nombre}</small></div><span class="vchev">›</span></div>`;
  }).join('') || `<p style="color:var(--gris);font-size:.88rem">Sin vencimientos próximos.</p>`;

  // faenas por ubicación
  const byReg={}; fls.forEach(f=>{const rk=f.reg.replace('Región de ','');byReg[rk]=(byReg[rk]||0)+1;});
  const reglist=Object.entries(byReg).sort((a,b)=>b[1]-a[1]).map(([r,n])=>`<div class="ubi-it"><span class="ubi-d"></span><span style="flex:1">${r}</span><span class="ubi-n">${n}</span></div>`).join('');

  const por7=venc.filter(v=>v.dias<=7).length;
  const kpis=`<div class="ptkpis" style="grid-template-columns:repeat(4,1fr)">
    <div class="ptk"><div class="top"><div class="ic">🏔️</div><div class="lbl">Faenas activas</div></div><div class="big">${fls.length}</div><div class="sub link" onclick="navTo('proyectos')">Ver todas →</div></div>
    <div class="ptk"><div class="top"><div class="ic">👥</div><div class="lbl">Personas + equipos</div></div><div class="big">${personal.length+equipos.length}</div><div class="sub up" style="color:var(--verde)">en acreditación</div></div>
    <div class="ptk"><div class="top"><div class="ic">🛡️</div><div class="lbl">Documentos vigentes</div></div><div class="big">${gOk}</div><div class="sub">${Math.round(gOk/(gOk+gPv+gVc)*100)}% del total</div></div>
    <div class="ptk amber"><div class="top"><div class="ic">📅</div><div class="lbl">Próximos por vencer (7 días)</div></div><div class="big">${por7}</div><div class="sub link" onclick="navTo('alertas')">Ver vencimientos →</div></div>
  </div>`;

  return `<div class="ppg">
    <div style="display:flex;justify-content:flex-end;gap:10px;margin-bottom:14px">
      <button class="btn-edit" onclick="toast('Exportar — demo')">⤓ Exportar</button>
      <button class="btn btn-orange" style="color:#fff;padding:11px 18px" onclick="goFaenas()">+ Nueva faena</button>
    </div>
    ${kpis}
    <div class="wcard" style="margin-top:8px">
      <div class="toolrow"><input class="sinp" placeholder="🔍 Buscar faena..." oninput="filterFaenaTable(this.value)"><select class="sel"><option>Estado: Todos</option></select><select class="sel"><option>Proyecto: Todos</option></select><select class="sel"><option>Ubicación: Todas</option></select></div>
      <table class="ptable" id="ftable"><thead><tr><th>Faena</th><th>Proyecto</th><th>Ubicación</th><th>Personas</th><th>Acreditaciones</th><th>Estado</th><th>Próx. por vencer</th><th></th></tr></thead><tbody>${rows}</tbody></table>
    </div>
    <div class="fbottom">
      <div class="wcard"><div class="ph"><h3>Acreditaciones por estado</h3></div>
        <div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap">${donutSvg(gOk,gPv,gVc,gOk+gPv+gVc,'Total')}
          <div class="leg" style="flex:1;min-width:160px">
            <div class="lr"><span class="d" style="background:#3f8f5b"></span>Vigentes <span class="v">${gOk} (${Math.round(gOk/(gOk+gPv+gVc)*100)}%)</span></div>
            <div class="lr"><span class="d" style="background:#d68a2e"></span>Por vencer <span class="v">${gPv} (${Math.round(gPv/(gOk+gPv+gVc)*100)}%)</span></div>
            <div class="lr"><span class="d" style="background:#c0392b"></span>Vencidas <span class="v">${gVc} (${Math.round(gVc/(gOk+gPv+gVc)*100)}%)</span></div>
          </div></div></div>
      <div class="wcard"><div class="ph"><h3>Vencimientos próximos (7 días)</h3><span class="linkbtn" onclick="navTo('alertas')">Ver calendario →</span></div>${vlist}</div>
      <div class="wcard"><div class="ph"><h3>Faenas por ubicación</h3></div><div class="ubilist">${reglist}</div></div>
    </div>
  </div>`;
}
function filterFaenaTable(q){ q=q.toLowerCase(); const t=document.getElementById('ftable'); if(!t)return; t.querySelectorAll('tbody tr').forEach(tr=>tr.style.display=tr.textContent.toLowerCase().includes(q)?'':'none'); }

/* =================== CONTRATOS TABLE =================== */
function viewContratosTable(){
  const g=globalStats();
  const tot=CONTRATOS.length;
  const activos=CONTRATOS.filter(c=>contratoStats(c.id).pct>=70).length;
  const porVencer=CONTRATOS.filter(c=>{const p=contratoStats(c.id).pct;return p>=40&&p<70;}).length;
  const vencidos=CONTRATOS.filter(c=>contratoStats(c.id).pct<40).length;
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">📋</div><div><div class="kt">Total contratos</div><div class="kn">${tot}</div><div class="ks">de todos los contratos</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Contratos activos</div><div class="kn">${activos}</div><div class="ks ok">${Math.round(activos/tot*100)}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⏳</div><div><div class="kt">Por vencer (próx. 90 días)</div><div class="kn">${porVencer}</div><div class="ks warn">${Math.round(porVencer/tot*100)}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">❌</div><div><div class="kt">Vencidos</div><div class="kn">${vencidos}</div><div class="ks bad">${Math.round(vencidos/tot*100)}% del total</div></div></div>
  </div>`;
  const rows=CONTRATOS.map(ct=>{
    const p=getContrato(ct.id); if(!p)return''; const cs=contratoStats(ct.id);
    const bar=cs.pct>=70?'#10B981':cs.pct>=40?'#F59E0B':'#EF4444';
    const chipC=cs.pct>=70?'activo':cs.pct>=40?'por-vencer':'vencido';
    const chipT=cs.pct>=70?'Activo':cs.pct>=40?'Por vencer':'Vencido';
    const perCt=personal.filter(s=>s.contrato===ct.id).length;
    const eqCt=equipos.filter(s=>s.contrato===ct.id).length;
    const alCt=personal.filter(s=>s.contrato===ct.id).reduce((a,s)=>{const st=subjectStats(s);return a+st.venc+st.porvenc;},0);
    const f=p.faenaObj;
    return `<tr>
      <td><div class="ct-link" onclick="openProj('${ct.id}')" style="font-size:.88rem">• ${p.nombre}</div><div class="sub">${f.n}</div></td>
      <td style="color:var(--gris);font-size:.8rem">${f.n}</td>
      <td style="font-size:.8rem;color:var(--gris)">01-01-2024</td>
      <td style="font-size:.8rem;color:var(--gris)">31-12-2025</td>
      <td><span class="chip ${chipC}">${chipT}</span></td>
      <td><div style="display:flex;align-items:center;gap:6px"><div class="tbar"><i style="width:${cs.pct}%;background:${bar}"></i></div><span style="font-size:.78rem;font-weight:600;color:${bar}">${cs.pct}%</span></div></td>
      <td style="font-size:.8rem">${perCt} / ${perCt}<div class="sub">${cs.pct}%</div></td>
      <td style="font-size:.8rem">${eqCt} / ${eqCt}<div class="sub">${cs.pct}%</div></td>
      <td>${alCt>0?`<span class="chip por-vencer">${alCt}</span>`:`<span style="color:#94A3B8;font-size:.8rem">0</span>`}</td>
      <td><span class="act-ico" onclick="openProj('${ct.id}')" title="Ver">👁</span>&nbsp;<span class="act-ico" onclick="deleteContrato('${ct.id}')" title="Eliminar contrato" style="color:#ef4444">🗑</span></td>
    </tr>`;
  }).join('');
  return `
  <div class="view-head">
    <div><h2>Contratos</h2><p>Administra todos los contratos de tu empresa en sus diferentes faenas.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="openNewContratoModal()">+ Nuevo contrato</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar contrato, faena o estado..." oninput="filterTable(this.value,'ct-tbl')">
    <select class="view-select"><option>Estado: Todos</option><option>Activo</option><option>Por vencer</option><option>Vencido</option></select>
    <select class="view-select"><option>Faena: Todas</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="ct-tbl">
      <thead><tr><th>Contrato</th><th>Faena</th><th>Inicio</th><th>Término</th><th>Estado</th><th>Cumplimiento</th><th>Personal acreditado</th><th>Equipos acreditados</th><th>Alertas</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${CONTRATOS.length} de ${CONTRATOS.length} contratos</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}

/* =================== PERSONAL TABLE =================== */
function viewPersonalTable(){
  const byRut={};
  personal.forEach(s=>{(byRut[s.rut]=byRut[s.rut]||[]).push(s);});
  const ruts=Object.keys(byRut);
  const acred=ruts.filter(r=>byRut[r].every(s=>subjectStats(s).pct>=70)).length;
  const porVencer=ruts.filter(r=>byRut[r].some(s=>{const st=subjectStats(s);return st.porvenc>0&&st.venc===0;})).length;
  const venc=ruts.filter(r=>byRut[r].some(s=>subjectStats(s).venc>0)).length;
  const sinFaena=Math.max(0,ruts.length-acred-porVencer-venc);
  const kpis=`<div class="dkpis5">
    <div class="dkpi5"><div class="ic5">👥</div><div><div class="kt">Total personal</div><div class="kn">${ruts.length}</div><div class="ks">en tu empresa</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Acreditados</div><div class="kn">${acred}</div><div class="ks ok">${Math.round(acred/ruts.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⏳</div><div><div class="kt">Por vencer (próx. 30 días)</div><div class="kn">${porVencer}</div><div class="ks warn">${Math.round(porVencer/ruts.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">❌</div><div><div class="kt">Vencidos</div><div class="kn">${venc}</div><div class="ks bad">${Math.round(venc/ruts.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(148,163,184,.15)">📋</div><div><div class="kt">Sin asignación a faena</div><div class="kn">${sinFaena}</div><div class="ks">${Math.round(sinFaena/ruts.length*100)||0}% del total</div></div></div>
  </div>`;
  const rows=ruts.map(rut=>{
    const recs=byRut[rut]; const s0=recs[0];
    let ok=0,tot=0,venc=0,pv=0;
    recs.forEach(r=>{const st=subjectStats(r);ok+=st.ok;tot+=st.total;venc+=st.venc;pv+=st.porvenc;});
    const chip=venc>0?['vencido','Vencido']:pv>0?['por-vencer','Por vencer']:['activo','Acreditado'];
    const ini=s0.nombre.split(' ').slice(0,2).map(w=>w[0]).join('');
    const faenas=recs.map(r=>{const c=getContrato(r.contrato);return c?c.faenaObj.n:'';}).filter(Boolean);
    const docVenc=recs.flatMap(r=>r.docs).filter(d=>d.vence).sort((a,b)=>diasPara(a.vence)-diasPara(b.vence));
    const nextVenc=docVenc.length?`<div style="font-size:.75rem;font-weight:600;color:${venc>0?'#f87171':pv>0?'#fbbf24':'var(--txt)'}">${fmt(docVenc[0].vence)}</div><div class="sub">${venc>0?'hace '+Math.abs(diasPara(docVenc[0].vence))+' días':diasPara(docVenc[0].vence)+' días'}</div>`:'<span style="color:#94A3B8">—</span>';
    const certs=recs.flatMap(r=>r.docs).filter(d=>docStatus(d)==='ok').slice(0,2).map(d=>`<span class="cert-tag">${d.t.slice(0,14)}</span>`).join('');
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:10px">
        <div class="p-row-av" style="background:${s0.color}">${ini}</div>
        <div><div class="ct-link" onclick="openSubject('${s0.contrato}','personal','${s0.id}')">${s0.nombre}</div><div class="sub">${rut}</div></div>
      </div></td>
      <td style="font-size:.8rem;color:var(--gris)">${rut}</td>
      <td style="font-size:.8rem">${s0.cargo}</td>
      <td style="font-size:.8rem">${faenas.length} faena${faenas.length>1?'s':''}<div class="sub" style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${faenas.join(', ')}</div></td>
      <td><span class="chip ${chip[0]}">${chip[1]}</span></td>
      <td>${nextVenc}</td>
      <td>${certs||'<span style="color:#94A3B8;font-size:.78rem">—</span>'}</td>
      <td><span class="act-ico" onclick="openSubject('${s0.contrato}','personal','${s0.id}')" title="Ver">👁</span>&nbsp;<span class="act-ico" title="Opciones">⋮</span></td>
    </tr>`;
  }).join('');
  return `
  <div class="view-head">
    <div><h2>Personal</h2><p>Gestiona y supervisa a todo el personal acreditado de tu empresa en sus diferentes faenas.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="goFaenas()">+ Agregar personal</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar por nombre, RUT o cargo..." oninput="filterTable(this.value,'pers-tbl')">
    <select class="view-select"><option>Estado: Todos</option><option>Acreditado</option><option>Por vencer</option><option>Vencido</option></select>
    <select class="view-select"><option>Faena: Todas</option></select>
    <select class="view-select"><option>Cargo: Todos</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="pers-tbl">
      <thead><tr><th>Trabajador</th><th>RUT</th><th>Cargo</th><th>Faenas asignadas</th><th>Estado</th><th>Vencimiento próximo</th><th>Certificaciones principales</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${ruts.length} de ${ruts.length} trabajadores</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}

/* =================== EQUIPOS TABLE =================== */
function viewEquiposTable(){
  const byPat={};
  equipos.forEach(e=>{(byPat[e.rut]=byPat[e.rut]||[]).push(e);});
  const pats=Object.keys(byPat);
  const acred=pats.filter(p=>byPat[p].every(e=>subjectStats(e).pct>=70)).length;
  const porVencer=pats.filter(p=>byPat[p].some(e=>{const st=subjectStats(e);return st.porvenc>0&&st.venc===0;})).length;
  const venc=pats.filter(p=>byPat[p].some(e=>subjectStats(e).venc>0)).length;
  const sinFaena=Math.max(0,pats.length-acred-porVencer-venc);
  const kpis=`<div class="dkpis5">
    <div class="dkpi5"><div class="ic5">🚛</div><div><div class="kt">Total equipos / vehículos</div><div class="kn">${pats.length}</div><div class="ks">en tu empresa</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Acreditados</div><div class="kn">${acred}</div><div class="ks ok">${Math.round(acred/pats.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⏳</div><div><div class="kt">Por vencer (próx. 30 días)</div><div class="kn">${porVencer}</div><div class="ks warn">${Math.round(porVencer/pats.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">❌</div><div><div class="kt">Vencidos</div><div class="kn">${venc}</div><div class="ks bad">${Math.round(venc/pats.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(148,163,184,.15)">📋</div><div><div class="kt">Sin asignación a faena</div><div class="kn">${sinFaena}</div><div class="ks">${Math.round(sinFaena/pats.length*100)||0}% del total</div></div></div>
  </div>`;
  const TIPO_ICO={'Tracto-Camión':'🚛','Camión':'🚚','Camioneta':'🚙','Grúa':'🏗️','Retroexcavadora':'🚜','Bus':'🚌','Furgón':'🚐','Generador':'⚡','Remolque':'🚛','Otro':'🔧'};
  const rows=pats.map(pat=>{
    const recs=byPat[pat]; const e0=recs[0];
    let ok=0,tot=0,venc=0,pv=0;
    recs.forEach(r=>{const st=subjectStats(r);ok+=st.ok;tot+=st.total;venc+=st.venc;pv+=st.porvenc;});
    const chip=venc>0?['vencido','Vencido']:pv>0?['por-vencer','Por vencer']:['activo','Acreditado'];
    const faenas=recs.map(r=>{const c=getContrato(r.contrato);return c?c.faenaObj.n:'';}).filter(Boolean);
    const docVenc=recs.flatMap(r=>r.docs).filter(d=>d.vence).sort((a,b)=>diasPara(a.vence)-diasPara(b.vence));
    const nextVenc=docVenc.length?`<div style="font-size:.75rem;font-weight:600;color:${venc>0?'#f87171':pv>0?'#fbbf24':'var(--txt)'}">${fmt(docVenc[0].vence)}</div><div class="sub">${venc>0?'hace '+Math.abs(diasPara(docVenc[0].vence))+' días':'en '+diasPara(docVenc[0].vence)+' días'}</div>`:'<span style="color:#94A3B8">—</span>';
    const certs=recs.flatMap(r=>r.docs).filter(d=>docStatus(d)==='ok').slice(0,2).map(d=>`<span class="cert-tag">${d.t.slice(0,12)}</span>`).join('');
    const ico=TIPO_ICO[e0.tipo]||'🔧';
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:10px">
        <div style="width:36px;height:36px;border-radius:10px;background:#EEF2FF;display:grid;place-items:center;font-size:1.1rem;flex-shrink:0">${ico}</div>
        <div><div class="ct-link" onclick="openSubject('${e0.contrato}','equipo','${e0.id}')">${e0.nombre}</div><div class="sub">Código: ${e0.id.slice(0,6).toUpperCase()}</div></div>
      </div></td>
      <td style="font-size:.82rem;font-weight:600;color:var(--cyan-d)">${pat}</td>
      <td style="font-size:.8rem;color:var(--gris)">${e0.tipo||'—'}</td>
      <td style="font-size:.8rem">${e0.cargo||'—'}</td>
      <td style="font-size:.8rem">${faenas.length} faena${faenas.length>1?'s':''}<div class="sub" style="max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${faenas.join(', ')}</div></td>
      <td><span class="chip ${chip[0]}">${chip[1]}</span></td>
      <td>${nextVenc}</td>
      <td>${certs||'<span style="color:#94A3B8;font-size:.78rem">—</span>'}</td>
      <td><span class="act-ico" onclick="openSubject('${e0.contrato}','equipo','${e0.id}')" title="Ver">👁</span>&nbsp;<span class="act-ico" title="Opciones">⋮</span></td>
    </tr>`;
  }).join('');
  return `
  <div class="view-head">
    <div><h2>Equipos / Vehículos</h2><p>Administra todos los equipos y vehículos acreditados de tu empresa.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="goFaenas()">+ Agregar equipo / vehículo</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar por patente, código interno o tipo..." oninput="filterTable(this.value,'eq-tbl')">
    <select class="view-select"><option>Estado: Todos</option><option>Acreditado</option><option>Por vencer</option><option>Vencido</option></select>
    <select class="view-select"><option>Faena: Todas</option></select>
    <select class="view-select"><option>Tipo: Todos</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="eq-tbl">
      <thead><tr><th>Equipo / Vehículo</th><th>Patente / ID</th><th>Tipo</th><th>Modelo / Marca</th><th>Faenas asignadas</th><th>Estado</th><th>Vencimiento próximo</th><th>Certificaciones principales</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${pats.length} de ${pats.length} equipos</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}

/* =================== REQUISITOS TABLE =================== */
function viewRequisitosTable(){
  const allDocs=allSubjects().flatMap(s=>s.docs);
  const activos=allDocs.filter(d=>docStatus(d)==='ok').length;
  const porVencer=allDocs.filter(d=>docStatus(d)==='porvenc').length;
  const vencidos=allDocs.filter(d=>docStatus(d)==='venc').length;
  const inactivos=allDocs.filter(d=>docStatus(d)==='falta').length;
  const total=allDocs.length;
  const kpis=`<div class="dkpis5">
    <div class="dkpi5"><div class="ic5">📑</div><div><div class="kt">Total requisitos</div><div class="kn">${total}</div><div class="ks">en tu empresa</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Activos</div><div class="kn">${activos}</div><div class="ks ok">${Math.round(activos/total*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⏳</div><div><div class="kt">Por vencer (próx. 30 días)</div><div class="kn">${porVencer}</div><div class="ks warn">${Math.round(porVencer/total*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">❌</div><div><div class="kt">Vencidos</div><div class="kn">${vencidos}</div><div class="ks bad">${Math.round(vencidos/total*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(148,163,184,.15)">⏸️</div><div><div class="kt">Inactivos / Pendientes</div><div class="kn">${inactivos}</div><div class="ks">${Math.round(inactivos/total*100)||0}% del total</div></div></div>
  </div>`;
  const TIPO_COLOR={'legal':'#dbeafe','medico':'#dcfce7','cap':'#fef3c7','adm':'#f3e8ff','tecnico':'#ffedd5'};
  const TIPO_LABEL={'o':'Obligatorio','n':'Opcional'};
  const REQ_TYPES=[
    {t:'Licencia de Conducir Clase A4',cod:'REQ-001',tipo:'Legal',ambito:'Personal',obl:'Sí',aplica:'Conductores',est:'ok',venc:activos>0?'2025-06-20':'—',docs:128},
    {t:'Examen Psicológico',cod:'REQ-002',tipo:'Médico',ambito:'Personal',obl:'Sí',aplica:'Todos los cargos',est:'ok',venc:'2025-07-15',docs:total},
    {t:'Inducción de Faena',cod:'REQ-003',tipo:'Capacitación',ambito:'Personal',obl:'Sí',aplica:'Todos los cargos',est:'ok',venc:'—',docs:Math.floor(total*0.8)},
    {t:'Seguro Complementario',cod:'REQ-004',tipo:'Legal',ambito:'Personal',obl:'No',aplica:'Todos los cargos',est:'ok',venc:'2025-08-30',docs:Math.floor(activos*0.7)},
    {t:'Certificado de Competencia Laboral SENCE',cod:'REQ-005',tipo:'Certificación',ambito:'Personal',obl:'No',aplica:'Operadores',est:'ok',venc:'2025-10-09',docs:64},
    {t:'Permiso de Circulación',cod:'REQ-006',tipo:'Legal',ambito:'Equipos / Vehículos',obl:'Sí',aplica:'Vehículos',est:'porvenc',venc:'2025-06-05',docs:24},
    {t:'Mantención Preventiva',cod:'REQ-007',tipo:'Técnico',ambito:'Equipos / Vehículos',obl:'Sí',aplica:'Equipos',est:'venc',venc:'2025-05-12',docs:17},
    {t:'DS 148 - Plan de Gestión de Residuos',cod:'REQ-008',tipo:'Medioambiental',ambito:'Empresa',obl:'No',aplica:'Todos',est:'ok',venc:'2025-10-01',docs:8},
  ];
  const chipColor={'ok':'activo','porvenc':'por-vencer','venc':'vencido','falta':'inactivo'};
  const chipLabel={'ok':'Activo','porvenc':'Por vencer','venc':'Vencido','falta':'Inactivo'};
  const rows=REQ_TYPES.map((r,i)=>`<tr>
    <td>
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:32px;height:32px;border-radius:8px;background:#EEF2FF;display:grid;place-items:center;font-size:.9rem;flex-shrink:0">📋</div>
        <div><div style="font-size:.85rem;font-weight:600;color:var(--txt)">${r.t}</div><div class="sub">${r.t.slice(0,30)+'...'}</div></div>
      </div>
    </td>
    <td style="font-size:.8rem;font-weight:600;color:var(--gris)">${r.cod}</td>
    <td><span class="chip activo" style="font-size:.65rem">${r.tipo}</span></td>
    <td style="font-size:.8rem;color:var(--gris)">${r.ambito}</td>
    <td style="font-size:.8rem;text-align:center">${r.obl}</td>
    <td style="font-size:.8rem;color:var(--gris)">${r.aplica}</td>
    <td><span class="chip ${chipColor[r.est]}">${chipLabel[r.est]}</span></td>
    <td style="font-size:.78rem;color:${r.est==='venc'?'#f87171':r.est==='porvenc'?'#fbbf24':'var(--gris)'}">${r.venc!=='—'?'<div>'+r.venc+'</div>':r.venc}</td>
    <td style="font-size:.82rem;font-weight:600;color:var(--azul)">${r.docs}</td>
    <td><span class="act-ico" title="Ver" onclick="toast('Ver requisito ${r.cod}')">👁</span>&nbsp;<span class="act-ico" title="Opciones">⋮</span></td>
  </tr>`).join('');
  return `
  <div class="view-head">
    <div><h2>Requisitos</h2><p>Administra y controla los requisitos exigidos en contratos y faenas.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="toast('Nuevo requisito — próximamente')">+ Nuevo requisito</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar requisito por nombre, código o tipo..." oninput="filterTable(this.value,'req-tbl')">
    <select class="view-select"><option>Tipo: Todos</option><option>Legal</option><option>Médico</option><option>Técnico</option><option>Capacitación</option></select>
    <select class="view-select"><option>Ámbito: Todos</option><option>Personal</option><option>Equipos / Vehículos</option><option>Empresa</option></select>
    <select class="view-select"><option>Estado: Todos</option><option>Activo</option><option>Por vencer</option><option>Vencido</option><option>Inactivo</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="req-tbl">
      <thead><tr><th>Requisito</th><th>Código</th><th>Tipo</th><th>Ámbito</th><th>Obligatorio</th><th>Aplicable a</th><th>Estado</th><th>Vencimiento</th><th>Documentos asociados</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${REQ_TYPES.length} de ${REQ_TYPES.length} requisitos</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}

/* =================== MANDANTES =================== */
function mandanteGroups(){
  const map={};
  FAENAS.forEach(f=>{ (map[f.grp]=map[f.grp]||{grp:f.grp,emp:f.emp,ph:f.ph,faenas:[]}).faenas.push(f); });
  return Object.values(map);
}
function viewMandantes(){
  const groups=mandanteGroups();
  let totFaenas=0, totContratos=0, gOk=0, gTot=0, gPers=0;
  const rows=groups.map(g=>{
    let ok=0,pv=0,vc=0,personas=0,contratos=0,faenasConCont=0;
    g.faenas.forEach(f=>{ const st=faenaStats(f.id); ok+=st.ok;pv+=st.pv;vc+=st.vc;personas+=st.personas;contratos+=st.cs.length; if(st.cs.length)faenasConCont++; });
    const tot=ok+pv+vc; const pct=tot?Math.round(ok/tot*100):0;
    totFaenas+=g.faenas.length; totContratos+=contratos; gOk+=ok; gTot+=tot; gPers+=personas;
    const estC=contratos===0?'inactivo':pct>=70?'activo':pct>=40?'por-vencer':'vencido';
    const estT=contratos===0?'Sin contratos':pct>=70?'Al día':pct>=40?'Atención':'Crítico';
    const firstFid=g.faenas[0].id;
    const faenaChips=g.faenas.map(f=>`<span class="act-ico" style="width:auto;padding:0 8px;border-radius:20px;font-size:.72rem;font-weight:600" title="${f.n}" onclick="openFaena('${f.id}')">${f.n}</span>`).join(' ');
    return `<tr>
      <td onclick="openFaena('${firstFid}')" style="cursor:pointer"><div style="display:flex;align-items:center;gap:12px"><div style="background:linear-gradient(135deg,${g.ph},#0F172A);width:38px;height:38px;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:700;font-size:1rem;flex-shrink:0">${(g.emp[0]||'?').toUpperCase()}</div><div><div style="font-size:.85rem;font-weight:600;color:var(--txt)">${g.emp}</div><div class="sub">${g.grp}</div></div></div></td>
      <td style="display:flex;flex-wrap:wrap;gap:6px;max-width:320px">${faenaChips}</td>
      <td style="font-size:.85rem;font-weight:600;color:var(--azul)">${contratos}</td>
      <td style="font-size:.8rem">${personas}</td>
      <td style="font-size:.8rem"><b>${ok}</b> / ${tot} <span class="tbar"><i style="width:${pct}%;background:${pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444'}"></i></span> <span style="font-size:.78rem;font-weight:600;color:var(--gris)">${pct}%</span></td>
      <td><span class="chip ${estC}">${estT}</span></td>
      <td><span class="act-ico" title="Ver faenas" onclick="openFaena('${firstFid}')">👁</span>&nbsp;<span class="act-ico" title="Opciones" onclick="toast('Opciones de mandante — próximamente')">⋮</span></td>
    </tr>`;
  }).join('');
  const pctG=gTot?Math.round(gOk/gTot*100):0;
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">🏢</div><div><div class="kt">Mandantes</div><div class="kn">${groups.length}</div><div class="ks">empresas mandantes</div></div></div>
    <div class="dkpi5"><div class="ic5">🏔️</div><div><div class="kt">Faenas asociadas</div><div class="kn">${totFaenas}</div><div class="ks">en todos los mandantes</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(61,98,245,.15)">📋</div><div><div class="kt">Contratos vigentes</div><div class="kn">${totContratos}</div><div class="ks">activos hoy</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Cumplimiento promedio</div><div class="kn">${pctG}%</div><div class="ks ok">${gPers} personas/equipos</div></div></div>
  </div>`;
  return `
  <div class="view-head">
    <div><h2>Mandantes</h2><p>Empresas mandantes y grupos mineros que administran las faenas donde operas.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="goFaenas()">+ Nueva faena</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar mandante o grupo..." oninput="filterTable(this.value,'mand-tbl')">
    <select class="view-select"><option>Estado: Todos</option><option>Al día</option><option>Atención</option><option>Crítico</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="mand-tbl">
      <thead><tr><th>Mandante</th><th>Faenas</th><th>Contratos</th><th>Personal + equipos</th><th>Cumplimiento</th><th>Estado</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${groups.length} de ${groups.length} mandantes</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}

/* =================== CARGOS =================== */
function cargoGroups(){
  const map={};
  personal.forEach(p=>{ (map[p.cargo]=map[p.cargo]||[]).push(p); });
  return Object.entries(map).map(([nombre,arr])=>{
    const isConductor=/conductor/i.test(nombre);
    const isSupervisor=/supervisor|prevencionista/i.test(nombre);
    const categoria= isConductor?'Conducción':isSupervisor?'Supervisión / Prevención':'Operación';
    const reqCount=REQ_PERSONAL.length+(isConductor?REQ_EMSIPOR.length:0);
    let ok=0,tot=0;
    arr.forEach(s=>{ const st=subjectStats(s); ok+=st.ok; tot+=st.total; });
    const pct=tot?Math.round(ok/tot*100):0;
    return {nombre,categoria,n:arr.length,reqCount,pct,isConductor};
  }).sort((a,b)=>b.n-a.n);
}
function viewCargos(){
  const cargos=cargoGroups();
  const totPer=cargos.reduce((a,c)=>a+c.n,0);
  const conductorCargos=cargos.filter(c=>c.isConductor).length;
  const avgPct=cargos.length?Math.round(cargos.reduce((a,c)=>a+c.pct,0)/cargos.length):0;
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">🪪</div><div><div class="kt">Cargos catalogados</div><div class="kn">${cargos.length}</div><div class="ks">en tu dotación</div></div></div>
    <div class="dkpi5"><div class="ic5">👥</div><div><div class="kt">Trabajadores asignados</div><div class="kn">${totPer}</div><div class="ks">en todos los cargos</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(91,33,182,.15)">🚗</div><div><div class="kt">Cargos con EMSIPOR</div><div class="kn">${conductorCargos}</div><div class="ks">requieren licencia interna de mina</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Cumplimiento promedio</div><div class="kn">${avgPct}%</div><div class="ks ok">por cargo</div></div></div>
  </div>`;
  const CAT_COLOR={'Conducción':'#ede9fe','Supervisión / Prevención':'#dbeafe','Operación':'#dcfce7'};
  const CAT_TXT={'Conducción':'#5b21b6','Supervisión / Prevención':'#1e40af','Operación':'#166534'};
  const rows=cargos.map(c=>{
    const bar=c.pct>=70?'#10B981':c.pct>=40?'#F59E0B':'#EF4444';
    const chipC=c.pct>=70?'activo':c.pct>=40?'por-vencer':'vencido';
    const chipT=c.pct>=70?'Al día':c.pct>=40?'Atención':'Crítico';
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:10px"><div style="width:32px;height:32px;border-radius:8px;background:${CAT_COLOR[c.categoria]};display:grid;place-items:center;font-size:.9rem;flex-shrink:0">🪪</div><div><div style="font-size:.85rem;font-weight:600;color:var(--txt)">${c.nombre}</div></div></div></td>
      <td><span class="chip" style="background:${CAT_COLOR[c.categoria]};color:${CAT_TXT[c.categoria]};font-size:.68rem">${c.categoria}</span></td>
      <td style="font-size:.85rem;font-weight:600">${c.n}</td>
      <td style="font-size:.8rem;color:var(--gris)">${c.reqCount} documentos${c.isConductor?' <span style="color:#5b21b6">(+EMSIPOR)</span>':''}</td>
      <td><div style="display:flex;align-items:center;gap:6px"><div class="tbar"><i style="width:${c.pct}%;background:${bar}"></i></div><span style="font-size:.78rem;font-weight:600;color:${bar}">${c.pct}%</span></div></td>
      <td><span class="chip ${chipC}">${chipT}</span></td>
      <td><span class="act-ico" title="Ver personal" onclick="navTo('personas')">👁</span>&nbsp;<span class="act-ico" title="Opciones" onclick="toast('Editar plantilla de cargo — próximamente')">⋮</span></td>
    </tr>`;
  }).join('');
  return `
  <div class="view-head">
    <div><h2>Cargos</h2><p>Catálogo de cargos operativos y los requisitos documentales que exige cada uno.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="toast('Nuevo cargo — próximamente')">+ Nuevo cargo</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar cargo..." oninput="filterTable(this.value,'cargo-tbl')">
    <select class="view-select"><option>Categoría: Todas</option><option>Conducción</option><option>Supervisión / Prevención</option><option>Operación</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="cargo-tbl">
      <thead><tr><th>Cargo</th><th>Categoría</th><th>Trabajadores</th><th>Requisitos aplicables</th><th>Cumplimiento</th><th>Estado</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${cargos.length} de ${cargos.length} cargos</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}

/* =================== PLANTILLAS DE REQUISITOS (vista) =================== */
function viewPlantillas(){
  const TEMPLATES=[
    {key:'empresa',cat:'🏢 Empresa',sub:'Por contrato',reqs:REQ_EMPRESA,color:'#dbeafe',tc:'#1e40af',plat:'SIGA'},
    {key:'personal',cat:'👤 Personal',sub:'Por trabajador',reqs:REQ_PERSONAL,color:'#dcfce7',tc:'#166534',plat:'SIGA'},
    {key:'equipo',cat:'🚛 Equipo / Vehículo',sub:'Por unidad',reqs:REQ_EQUIPO,color:'#fef3c7',tc:'#92400e',plat:'SIGA'},
    {key:'emsipor',cat:'🪪 EMSIPOR conductores',sub:'Licencia interna de mina',reqs:REQ_EMSIPOR,color:'#ede9fe',tc:'#5b21b6',plat:'EMSIPOR'},
  ];
  const totDocs=TEMPLATES.reduce((a,t)=>a+t.reqs.length,0);
  const totObl=TEMPLATES.reduce((a,t)=>a+t.reqs.filter(r=>r.o).length,0);
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">📐</div><div><div class="kt">Plantillas</div><div class="kn">${TEMPLATES.length}</div><div class="ks">activas — Los Pelambres</div></div></div>
    <div class="dkpi5"><div class="ic5">📑</div><div><div class="kt">Documentos totales</div><div class="kn">${totDocs}</div><div class="ks">entre las 4 plantillas</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">❗</div><div><div class="kt">Obligatorios</div><div class="kn">${totObl}</div><div class="ks bad">${Math.round(totObl/totDocs*100)}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(148,163,184,.15)">🧩</div><div><div class="kt">Opcionales</div><div class="kn">${totDocs-totObl}</div><div class="ks">${100-Math.round(totObl/totDocs*100)}% del total</div></div></div>
  </div>`;
  const cards=TEMPLATES.map(t=>{
    const items=t.reqs.map(r=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--linea)">
        <span style="font-size:.83rem;color:var(--txt)">${r.t}</span>
        <div style="display:flex;align-items:center;gap:6px">
          <span class="chip" style="background:#e0f2fe;color:#0369a1;font-size:.62rem">📡 ${t.plat}</span>
          <span class="chip ${r.o?'vencido':'inactivo'}" style="font-size:.65rem">${r.o?'Obligatorio':'Opcional'}</span>
        </div>
      </div>`).join('');
    return `<div class="wcard" style="margin-bottom:16px">
      <div class="ph" style="align-items:center">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="background:${t.color};color:${t.tc};font-size:.78rem;font-weight:700;padding:6px 14px;border-radius:8px">${t.cat}</span>
          <span style="font-size:.78rem;color:var(--gris)">${t.sub}</span>
          <span style="font-size:.72rem;color:#0369a1;background:#e0f2fe;padding:3px 9px;border-radius:8px;font-weight:600">📡 Plataforma ${t.plat}</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <span style="font-size:.8rem;color:var(--gris)">${t.reqs.length} documentos · ${t.reqs.filter(r=>r.o).length} obligatorios</span>
          <button class="btn-outline" style="padding:7px 12px;font-size:.76rem" onclick="toast('Editar plantilla — próximamente')">✎ Editar</button>
        </div>
      </div>
      <div style="padding:4px 4px 0">${items}</div>
    </div>`;
  }).join('');
  return `
  <div class="view-head">
    <div><h2>Plantillas de requisitos</h2><p>Documentos exigidos por Los Pelambres para empresa, personal, equipos y conductores (EMSIPOR).</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="toast('Nueva plantilla — próximamente')">+ Nueva plantilla</button>
    </div>
  </div>
  ${kpis}
  ${cards}`;
}

/* =================== ALERTAS TABLE =================== */
function viewAlertasTable(){
  const crit=[]; allSubjects().forEach(s=>s.docs.forEach(d=>{const ds=docStatus(d);
    if(ds==='venc'||ds==='porvenc'){const ct=getContrato(s.contrato); if(ct)crit.push({s,d,ds,ct,dias:d.vence?diasPara(d.vence):0});}
  }));
  crit.sort((a,b)=>a.dias-b.dias);
  const criticas=crit.filter(x=>x.ds==='venc');
  const advertencias=crit.filter(x=>x.ds==='porvenc');
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">🔴</div><div><div class="kt">Críticas</div><div class="kn" style="color:#f87171">${criticas.length}</div><div class="ks bad">requieren atención</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⚠️</div><div><div class="kt">Advertencias</div><div class="kn" style="color:#fbbf24">${advertencias.length}</div><div class="ks warn">requieren atención</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(61,98,245,.15)">ℹ️</div><div><div class="kt">Informativas</div><div class="kn">${Math.max(0,crit.length-criticas.length-advertencias.length)+3}</div><div class="ks">nuevas</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Resueltas (30 días)</div><div class="kn">${Math.max(crit.length*2,4)}</div><div class="ks ok">en los últimos 30 días</div></div></div>
  </div>`;
  const ALL_ROWS=[
    ...criticas.map(x=>({tipo:'Crítica',cls:'critica',icon:'⊗',tit:`Vencimiento: ${x.d.t}`,sub:`${x.s.nombre} — RUT ${x.s.rut}`,rel:x.s.nombre,faena:x.ct.faenaObj.n+' / '+x.ct.nombre,fecha:`Hace ${Math.abs(x.dias)} días`,est:'no-leida',estLbl:'No leída'})),
    ...advertencias.map(x=>({tipo:'Advertencia',cls:'advertencia',icon:'⚠',tit:`Certificado próximo a vencer: ${x.d.t}`,sub:`Vence en ${x.dias} días`,rel:x.s.nombre,faena:x.ct.faenaObj.n+' / '+x.ct.nombre,fecha:`Hace ${Math.floor(Math.random()*6)+1} horas`,est:'no-leida',estLbl:'No leída'})),
    {tipo:'Informativa',cls:'informativa',icon:'ℹ',tit:'Documento actualizado',sub:'Política de Seguridad y Salud — REQ-009',rel:'Todas las faenas',faena:'Todas las faenas',fecha:'Hace 1 día',est:'leida',estLbl:'Leída'},
    {tipo:'Informativa',cls:'informativa',icon:'ℹ',tit:'Reporte generado',sub:'Cumplimiento de requisitos — todas las faenas',rel:'Sistema',faena:'Todas las faenas',fecha:'Hace 1 día',est:'leida',estLbl:'Leída'},
  ];
  const makeRows=(arr)=>arr.map(r=>`<tr>
    <td><span class="chip ${r.cls}" style="font-size:.65rem;display:inline-flex;align-items:center;gap:4px">${r.icon} ${r.tipo}</span></td>
    <td><div style="font-size:.85rem;font-weight:600;color:var(--txt)">${r.tit}</div><div class="sub">${r.sub}</div></td>
    <td><span class="chip ${r.cls}" style="font-size:.65rem">${r.tipo}</span></td>
    <td style="font-size:.8rem;color:var(--gris)">Personal</td>
    <td><div style="display:flex;align-items:center;gap:8px"><div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#3D62F5,#6B8FFF);color:#fff;display:grid;place-items:center;font-size:.7rem;font-weight:700;flex-shrink:0">${(r.rel[0]||'?').toUpperCase()}</div><div><div style="font-size:.8rem;font-weight:600;color:var(--txt)">${r.rel}</div></div></div></td>
    <td style="font-size:.8rem;color:var(--gris)">${r.faena}</td>
    <td style="font-size:.78rem;color:var(--gris)">${r.fecha}</td>
    <td><span class="chip ${r.est==='leida'?'activo':'vencido'}" style="font-size:.65rem">${r.estLbl}</span></td>
    <td><span class="act-ico" title="Ver">👁</span>&nbsp;<span class="act-ico" title="Opciones">⋮</span></td>
  </tr>`).join('');
  return `
  <div class="view-head">
    <div><h2>Alertas</h2><p>Supervisa y gestiona las alertas críticas y preventivas que requieren atención.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Configurar notificaciones — próximamente')">⚙ Configurar notificaciones</button>
    </div>
  </div>
  ${kpis}
  <div class="atabs">
    <span class="atab active" onclick="setAlertTab(this,'all')">Todas</span>
    <span class="atab" onclick="setAlertTab(this,'critica')">Críticas <span style="background:#fee2e2;color:#b91c1c;border-radius:10px;padding:1px 6px;font-size:.7rem">${criticas.length}</span></span>
    <span class="atab" onclick="setAlertTab(this,'advertencia')">Advertencias</span>
    <span class="atab" onclick="setAlertTab(this,'informativa')">Informativas</span>
    <span class="atab" onclick="setAlertTab(this,'leida')">Resueltas</span>
  </div>
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar alerta por palabra clave..." oninput="filterTable(this.value,'al-tbl')">
    <select class="view-select"><option>Estado: Todas</option></select>
    <select class="view-select"><option>Tipo: Todos</option></select>
    <select class="view-select"><option>Ámbito: Todos</option></select>
    <select class="view-select"><option>Faena: Todas</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="al-tbl">
      <thead><tr><th>Prioridad</th><th>Alerta</th><th>Tipo</th><th>Ámbito</th><th>Relacionado con</th><th>Faena / Contrato</th><th>Fecha</th><th>Estado</th><th>Acciones</th></tr></thead>
      <tbody id="al-tbody">${makeRows(ALL_ROWS)}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${ALL_ROWS.length} de ${ALL_ROWS.length} alertas</span></div>
  </div>`;
}
function setAlertTab(el,tipo){
  document.querySelectorAll('.atab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  const tbody=document.getElementById('al-tbody');
  if(!tbody)return;
  tbody.querySelectorAll('tr').forEach(tr=>{
    if(tipo==='all'){tr.style.display='';}
    else{const txt=tr.querySelector('.chip')?.textContent?.toLowerCase()||''; tr.style.display=txt.includes(tipo)?'':'none';}
  });
}

/* =================== REPORTES =================== */
function viewReportesPanel(){
  const g=globalStats();
  const pct=g.totDocs?Math.round(g.okDocs/g.totDocs*100):0;
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">📊</div><div><div class="kt">Reportes generados</div><div class="kn">28</div><div class="ks ok">↑ 12% vs mes anterior</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">⚙️</div><div><div class="kt">Programados activos</div><div class="kn">6</div><div class="ks ok">informes automáticos</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(61,98,245,.15)">📈</div><div><div class="kt">Cobertura de acreditación</div><div class="kn">${pct}%</div><div class="ks ok">promedio general</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⚠️</div><div><div class="kt">Hallazgos críticos</div><div class="kn">${g.venc}</div><div class="ks bad">requieren atención</div></div></div>
  </div>`;
  const tipos=[
    {ico:'📈',titulo:'Estado de acreditación',desc:'Resumen general del estado de acreditación por contrato o faena.',color:'#dbeafe'},
    {ico:'📋',titulo:'Cumplimiento de requisitos',desc:'Nivel de cumplimiento de requisitos obligatorios y no obligatorios.',color:'#dcfce7'},
    {ico:'👥',titulo:'Personal acreditado',desc:'Resumen de personal acreditado por faena, cargo o estado.',color:'#ede9fe'},
    {ico:'🚛',titulo:'Equipos y vehículos',desc:'Estado de acreditación de equipos y vehículos por faena.',color:'#fef3c7'},
    {ico:'⏰',titulo:'Vencimientos',desc:'Próximos vencimientos de acreditaciones y requisitos.',color:'#fee2e2'},
  ];
  const tipoCards=tipos.map(t=>`<div style="background:#fff;border:1px solid var(--linea);border-radius:14px;padding:20px;cursor:pointer;transition:.15s" onmouseover="this.style.borderColor='var(--cyan)';this.style.boxShadow='0 6px 20px rgba(61,98,245,.1)'" onmouseout="this.style.borderColor='var(--linea)';this.style.boxShadow=''">
    <div style="width:38px;height:38px;border-radius:10px;background:${t.color};display:grid;place-items:center;font-size:1.2rem;margin-bottom:12px">${t.ico}</div>
    <div style="font-weight:700;font-size:.88rem;color:var(--azul);margin-bottom:6px">${t.titulo}</div>
    <div style="font-size:.78rem;color:var(--gris);margin-bottom:14px;line-height:1.4">${t.desc}</div>
    <button class="btn-primary" style="width:100%;padding:8px;font-size:.78rem" onclick="toast('Generando reporte: ${t.titulo}...')">Generar reporte</button>
  </div>`).join('');
  const recientes=[
    {ico:'📈',t:'Estado de acreditación - Minera Los Pelambres',tipo:'Estado de acreditación',amb:'Contrato',gen:'Luis Felipe',fecha:'16/05/2025 10:30',fmt:'PDF'},
    {ico:'📋',t:'Cumplimiento de requisitos - Todas las faenas',tipo:'Cumplimiento de requisitos',amb:'Empresa',gen:'Luis Felipe',fecha:'15/05/2025 16:45',fmt:'Excel'},
    {ico:'👥',t:'Personal acreditado por faena',tipo:'Personal acreditado',amb:'Faenas',gen:'Sistema (Programado)',fecha:'15/05/2025 08:00',fmt:'Excel'},
    {ico:'🚛',t:'Equipos y vehículos acreditados',tipo:'Equipos y vehículos',amb:'Empresa',gen:'Luis Felipe',fecha:'14/05/2025 11:20',fmt:'PDF'},
    {ico:'⏰',t:'Vencimientos próximos (30 días)',tipo:'Vencimientos',amb:'Empresa',gen:'Sistema (Programado)',fecha:'14/05/2025 08:00',fmt:'PDF'},
  ];
  const recRows=recientes.map(r=>`<tr>
    <td><div style="display:flex;align-items:center;gap:10px"><div style="width:32px;height:32px;border-radius:8px;background:#EEF2FF;display:grid;place-items:center">${r.ico}</div><div><div style="font-size:.83rem;font-weight:600;color:var(--txt)">${r.t}</div><div class="sub">${r.tipo}</div></div></div></td>
    <td style="font-size:.8rem;color:var(--gris)">${r.tipo}</td>
    <td style="font-size:.8rem;color:var(--gris)">${r.amb}</td>
    <td style="font-size:.8rem;color:var(--gris)">${r.gen}</td>
    <td style="font-size:.78rem;color:var(--gris)">${r.fecha}</td>
    <td><span class="chip ${r.fmt==='PDF'?'vencido':'activo'}" style="font-size:.65rem">${r.fmt}</span></td>
    <td><span class="act-ico" title="Descargar" onclick="toast('Descargando ${r.t}...')">↓</span>&nbsp;<span class="act-ico" title="Opciones">⋮</span></td>
  </tr>`).join('');
  return `
  <div class="view-head">
    <div><h2>Reportes</h2><p>Genera reportes y análisis del estado de acreditación de tu empresa en contratos, faenas, personal y equipos.</p></div>
    <div class="view-head-actions">
      <button class="btn-primary" onclick="toast('Nuevo reporte personalizado — próximamente')">+ Nuevo reporte</button>
    </div>
  </div>
  ${kpis}
  <div style="margin-bottom:22px">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <h3 style="color:#0F172A;font-size:1rem">Reportes disponibles</h3>
      <span class="linkbtn" style="font-size:.8rem">Ver todos los tipos de reportes →</span>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px">${tipoCards}</div>
  </div>
  <div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <h3 style="color:#0F172A;font-size:1rem">Mis reportes recientes</h3>
      <button class="btn-outline" style="font-size:.78rem;padding:6px 12px">🔽 Filtros</button>
    </div>
    <div class="vtable-wrap">
      <table class="vtable">
        <thead><tr><th>Nombre del reporte</th><th>Tipo de reporte</th><th>Ámbito</th><th>Generado por</th><th>Fecha de generación</th><th>Formato</th><th>Acciones</th></tr></thead>
        <tbody>${recRows}</tbody>
      </table>
      <div class="tfoot"><span>Mostrando 1 a ${recientes.length} de ${recientes.length} reportes</span></div>
    </div>
  </div>`;
}

/* =================== CALENDARIO =================== */
function viewCalendario(){
  const crit=[]; allSubjects().forEach(s=>s.docs.forEach(d=>{const ds=docStatus(d);if(ds==='venc'||ds==='porvenc'){const ct=getContrato(s.contrato);if(ct)crit.push({s,d,ds,ct,dias:d.vence?diasPara(d.vence):0});}}));
  const g=globalStats();
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">📅</div><div><div class="kt">Vencimientos próximos</div><div class="kn">${g.porvenc+g.venc}</div><div class="ks warn">en los próximos 30 días</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">⚠️</div><div><div class="kt">Eventos críticos</div><div class="kn">${g.venc}</div><div class="ks bad">requieren atención</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(61,98,245,.15)">📌</div><div><div class="kt">Eventos programados</div><div class="kn">${CONTRATOS.length*2}</div><div class="ks">este mes</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Eventos completados</div><div class="kn">${g.okDocs}</div><div class="ks ok">este mes</div></div></div>
  </div>`;
  // Build month calendar
  const now=new Date(); const year=now.getFullYear(); const month=now.getMonth();
  const firstDay=new Date(year,month,1).getDay(); // 0=Sun
  const daysInMonth=new Date(year,month+1,0).getDate();
  const meses=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const dias=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  // Map events to days
  const evByDay={};
  crit.forEach(x=>{
    if(!x.d.vence)return;
    const d=new Date(x.d.vence+'T12:00:00');
    if(d.getFullYear()===year&&d.getMonth()===month){
      const day=d.getDate();
      (evByDay[day]=evByDay[day]||[]).push({t:x.d.t.slice(0,16),cls:x.ds==='venc'?'ev-venc':'ev-cap'});
    }
  });
  // Add some sample events
  evByDay[5]=(evByDay[5]||[]).concat([{t:'Inducción de faena',cls:'ev-cap'}]);
  evByDay[14]=(evByDay[14]||[]).concat([{t:'Entrega EPP',cls:'ev-otro'}]);
  evByDay[20]=(evByDay[20]||[]).concat([{t:'Capacitación SSMA',cls:'ev-cap'}]);
  // Grid cells
  const blanks=Array(firstDay===0?6:firstDay-1).fill(null); // Mon-first
  let cells='';
  blanks.forEach(()=>{ cells+=`<div class="cal-day" style="background:#fafafa"></div>`; });
  for(let d=1;d<=daysInMonth;d++){
    const isToday=d===now.getDate();
    const evs=(evByDay[d]||[]).slice(0,3).map(e=>`<div class="cal-ev ${e.cls}">${e.t}</div>`).join('');
    const more=(evByDay[d]||[]).length>3?`<div style="font-size:.6rem;color:var(--gris)">+${(evByDay[d]).length-3} más</div>`:'';
    cells+=`<div class="cal-day${isToday?' today':''}"><div class="dn">${d}</div>${evs}${more}</div>`;
  }
  // Upcoming sidebar
  const upcoming=crit.slice(0,5).map(x=>{
    const r=x.ds==='venc';
    const d2=new Date(x.d.vence+'T12:00:00');
    const dia=d2.getDate(); const mes=meses[d2.getMonth()].slice(0,3).toUpperCase();
    return `<div style="display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--linea);align-items:flex-start">
      <div style="background:${r?'#fee2e2':'#fef3c7'};border-radius:10px;padding:8px 12px;text-align:center;flex-shrink:0;min-width:50px">
        <div style="font-size:1.3rem;font-weight:900;color:${r?'#b91c1c':'#92400e'}">${dia}</div>
        <div style="font-size:.6rem;font-weight:700;color:${r?'#b91c1c':'#92400e'}">${mes}</div>
      </div>
      <div style="flex:1"><div style="font-size:.82rem;font-weight:600;color:var(--txt)">${x.d.t}</div>
        <div style="font-size:.75rem;color:var(--gris)">${x.s.nombre}</div>
        <div style="font-size:.75rem;color:var(--gris)">${x.ct.faenaObj.n}</div>
        <span class="chip ${r?'vencido':'por-vencer'}" style="font-size:.65rem;margin-top:4px;display:inline-block">${r?'Vencido':'Vence en '+x.dias+'d'}</span>
      </div>
    </div>`;
  }).join('') || `<div style="color:var(--gris);font-size:.85rem;padding:12px">Sin eventos próximos</div>`;
  return `
  <div class="view-head">
    <div><h2>Calendario</h2><p>Visualiza y gestiona los vencimientos y eventos importantes de acreditaciones, requisitos y mantenciones.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar calendario — próximamente')">↓ Exportar calendario</button>
      <button class="btn-primary" onclick="toast('Nuevo evento — próximamente')">+ Nuevo evento</button>
    </div>
  </div>
  ${kpis}
  <div style="display:grid;grid-template-columns:1fr 280px;gap:16px;align-items:start">
    <div>
      <div class="cal-grid">
        <div class="cal-head">
          <div style="display:flex;align-items:center;gap:10px">
            <button class="cal-head-btn">←</button>
            <button style="padding:6px 14px;border-radius:8px;border:1px solid var(--linea);background:#fff;font-weight:600;font-size:.88rem;color:var(--azul)">Hoy</button>
            <button class="cal-head-btn">→</button>
            <span style="font-size:1rem;font-weight:700;color:var(--azul);margin-left:8px">${meses[month]} ${year}</span>
          </div>
          <div style="display:flex;gap:4px">
            <button class="cal-head-btn" style="padding:6px 10px;width:auto">Mes</button>
            <button class="cal-head-btn" style="padding:6px 10px;width:auto">Semana</button>
            <button class="cal-head-btn" style="padding:6px 10px;width:auto">Día</button>
            <button class="cal-head-btn" style="padding:6px 10px;width:auto">Agenda</button>
          </div>
        </div>
        <div class="cal-weekdays">${dias.slice(1).concat(dias[0]).map(d=>`<div class="cal-weekday">${d}</div>`).join('')}</div>
        <div class="cal-days">${cells}</div>
      </div>
      <div style="display:flex;gap:16px;margin-top:12px;flex-wrap:wrap;font-size:.78rem;color:var(--gris);background:var(--dpanel);padding:10px 16px;border-radius:12px;border:1px solid var(--dline)">
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#fee2e2;margin-right:4px"></span>Vencimiento</span>
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#dbeafe;margin-right:4px"></span>Mantención</span>
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#fef3c7;margin-right:4px"></span>Capacitación</span>
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#e9d5ff;margin-right:4px"></span>Administrativo</span>
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#dcfce7;margin-right:4px"></span>Entrega / Otro</span>
      </div>
    </div>
    <div class="dpanel" style="padding:0;overflow:hidden">
      <div style="padding:16px 18px;border-bottom:1px solid var(--linea);display:flex;justify-content:space-between;align-items:center">
        <span style="font-weight:700;font-size:.95rem;color:var(--txt)">Próximos eventos</span>
        <span class="linkbtn" style="font-size:.78rem">Ver calendario completo →</span>
      </div>
      <div style="padding:0 16px">${upcoming}</div>
    </div>
  </div>`;
}

/* =================== INTEGRACIONES =================== */
function viewIntegraciones(){
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">🔌</div><div><div class="kt">Integraciones activas</div><div class="kn">4</div><div class="ks ok">conectadas</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">🔄</div><div><div class="kt">Sincronizaciones exitosas</div><div class="kn">128</div><div class="ks ok">↑ 18% vs mes anterior</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(61,98,245,.15)">⏱️</div><div><div class="kt">Última sincronización</div><div class="kn" style="font-size:1.1rem">Hoy 09:15</div><div class="ks ok">Todas las integraciones</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">☁️</div><div><div class="kt">Transferencia de datos</div><div class="kn">2.4 GB</div><div class="ks ok">↑ 12% vs mes anterior</div></div></div>
  </div>`;
  const integraciones=[
    {nom:'SIGA',desc:'Sincroniza requisitos y estados de acreditación con la plataforma SIGA (Codelco / Antofagasta Minerals).',estado:'Activa',sync:'Hoy 09:15',tipo:'auto',datos:'450 MB',color:'#e8f5e9',ico:'✓'},
    {nom:'Workmate',desc:'Conexión directa con Workmate para sincronización de personal y documentación de gran minería.',estado:'Activa',sync:'Hoy 08:50',tipo:'auto',datos:'12 MB',color:'#e3f2fd',ico:'W'},
    {nom:'Metacontratas',desc:'Sincroniza trabajadores, equipos y documentos con la plataforma Metacontratas (BHP / Collahuasi).',estado:'Activa',sync:'Ayer 18:30',tipo:'auto',datos:'230 MB',color:'#f3e5f5',ico:'M'},
    {nom:'Webcontrol',desc:'Conector para la plataforma Webcontrol — acreditación en faenas de energía y construcción.',estado:'Activa',sync:'Hoy 07:45',tipo:'auto',datos:'1.2 GB',color:'#fff3e0',ico:'WC'},
    {nom:'WhatsApp Business API',desc:'Envío automático de notificaciones y alertas vía WhatsApp a los contactos de tu empresa.',estado:'Con error',sync:'Ayer 23:10',tipo:'auto',datos:'5 MB',color:'#dcfce7',ico:'📱'},
    {nom:'Google Drive',desc:'Almacenamiento y respaldo automático de documentos acreditados en Google Drive.',estado:'Activa',sync:'Hoy 09:00',tipo:'auto',datos:'510 MB',color:'#fce4ec',ico:'📁'},
  ];
  const intRows=integraciones.map(i=>`<tr>
    <td><div style="display:flex;align-items:center;gap:12px">
      <div style="width:36px;height:36px;border-radius:10px;background:${i.color};display:grid;place-items:center;font-size:.85rem;font-weight:700;color:var(--azul);flex-shrink:0">${i.ico}</div>
      <span style="font-weight:600;font-size:.88rem;color:var(--txt)">${i.nom}</span>
    </div></td>
    <td style="font-size:.8rem;color:var(--gris);max-width:280px">${i.desc}</td>
    <td><span class="chip ${i.estado==='Activa'?'activo':'vencido'}">${i.estado}</span></td>
    <td style="font-size:.8rem;color:var(--gris)">${i.sync}<div class="sub">Automática</div></td>
    <td style="font-size:.8rem;color:var(--gris)">${i.datos}<div class="sub">Este mes</div></td>
    <td><span class="ct-link" style="font-size:.8rem" onclick="toast('Ver detalles ${i.nom} — próximamente')">Ver detalles</span>&nbsp;<span class="act-ico">⋮</span></td>
  </tr>`).join('');
  const logRows=[
    {int:'SIGA',fecha:'15/05/2025 09:15:23',est:'Éxito',msg:'Sincronización completada. 128 registros actualizados.'},
    {int:'Workmate',fecha:'15/05/2025 08:50:11',est:'Éxito',msg:'7 usuarios sincronizados.'},
    {int:'Metacontratas',fecha:'14/05/2025 18:30:45',est:'Éxito',msg:'45 registros actualizados.'},
    {int:'WhatsApp',fecha:'14/05/2025 23:10:05',est:'Error',msg:'Error de conexión: Token expirado. Requiere reautenticación.'},
  ];
  const logHtml=logRows.map(l=>`<div style="display:grid;grid-template-columns:1fr 1fr auto 2fr;gap:12px;padding:10px 0;border-bottom:1px solid var(--linea);font-size:.8rem;align-items:center">
    <span style="color:var(--txt);font-weight:600">${l.int}</span>
    <span style="color:var(--gris)">${l.fecha}</span>
    <span class="chip ${l.est==='Éxito'?'activo':'vencido'}" style="font-size:.65rem">${l.est}</span>
    <span style="color:var(--gris)">${l.msg}</span>
  </div>`).join('');
  return `
  <div class="view-head">
    <div><h2>Integraciones</h2><p>Conecta ACREDITTIA con otras herramientas y sistemas que utilizas en tu empresa.</p></div>
    <div class="view-head-actions">
      <button class="btn-primary" onclick="toast('Nueva integración — próximamente')">+ Nueva integración</button>
    </div>
  </div>
  ${kpis}
  <div class="vtable-wrap" style="margin-bottom:20px">
    <table class="vtable">
      <thead><tr><th>Integración</th><th>Descripción</th><th>Estado</th><th>Última sincronización</th><th>Datos sincronizados</th><th>Acciones</th></tr></thead>
      <tbody>${intRows}</tbody>
    </table>
  </div>
  <div style="display:grid;grid-template-columns:1fr 300px;gap:16px;align-items:start">
    <div class="dpanel" style="padding:20px">
      <h3 style="font-size:.95rem;margin-bottom:14px">Logs de sincronización recientes</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr auto 2fr;gap:12px;padding:8px 0;border-bottom:1px solid var(--linea)">
        <span style="font-size:.7rem;font-weight:700;color:var(--gris);text-transform:uppercase">Integración</span>
        <span style="font-size:.7rem;font-weight:700;color:var(--gris);text-transform:uppercase">Fecha y hora</span>
        <span style="font-size:.7rem;font-weight:700;color:var(--gris);text-transform:uppercase">Estado</span>
        <span style="font-size:.7rem;font-weight:700;color:var(--gris);text-transform:uppercase">Mensaje</span>
      </div>
      ${logHtml}
      <div style="text-align:center;margin-top:14px"><span class="linkbtn" onclick="toast('Ver todos los logs')">Ver todos los logs →</span></div>
    </div>
    <div class="dpanel" style="padding:20px">
      <h3 style="font-size:.95rem;margin-bottom:8px">¿Necesitas ayuda con integraciones?</h3>
      <p style="font-size:.82rem;color:var(--gris);margin-bottom:16px">Consulta nuestra documentación o contacta con tu equipo de soporte.</p>
      <button class="btn-outline" style="width:100%;margin-bottom:8px;justify-content:center" onclick="toast('Documentación — próximamente')">📖 Ver documentación</button>
      <button class="btn-outline" style="width:100%;justify-content:center" onclick="toast('Soporte — próximamente')">💬 Contactar soporte</button>
    </div>
  </div>`;
}

/* =================== PLACEHOLDERS =================== */
function viewDocumentos(){ return placeholder('🗎','Documentos','Repositorio central de documentos y biblioteca de ejemplos modelo por requisito. (Demo)'); }
function viewConfig(){ return placeholder('⚙️','Configuración','Datos de tu empresa, usuarios, integraciones y notificaciones. (Próximamente)'); }
function placeholder(ic,t,d){ return `<div class="dpanel" style="text-align:center;padding:60px 24px;max-width:560px;margin:30px auto"><div style="font-size:3rem">${ic}</div><h3 style="margin:12px 0 8px;color:var(--txt)">${t}</h3><p style="color:var(--gris)">${d}</p></div>`; }
/* helper to filter table rows */
function filterTable(q,id){ q=q.toLowerCase(); const t=document.getElementById(id); if(!t)return; t.querySelectorAll('tbody tr').forEach(tr=>tr.style.display=tr.textContent.toLowerCase().includes(q)?'':'none'); }

/* ----- Mapa de Chile con proyectos ----- */
function mapaPanel(){
  const byFaena={};
  CONTRATOS.forEach(c=>{(byFaena[c.faena]=byFaena[c.faena]||[]).push(c);});
  const regionGroups={};
  Object.keys(byFaena).forEach(fid=>{const rk=getFaena(fid).reg.replace('Región de ','');(regionGroups[rk]=regionGroups[rk]||[]).push(fid);});
  const COL={venc:'#c0392b',porvenc:'#d68a2e',falta:'#b06a30',ok:'#3f8f5b'};
  const pins=Object.keys(byFaena).map(fid=>{
    const f=getFaena(fid); const rk=f.reg.replace('Región de ','');
    const co=REGCOORD[rk]||{x:120,y:340};
    const grp=regionGroups[rk]; const idx=grp.indexOf(fid);
    const x=co.x+(idx-(grp.length-1)/2)*24;
    let v=0,pv=0,fa=0; byFaena[fid].forEach(c=>rosterContrato(c.id).forEach(s=>{const st=subjectStats(s);v+=st.venc;pv+=st.porvenc;fa+=st.falta;}));
    const lvl=v>0?'venc':pv>0?'porvenc':fa>0?'falta':'ok';
    return {fid,f,x,y:co.y,n:byFaena[fid].length,lvl,col:COL[lvl]};
  }).sort((a,b)=>a.y-b.y);
  const D="M150 20 C168 60 158 110 162 160 C166 215 150 250 152 300 C154 345 138 365 134 400 C130 440 124 470 118 505 C112 540 108 565 100 595 C94 618 92 640 84 662 L74 660 C80 632 82 605 88 578 C94 545 100 515 106 482 C112 448 120 418 124 385 C128 350 140 330 138 298 C136 250 150 215 144 162 C140 112 148 62 138 22 Z";
  const pinSvg=pins.map(p=>{ const r=8+p.n*1.6;
    return `<g class="pin ${p.lvl}" onclick="openFaena('${p.fid}')"><title>${p.f.n} · ${p.n} proyecto${p.n>1?'s':''}</title>
      <circle class="halo" cx="${p.x}" cy="${p.y}" r="${r}" fill="${p.col}" opacity=".5" style="transform-origin:${p.x}px ${p.y}px"/>
      <circle class="dot" cx="${p.x}" cy="${p.y}" r="${r}" fill="${p.col}"/>
      <text class="ct" x="${p.x}" y="${p.y+3.3}">${p.n}</text></g>`;
  }).join('');
  const list=pins.map(p=>`<div class="ritem" onclick="openFaena('${p.fid}')">
    <span class="rd" style="background:${p.col}"></span>
    <div class="rinfo"><b>${p.f.n}</b><small>${p.f.reg.replace('Región de ','')} · ${p.f.emp}</small></div>
    <span class="rcount">${p.n} proyecto${p.n>1?'s':''}</span></div>`).join('');
  return `<div class="mappanel">
    <div class="mh"><span class="tag">⚡ IA · Cobertura nacional</span></div>
    <h3>Tus proyectos a lo largo de Chile</h3>
    <p class="msub">ACREDITTIA consolida todas las faenas donde Tiex SpA tiene contratos activos y monitorea el estado de cada acreditación. Haz clic en una región para abrirla.</p>
    <div class="mapgrid">
      <div class="mapsvg"><svg viewBox="0 0 240 680" xmlns="http://www.w3.org/2000/svg">
        <path class="land" d="${D}"/>${pinSvg}
      </svg></div>
      <div class="reglist">${list}</div>
    </div></div>`;
}

/* ----- Proyectos (home) ----- */
function viewProyectos(){
  const all=[...personal.map(x=>({...x,cat:'personal'})),...equipos.map(x=>({...x,cat:'equipo'}))];
  let venc=0,porv=0,falta=0;
  all.forEach(s=>{const st=subjectStats(s);venc+=st.venc;porv+=st.porvenc;falta+=st.falta;});
  const critList=[];
  all.forEach(s=>{ s.docs.forEach(d=>{ const st=docStatus(d);
    if(st==='venc') critList.push({s,d,tipo:'venc'});
    else if(st==='porvenc') critList.push({s,d,tipo:'porvenc'}); }); });
  critList.sort((a,b)=> (a.d.vence?diasPara(a.d.vence):999)-(b.d.vence?diasPara(b.d.vence):999));
  let aiLines=critList.slice(0,4).map(x=>{
    const dd=diasPara(x.d.vence); const cont=getContrato(x.s.contrato);
    if(x.tipo==='venc') return `<div class="line crit"><span class="i">⛔</span><div><b>${x.s.nombre}</b> (${cont.nombre}) — ${x.d.t} <b>venció hace ${Math.abs(dd)} días</b>. Renueva y vuelve a cargar el documento.</div></div>`;
    return `<div class="line warn"><span class="i">⏰</span><div><b>${x.s.nombre}</b> (${cont.nombre}) — ${x.d.t} <b>vence en ${dd} días</b> (${fmt(x.d.vence)}). Gestiona la renovación con tiempo.</div></div>`;
  }).join('');
  if(falta>0) aiLines+=`<div class="line"><span class="i">📋</span><div>Hay <b>${falta} documentos obligatorios pendientes</b> de carga entre tus proyectos. Entra a cada uno para verlos.</div></div>`;
  if(!aiLines) aiLines=`<div class="line good"><span class="i">✅</span><div>Todos tus proyectos están al día. ¡Buen trabajo!</div></div>`;

  const cards=CONTRATOS.map(c=>{
    const p=getContrato(c.id); const ros=rosterContrato(c.id);
    let v=0,pv=0,fa=0,okSuj=0;
    ros.forEach(s=>{const st=subjectStats(s);v+=st.venc;pv+=st.porvenc;fa+=st.falta; if(st.venc===0&&st.porvenc===0&&st.falta===0)okSuj++;});
    const np=personal.filter(x=>x.contrato===c.id).length, ne=equipos.filter(x=>x.contrato===c.id).length;
    let badge,bcls;
    if(v>0){badge=`⛔ ${v} vencido${v>1?'s':''}`;bcls='a-venc';}
    else if(pv>0){badge=`⏰ ${pv} por vencer`;bcls='a-porvenc';}
    else if(fa>0){badge=`📋 ${fa} pendiente${fa>1?'s':''}`;bcls='a-falta';}
    else {badge='✓ Al día';bcls='a-ok';}
    return `<div class="proj" onclick="openProj('${c.id}')">
      <div class="ribbon" style="background:linear-gradient(135deg,${p.faenaObj.ph},#0F172A)"></div>
      <div class="pjbody">
        <div class="pjtop"><span class="pjcod">${c.cod}</span><span class="alert ${bcls}">${badge}</span></div>
        <h3>${c.nombre}</h3>
        <div class="pjfaena">⛰️ ${p.faenaObj.n} <span class="reg">· ${p.faenaObj.emp} · ${p.faenaObj.reg}</span></div>
        <div class="pjmeta"><span>👷 ${np} personal</span><span>🚛 ${ne} equipos</span></div>
      </div></div>`;
  }).join('');

  return `
  <div class="ai">
    <div class="aih"><div class="ab">IA</div><div><b>Asistente ACREDITTIA</b><small>Revisión automática de tus documentos · ${fmt(addDays(0))}</small></div></div>
    ${aiLines}
  </div>

  <div class="kpis">
    <div class="kpi"><b>${CONTRATOS.length}</b><span>Proyectos activos</span></div>
    <div class="kpi bad"><b>${venc}</b><span>Documentos vencidos</span></div>
    <div class="kpi warn"><b>${porv}</b><span>Por vencer (30 días)</span></div>
    <div class="kpi"><b>${falta}</b><span>Pendientes de carga</span></div>
  </div>

  ${mapaPanel()}

  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
    <h3 style="font-size:1.12rem">Mis proyectos de acreditación</h3>
    <button class="btn btn-primary" style="padding:9px 18px" onclick="goFaenas()">+ Acreditar en nueva faena</button>
  </div>
  <div class="projgrid">${cards}</div>
  <p class="hint">💡 Puedes tener varios contratos en una misma faena: se identifican por el <b>nombre del contrato</b>.</p>`;
}

/* ----- Faenas ----- */
function viewFaenas(){
  const grpMeta={
    AMSA:   {label:'Antofagasta Minerals (AMSA)', ico:'🔵', bg:'#dbeafe', tc:'#1e3a8a'},
    Lundin: {label:'Lundin Mining',               ico:'🟡', bg:'#fef3c7', tc:'#78350f'},
    Codelco:{label:'Codelco',                     ico:'🔴', bg:'#fee2e2', tc:'#7f1d1d'},
  };
  const sections=Object.entries(grpMeta).map(([grp,meta])=>{
    const list=FAENAS.filter(f=>f.grp===grp);
    return `<div style="margin-bottom:28px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;padding:8px 14px;background:${meta.bg};border-radius:10px;border:1px solid ${meta.tc}22">
        <span style="font-size:1rem">${meta.ico}</span>
        <span style="font-size:.88rem;font-weight:800;color:${meta.tc}">${meta.label}</span>
        <span style="margin-left:auto;font-size:.72rem;color:${meta.tc};opacity:.8">${list.length} faenas activas</span>
      </div>
      <div class="grid" style="margin-bottom:0">${list.map(faenaCard).join('')}</div>
    </div>`;
  }).join('');
  return `<button class="backbtn" onclick="goHome()">← Volver a mis proyectos</button>
  <h1 class="pagetitle">Faenas activas en ACREDITTIA</h1>
  <p class="pagesub">8 faenas integradas · AMSA · Lundin Mining · Codelco. Selecciona la faena donde necesitas acreditar.</p>
  <input class="search" id="srch" placeholder="🔍 Buscar faena o región..." oninput="filterFaenas(this.value)" style="margin-bottom:20px">
  <div id="faenagrid">${sections}</div>`;
}
function faenaCard(f){
  const ctCount=CONTRATOS.filter(c=>c.faena===f.id).length;
  return `<div class="faena" onclick="openFaena('${f.id}')">
    <div class="ph" style="background:linear-gradient(135deg,${f.ph},#0F172A)">
      <span class="badge">Activa</span>
      <span style="color:#fff;font-weight:800;font-size:1.5rem;opacity:.85">⛰️</span>
    </div>
    <div class="bd">
      <h3>${f.n}</h3>
      <div class="meta">${f.emp}</div>
      <span class="loc">📍 ${f.reg}</span>
      ${ctCount>0?`<div style="margin-top:6px;font-size:.72rem;color:#3D62F5;font-weight:600">📋 ${ctCount} contrato${ctCount>1?'s':''} activo${ctCount>1?'s':''}</div>`:''}
    </div>
  </div>`;
}
function filterFaenas(q){
  q=q.toLowerCase();
  const grpMeta={
    AMSA:   {label:'Antofagasta Minerals (AMSA)', ico:'🔵', bg:'#dbeafe', tc:'#1e3a8a'},
    Lundin: {label:'Lundin Mining',               ico:'🟡', bg:'#fef3c7', tc:'#78350f'},
    Codelco:{label:'Codelco',                     ico:'🔴', bg:'#fee2e2', tc:'#7f1d1d'},
  };
  const list=FAENAS.filter(f=>(f.n+f.reg+f.emp).toLowerCase().includes(q));
  if(!list.length){ $('#faenagrid').innerHTML=`<div class="empty">Sin resultados para "${q}"</div>`; return; }
  const sections=Object.entries(grpMeta).map(([grp,meta])=>{
    const sub=list.filter(f=>f.grp===grp); if(!sub.length) return '';
    return `<div style="margin-bottom:24px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;padding:8px 14px;background:${meta.bg};border-radius:10px">
        <span>${meta.ico}</span><span style="font-size:.88rem;font-weight:800;color:${meta.tc}">${meta.label}</span>
      </div>
      <div class="grid" style="margin-bottom:0">${sub.map(faenaCard).join('')}</div>
    </div>`;
  }).join('');
  $('#faenagrid').innerHTML=sections;
}

/* ----- Contratos de una faena ----- */
function viewContratos(){
  const f=nav.faena; const cs=contratosDeFaena(f.id);
  let cards=cs.map(c=>{
    const ros=rosterContrato(c.id); let v=0,pv=0,fa=0;
    ros.forEach(s=>{const st=subjectStats(s);v+=st.venc;pv+=st.porvenc;fa+=st.falta;});
    let badge,bcls; if(v>0){badge=`⛔ ${v} vencido${v>1?'s':''}`;bcls='a-venc';}else if(pv>0){badge=`⏰ ${pv} por vencer`;bcls='a-porvenc';}else if(fa>0){badge=`📋 ${fa} pendiente${fa>1?'s':''}`;bcls='a-falta';}else{badge='✓ Al día';bcls='a-ok';}
    return `<div class="proj" onclick="openProj('${c.id}')">
      <div class="ribbon" style="background:linear-gradient(135deg,${f.ph},#0F172A)"></div>
      <div class="pjbody"><div class="pjtop"><span class="pjcod">${c.cod}</span><span class="alert ${bcls}">${badge}</span></div>
      <h3>${c.nombre}</h3><div class="pjmeta"><span>👷 ${personal.filter(x=>x.contrato===c.id).length} personal</span><span>🚛 ${equipos.filter(x=>x.contrato===c.id).length} equipos</span></div></div></div>`;
  }).join('');
  if(!cs.length) cards=`<div class="empty">Aún no tienes contratos en esta faena.</div>`;
  return `<button class="backbtn" onclick="goFaenas()">← Volver a faenas</button>
  <h1 class="pagetitle">${f.n}</h1>
  <p class="pagesub">${f.emp} · ${f.reg} · Selecciona el contrato o crea uno nuevo. Puedes tener varias acreditaciones en esta misma faena.</p>
  <div style="margin-bottom:16px"><button class="btn btn-orange" onclick="openNewContrato('${f.id}')">+ Nuevo contrato en ${f.n}</button></div>
  <div class="projgrid">${cards}</div>`;
}

/* ----- Categorías ----- */
function empresaStats(cid){
  const docs=getEmpresaDocs(cid);
  return {total:docs.length, ok:docs.filter(d=>docStatus(d)==='ok').length};
}

/* contadores de documentos por estado en un contrato (roster + empresa) */
function contratoDocCounts(cid){
  let ok=0,pv=0,vc=0,fa=0;
  rosterContrato(cid).forEach(s=>s.docs.forEach(d=>{const ds=docStatus(d);if(ds==='ok')ok++;else if(ds==='porvenc')pv++;else if(ds==='venc')vc++;else fa++;}));
  getEmpresaDocs(cid).forEach(d=>{const ds=docStatus(d);if(ds==='ok')ok++;else if(ds==='porvenc')pv++;else if(ds==='venc')vc++;else fa++;});
  return {ok,pv,vc,fa,tot:ok+pv+vc+fa};
}
function subjEstado(s){ const st=subjectStats(s); if(st.venc>0)return['Vencida','vencida']; if(st.porvenc>0)return['Por vencer','porvenc']; if(st.falta>0)return['En proceso','porvenc']; return['Vigente','vigente']; }

function empOf(s){ return 'Tiex SpA'; }

let projTab='resumen';
function setProjTab(t){ projTab=t; const y=window.scrollY; render(); window.scrollTo(0,y); }

/* =================== VISTA CUADRÍCULA (estilo Excel) — Personal y Equipos =================== */
// Alterna entre la vista Lista (tabla resumen) y la vista Cuadrícula: filas = personas/equipos,
// columnas = cada requisito del contrato, con el estado y la fecha de vigencia en cada celda.
let viewMode={personal:'lista',equipo:'lista'};
function setViewMode(cat,mode){ viewMode[cat]=mode; const y=window.scrollY; render(); window.scrollTo(0,y); }
function viewToggleHtml(cat){
  const vm=viewMode[cat];
  const btn=(mode,ic,lbl)=>`<button onclick="setViewMode('${cat}','${mode}')" style="padding:7px 13px;border:none;border-radius:8px;font-size:.76rem;font-weight:700;cursor:pointer;background:${vm===mode?'#fff':'transparent'};color:${vm===mode?'#1E293B':'#64748B'};box-shadow:${vm===mode?'0 1px 3px rgba(0,0,0,.12)':'none'};white-space:nowrap">${ic} ${lbl}</button>`;
  return `<div style="display:flex;gap:2px;background:#F1F5F9;padding:3px;border-radius:10px;flex-shrink:0">${btn('lista','📋','Lista')}${btn('cuadricula','🔲','Cuadrícula')}</div>`;
}
// Columnas de la cuadrícula = unión de todos los requisitos presentes en los docs del roster,
// en orden de aparición (así se ven primero los del cargo/plataforma principal).
function cuadriculaCols(list){
  const seen=new Map();
  list.forEach(s=>s.docs.forEach(d=>{ if(!seen.has(d.t)) seen.set(d.t,d.o); }));
  return [...seen.entries()].map(([t,o])=>({t,o}));
}
function cuadriculaCell(s,col){
  const d=s.docs.find(x=>x.t===col.t);
  if(!d) return `<td style="color:#cbd5e1;font-size:.72rem;background:#fbfbfb">—</td>`;
  const st=docStatus(d);
  const ICONS={ok:'✅',porvenc:'⏰',venc:'⛔',falta:'✕'};
  const COLORS={ok:'#166534',porvenc:'#92400e',venc:'#b91c1c',falta:'#94a3b8'};
  const BG={ok:'#f0fdf4',porvenc:'#fef9c3',venc:'#fef2f2',falta:'#fafafa'};
  const fecha=d.vence?`<div style="font-size:.6rem;color:${COLORS[st]};margin-top:1px;white-space:nowrap">${d.vence}</div>`:'';
  return `<td style="background:${BG[st]};cursor:default" title="${col.t} — ${st==='ok'?'Al día':st==='porvenc'?'Por vencer':st==='venc'?'Vencido':'Falta'}"><span style="font-size:.84rem;color:${COLORS[st]}">${ICONS[st]}</span>${fecha}</td>`;
}
function cuadriculaRows(list,cols,cat,cid){
  return list.map(s=>{
    const nameCell = cat==='personal'
      ? `<td><div style="display:flex;align-items:center;gap:8px"><div style="width:26px;height:26px;border-radius:50%;background:${s.color};display:grid;place-items:center;font-size:.62rem;font-weight:700;color:#fff;flex-shrink:0">${s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('')}</div><div><span class="ct-link" style="font-size:.78rem" onclick="openSubject('${cid}','${cat}','${s.id}')">${s.nombre}</span><div class="sub" style="font-size:.66rem">${s.cargo||''}</div></div></div></td>`
      : `<td><span class="ct-link" style="font-size:.78rem" onclick="openSubject('${cid}','${cat}','${s.id}')">${s.nombre||s.rut}</span><div class="sub" style="font-size:.66rem">${s.rut||''}</div></td>`;
    return `<tr>${nameCell}${cols.map(c=>cuadriculaCell(s,c)).join('')}</tr>`;
  }).join('');
}
function cuadriculaView(list,cat,p){
  if(!list.length) return `<div style="padding:36px 20px;text-align:center;color:var(--gris);font-size:.85rem;background:#fff;border:1px solid var(--dline);border-radius:14px">Sin ${cat==='personal'?'personal':'equipos'} registrados en este contrato.</div>`;
  const cols=cuadriculaCols(list);
  const headCells=cols.map(c=>`<th style="width:98px;max-width:98px;white-space:normal;overflow-wrap:break-word;line-height:1.2;font-size:.62rem;font-weight:700;color:#334155;text-align:center;vertical-align:bottom;padding:8px 6px" title="${c.t}${c.o?' (obligatorio)':' (opcional)'}">${c.t}${c.o?' <span style="color:#b91c1c">*</span>':''}</th>`).join('');
  return `<div class="cuad-wrap">
    <table class="cuad-table">
      <thead><tr><th style="min-width:190px">${cat==='personal'?'Trabajador':'Equipo / Vehículo'}</th>${headCells}</tr></thead>
      <tbody>${cuadriculaRows(list,cols,cat,p.id)}</tbody>
    </table>
  </div>
  <div style="font-size:.7rem;color:var(--gris);margin-top:10px">✅ Al día &nbsp; ⏰ Por vencer &nbsp; ⛔ Vencido &nbsp; ✕ Falta &nbsp; — No aplica &nbsp;·&nbsp; <span style="color:#b91c1c">*</span> obligatorio &nbsp;·&nbsp; ${cols.length} requisitos · ${list.length} ${cat==='personal'?'personas':'equipos'}</div>`;
}

/* === CONTRACT DETAIL (viewCats) === */
function ctNumero(id){ return 'CT-'+id.slice(0,8).toUpperCase(); }

// Logos reales de las plataformas — se matchean por nombre (contiene) contra el archivo de logo
// correspondiente. Si el logo no carga (o la plataforma no tiene uno cargado, ej. custom o
// específica de una sola faena como INTELICONTROL/SISMIN), platImgErr() cae al badge de texto.
const PLATFORM_LOGOS=[
  {m:'SIGA',           f:'assets/platforms/plat_siga.png'},
  {m:'DIRECTIC',       f:'assets/platforms/plat_directic.png'},
  {m:'SGES',           f:'assets/platforms/plat_sges.png'},
  {m:'ACADEMIA',       f:'assets/platforms/plat_academia.png'},
  {m:'EMSIPOR',        f:'assets/platforms/plat_emsipor.png'},
  {m:'WEBCONTROL',     f:'assets/platforms/plat_webcontrol.png'},
  {m:'METACONTRATAS',  f:'assets/platforms/plat_metacontratas.png'},
  {m:'META CONTRATAS', f:'assets/platforms/plat_metacontratas.png'},
  {m:'SUCAL',          f:'assets/platforms/plat_sucal.png'},
];
function logoForPlatform(nom){
  const up=(nom||'').toUpperCase();
  const hit=PLATFORM_LOGOS.find(x=>up.includes(x.m));
  return hit?hit.f:null;
}
function platImgErr(img){
  const box=img.parentElement;
  box.outerHTML=`<div style="width:52px;height:32px;background:${img.dataset.color};border-radius:6px;display:flex;align-items:center;justify-content:center;padding:4px;font-size:.65rem;font-weight:900;color:#1E293B;text-align:center;line-height:1.1">${img.dataset.short}</div>`;
}
function platformCards(p){
  const roster=rosterContrato(p.id);
  const conductores=roster.filter(s=>s.esConductor);
  const fid=p.faenaObj.id;
  const theme=mandanteTheme(p.faenaObj);
  const base=platformsOf(p.id,fid);
  // Enrich with live user counts
  const PLATFORMS=base.map(pl=>({
    ...pl,
    users: pl.nom==='EMSIPOR'||pl.nom.includes('LIM') ? conductores.length
          : pl.est==='sin acceso' ? 0
          : pl.est==='solicitada' ? Math.ceil(roster.length*0.4)||3
          : roster.length,
  }));
  const estDot={activa:'#22c55e',solicitada:'#f59e0b','sin acceso':'#ef4444'};
  return `<div style="background:#fff;border:1px solid var(--linea);border-top:3px solid ${theme.ph};border-radius:16px;padding:18px 22px;margin-bottom:22px">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <div>
        <span style="font-size:.88rem;font-weight:700;color:${theme.tx}">Plataformas — ${p.faenaObj.emp}</span>
        <div style="font-size:.75rem;color:var(--gris);margin-top:2px">Plataformas requeridas para acreditar en <strong>${p.faenaObj.n}</strong>, con sus propios requisitos por plataforma.</div>
      </div>
      <button class="btn-primary" style="font-size:.75rem;background:${theme.ph}" onclick="openAddPlataforma('${p.id}')">+ Agregar plataforma</button>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:0;border:1px solid var(--linea);border-radius:12px;overflow:hidden">
      ${PLATFORMS.map((pl,i)=>{ const us=platformUsers(p.id,pl.key); const logo=logoForPlatform(pl.nom);
      const badge = logo
        ? `<div style="width:64px;height:34px;background:#fff;border:1px solid var(--linea);border-radius:6px;display:flex;align-items:center;justify-content:center;padding:3px 5px"><img src="${logo}" alt="${pl.nom}" data-color="${pl.color}" data-short="${pl.nom.split(' ')[0]}" style="max-width:100%;max-height:100%;object-fit:contain" onerror="platImgErr(this)"></div>`
        : `<div style="width:52px;height:32px;background:${pl.color};border-radius:6px;display:flex;align-items:center;justify-content:center;padding:4px;font-size:.65rem;font-weight:900;color:#1E293B;text-align:center;line-height:1.1">${pl.nom.split(' ')[0]}</div>`;
      return `<div style="flex:1;min-width:180px;padding:14px 16px;border-right:${i<PLATFORMS.length-1?'1px solid var(--linea)':'none'};background:#fff">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          ${badge}
          <span style="display:flex;align-items:center;gap:4px;font-size:.68rem;font-weight:700;color:${pl.estC};background:${pl.estBg};padding:2px 7px;border-radius:8px"><span style="width:6px;height:6px;background:${estDot[pl.est]};border-radius:50%;display:inline-block"></span>${pl.est.charAt(0).toUpperCase()+pl.est.slice(1)}</span>
        </div>
        <div style="font-size:.8rem;font-weight:700;color:var(--txt)">${pl.nom}${pl.custom?' <span style="color:#5b21b6;font-size:.65rem">(custom)</span>':''}</div>
        <div style="font-size:.68rem;color:var(--gris);margin-top:1px">${pl.desc}</div>
        ${pl.url&&pl.url!=='#'?`<a href="${pl.url}" target="_blank" rel="noopener" style="font-size:.67rem;color:#3D62F5;text-decoration:none;margin-top:2px;display:block;opacity:.8" title="Abrir ${pl.nom}">${pl.url.replace('https://','')}</a>`:''}
        <div style="font-size:.72rem;color:var(--gris);margin-top:6px">Usuarios activos</div>
        <div style="font-size:1.15rem;font-weight:800;color:var(--azul)">${pl.users}</div>
        <div style="font-size:.68rem;color:${pl.estC};margin-top:4px">${pl.nota}</div>
        <div style="font-size:.68rem;color:${us.length?'var(--cyan-d)':'var(--gris)'};margin-top:4px">${us.length?us.length+' cuenta'+(us.length===1?'':'s')+' registrada'+(us.length===1?'':'s'):'Sin cuentas registradas'}</div>
        <div style="margin-top:8px"><span class="linkbtn" style="font-size:.72rem" onclick="openPlataformaUsuarios('${p.id}','${pl.key}')">Gestionar usuarios →</span></div>
      </div>`;}).join('')}
    </div>
  </div>`;
}

/* =================== PLATAFORMAS POR CONTRATO (requisitos custom) =================== */
let CUSTOM_PLATFORMS={}; // {contratoId: [{key,nom,desc,url,color,est,estC,estBg,nota,custom:true}]}
let PLATFORM_REQS={};    // {`${contratoId}::${platKey}`: {personal:[{id,t,o}], equipo:[{id,t,o}]}}
let PLATFORM_USERS={};   // {`${contratoId}::${platKey}`: [{id,nombre,usuario,pass}]} — credenciales de acceso a cada plataforma
function platformUserKey(cid,key){ return cid+'::'+key; }
function platformUsers(cid,key){
  const k=platformUserKey(cid,key);
  if(!PLATFORM_USERS[k]) PLATFORM_USERS[k]=[];
  return PLATFORM_USERS[k];
}
function openPlataformaUsuarios(cid,key){
  const p=getContrato(cid);
  const all=platformsOf(cid,p.faenaObj.id);
  const pl=all.find(x=>x.key===key); if(!pl){ toast('Plataforma no encontrada'); return; }
  const users=platformUsers(cid,key);
  const rows=users.length?users.map(u=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--linea)">
      <div><div style="font-size:.83rem;font-weight:600;color:var(--txt)">${u.nombre||'—'}</div><div style="font-size:.74rem;color:var(--gris)">👤 ${u.usuario} &nbsp;·&nbsp; 🔑 <span style="font-family:monospace">${u.pass}</span></div></div>
      <span class="act-ico" style="width:24px;height:24px;font-size:.7rem" title="Eliminar" onclick="removePlatformUser('${cid}','${key}','${u.id}')">✕</span>
    </div>`).join(''):`<div style="font-size:.78rem;color:var(--gris);padding:8px 0">Sin usuarios registrados aún.</div>`;
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box" style="max-width:520px">
    <h3>${pl.nom} — Usuarios</h3><div class="sub">Credenciales de acceso a ${pl.nom} para el contrato <b>${p.nombre}</b> (${p.faenaObj.n}).</div>
    <div>${rows}</div>
    <label>Nombre</label><input id="m-puser-nombre" placeholder="Ej: Carolina Pérez">
    <div style="display:flex;gap:8px">
      <div style="flex:1"><label>Usuario</label><input id="m-puser-usuario" placeholder="c.perez"></div>
      <div style="flex:1"><label>Contraseña</label><input id="m-puser-pass" placeholder="••••••••"></div>
    </div>
    <div class="row"><button class="cancelbtn" onclick="closeModal()">Cerrar</button>
    <button class="btn-orange" style="color:#fff" onclick="addPlatformUser('${cid}','${key}')">+ Agregar usuario</button></div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}
function addPlatformUser(cid,key){
  const nombre=$('#m-puser-nombre').value.trim();
  const usuario=$('#m-puser-usuario').value.trim();
  const pass=$('#m-puser-pass').value.trim();
  if(!usuario||!pass){ toast('Ingresa usuario y contraseña'); return; }
  const users=platformUsers(cid,key);
  users.push({id:'pu'+Date.now(), nombre:nombre||usuario, usuario, pass});
  persistState();
  toast('✓ Usuario agregado');
  openPlataformaUsuarios(cid,key);
}
function removePlatformUser(cid,key,id){
  const users=platformUsers(cid,key);
  const idx=users.findIndex(u=>u.id===id);
  if(idx>-1) users.splice(idx,1);
  persistState();
  openPlataformaUsuarios(cid,key);
}
function platformsOf(cid,fid){
  // Si el contrato ya tiene plataformas propias asignadas, esas son las únicas que se muestran
  // (reemplazan el listado genérico de la faena). Si no tiene ninguna, se usa el listado base.
  const custom=CUSTOM_PLATFORMS[cid]||[];
  if(custom.length) return custom;
  return (FAENA_PLATFORMS[fid]||FAENA_PLATFORMS['flp']).map(pl=>({...pl,key:pl.key||pl.nom}));
}
function platformReqKey(cid,key){ return cid+'::'+key; }
function platformReqs(cid,key){
  const k=platformReqKey(cid,key);
  if(!PLATFORM_REQS[k]) PLATFORM_REQS[k]={personal:[],equipo:[],empresa:[]};
  if(!PLATFORM_REQS[k].empresa) PLATFORM_REQS[k].empresa=[];
  return PLATFORM_REQS[k];
}
// Plataforma "principal" de un contrato: la primera plataforma custom asignada,
// si no hay ninguna cae al primer sistema activo de la faena, y si no hay nada usa SIGA.
function contratoPlat(cid){
  const custom=CUSTOM_PLATFORMS[cid];
  if(custom && custom.length) return custom[0].nom;
  const ct=CONTRATOS.find(c=>c.id===cid);
  if(ct){
    const base=FAENA_PLATFORMS[ct.faena];
    if(base){ const act=base.find(p=>p.est==='activa'); if(act) return act.nom; }
  }
  return 'SIGA';
}

/* =================== REQUISITOS POR CONTRATO (ligados a plataforma / arranque / otro) =================== */
// Todo requisito de un contrato queda ligado a: una plataforma real del contrato, la Carpeta de
// Arranque, o "Otro" (manual, sin vínculo específico). Se reutiliza el mismo store PLATFORM_REQS
// (cid::vinculoKey) que ya usan las tarjetas de plataforma, así ambas vistas quedan sincronizadas.
function vinculosDeContrato(cid,fid){
  const plats=platformsOf(cid,fid).map(p=>({key:p.key, nom:p.nom, tipo:'plataforma', color:p.color||'#e0f2fe', tc:'#1E293B'}));
  return [...plats,
    {key:'arranque', nom:'Carpeta de Arranque', tipo:'arranque', color:'#fef3c7', tc:'#92400e'},
    {key:'otro', nom:'Otro', tipo:'otro', color:'#f1f5f9', tc:'#475569'}];
}
function vinculoKeyForPlat(cid,fid,platNom){
  const v=vinculosDeContrato(cid,fid).find(x=>x.nom===platNom);
  return v?v.key:'otro';
}
// Requisitos "base" que ACREDITTIA ya trae mapeados para la faena (plantillas REQ_*),
// agrupados bajo el vínculo de la plataforma principal del contrato.
function baseReqsFor(cid,fid){
  const kPrincipal=vinculoKeyForPlat(cid,fid,contratoPlat(cid));
  const out={};
  const push=(k,amb,arr)=>{ if(!out[k]) out[k]={personal:[],equipo:[],empresa:[]}; out[k][amb].push(...arr); };
  push(kPrincipal,'personal',reqTemplate('personal',cid));
  push(kPrincipal,'equipo',reqTemplate('equipo',cid));
  push(kPrincipal,'empresa',reqTemplate('empresa',cid));
  const emsiVinc=vinculosDeContrato(cid,fid).find(v=>v.nom==='EMSIPOR');
  if(emsiVinc) push(emsiVinc.key,'personal',REQ_EMSIPOR);
  return out;
}
function projTabRequisitosContrato(p){
  const cid=p.id, fid=p.faenaObj.id;
  const vinculos=vinculosDeContrato(cid,fid);
  const base=baseReqsFor(cid,fid);
  const cargos=[...new Set(personal.filter(s=>s.contrato===cid).map(s=>s.cargo).filter(Boolean))];
  let totalBase=0, totalCustom=0;
  vinculos.forEach(v=>{
    const b=base[v.key]||{personal:[],equipo:[],empresa:[]};
    totalBase+=b.personal.length+b.equipo.length+b.empresa.length;
    const c=platformReqs(cid,v.key);
    totalCustom+=c.personal.length+c.equipo.length+c.empresa.length;
  });
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">📡</div><div><div class="kt">Vínculos disponibles</div><div class="kn">${vinculos.length}</div><div class="ks">plataformas + arranque + otro</div></div></div>
    <div class="dkpi5"><div class="ic5">📚</div><div><div class="kt">Requisitos base ACREDITTIA</div><div class="kn">${totalBase}</div><div class="ks">ya mapeados para esta faena</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(91,33,182,.15)">✏️</div><div><div class="kt">Requisitos personalizados</div><div class="kn">${totalCustom}</div><div class="ks">agregados por ti</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">🪪</div><div><div class="kt">Cargos en este contrato</div><div class="kn">${cargos.length}</div><div class="ks">puedes exigir por cargo</div></div></div>
  </div>`;
  const rowsFor=(arr,ambito,cid,vkey,isBase)=>arr.map(r=>`
    <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--linea)">
      <div>
        <span style="font-size:.83rem;color:var(--txt)">${r.t}</span>
        ${r.cargo?`<span class="chip" style="background:#ede9fe;color:#5b21b6;font-size:.6rem;margin-left:6px">🪪 ${r.cargo}</span>`:(ambito==='personal'?`<span class="chip" style="background:#f1f5f9;color:#64748b;font-size:.6rem;margin-left:6px">Todos los cargos</span>`:'')}
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <span class="chip ${r.o?'vencido':'inactivo'}" style="font-size:.62rem">${r.o?'Obligatorio':'Opcional'}</span>
        ${isBase?`<span class="chip" style="background:#dbeafe;color:#1e40af;font-size:.6rem">Base ACREDITTIA</span>`:`<span class="act-ico" style="width:24px;height:24px;font-size:.7rem" title="Eliminar" onclick="removeContratoReq('${cid}','${vkey}','${ambito}','${r.id}')">✕</span>`}
      </div>
    </div>`).join('');
  const cards=vinculos.map(v=>{
    const b=base[v.key]||{personal:[],equipo:[],empresa:[]};
    const c=platformReqs(cid,v.key);
    const empresaRows=rowsFor(b.empresa,'empresa',cid,v.key,true)+rowsFor(c.empresa,'empresa',cid,v.key,false);
    const personalRows=rowsFor(b.personal,'personal',cid,v.key,true)+rowsFor(c.personal,'personal',cid,v.key,false);
    const equipoRows=rowsFor(b.equipo,'equipo',cid,v.key,true)+rowsFor(c.equipo,'equipo',cid,v.key,false);
    const tot=b.personal.length+b.equipo.length+b.empresa.length+c.personal.length+c.equipo.length+c.empresa.length;
    const arranqueBox = v.tipo!=='arranque' ? '' : `
      <div id="arranque-upload-${cid}" style="border:2px dashed #f59e0b;border-radius:12px;padding:16px;text-align:center;background:#fffbeb;margin:10px 0 16px;cursor:pointer" onclick="document.getElementById('arranque-file-${cid}').click()">
        <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:4px;flex-wrap:wrap">
          <span style="font-size:1.15rem">📤</span>
          <span style="font-size:.85rem;font-weight:700;color:#92400e">Subir Excel o documento de Carpeta de Arranque</span>
          <span style="font-size:.65rem;background:#fde68a;color:#78350f;padding:2px 7px;border-radius:6px;font-weight:700">IA AUTOMÁTICO</span>
        </div>
        <div style="font-size:.78rem;color:#92400e">Sube el checklist de arranque (.xlsx, .csv, .pdf) y ACREDITTIA detecta y deja definidos los requisitos por ti, en Empresa, Personal y Equipos.</div>
        <input type="file" accept=".xlsx,.xls,.csv,.pdf,.doc,.docx" style="display:none" id="arranque-file-${cid}" onchange="arranqueUploadHandle('${cid}',this)">
      </div>`;
    return `<div class="wcard" style="margin-bottom:16px">
      <div class="ph">
        <span style="background:${v.color};color:${v.tc};font-size:.78rem;font-weight:700;padding:6px 14px;border-radius:8px">${v.nom}</span>
        <span style="font-size:.78rem;color:var(--gris)">${tot} requisito${tot===1?'':'s'}</span>
      </div>
      ${arranqueBox}
      <div style="font-size:.75rem;font-weight:700;color:var(--azul);margin:8px 0 2px;display:flex;justify-content:space-between;align-items:center">🏢 Empresa <button class="btn-outline" style="padding:5px 10px;font-size:.7rem" onclick="openAddContratoReq('${cid}','${v.key}','empresa')">+ Agregar</button></div>
      ${empresaRows||'<div style="font-size:.78rem;color:var(--gris);padding:6px 0">Sin requisitos.</div>'}
      <div style="font-size:.75rem;font-weight:700;color:var(--azul);margin:10px 0 2px;display:flex;justify-content:space-between;align-items:center">👤 Personal <button class="btn-outline" style="padding:5px 10px;font-size:.7rem" onclick="openAddContratoReq('${cid}','${v.key}','personal')">+ Agregar</button></div>
      ${personalRows||'<div style="font-size:.78rem;color:var(--gris);padding:6px 0">Sin requisitos.</div>'}
      <div style="font-size:.75rem;font-weight:700;color:var(--azul);margin:10px 0 2px;display:flex;justify-content:space-between;align-items:center">🚛 Equipos <button class="btn-outline" style="padding:5px 10px;font-size:.7rem" onclick="openAddContratoReq('${cid}','${v.key}','equipo')">+ Agregar</button></div>
      ${equipoRows||'<div style="font-size:.78rem;color:var(--gris);padding:6px 0">Sin requisitos.</div>'}
    </div>`;
  }).join('');
  return `<div class="view-head" style="margin-bottom:16px">
    <div><h2 style="font-size:1.2rem;margin:0 0 4px">Requisitos del contrato</h2><p style="margin:0">Cada requisito queda ligado a una plataforma, a la Carpeta de Arranque, o marcado como Otro — y puede exigirse a todos los cargos o solo a uno.</p></div>
  </div>
  ${kpis}
  ${cards}`;
}
function openAddContratoReq(cid,vkey,ambito){
  const p=getContrato(cid);
  const v=vinculosDeContrato(cid,p.faenaObj.id).find(x=>x.key===vkey);
  const cargos=[...new Set(personal.filter(s=>s.contrato===cid).map(s=>s.cargo).filter(Boolean))];
  const cargoField= ambito==='personal' ? `<label>Cargo</label><select id="m-creq-cargo"><option value="">Todos los cargos</option>${cargos.map(c=>`<option value="${c}">${c}</option>`).join('')}</select>` : '';
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box">
    <h3>Agregar requisito</h3><div class="sub">Vínculo: <b>${v?v.nom:vkey}</b> — ${ambito==='personal'?'Personal':ambito==='empresa'?'Empresa':'Equipos'} · Contrato <b>${p.nombre}</b></div>
    <label>Nombre del requisito *</label><input id="m-creq-nombre" placeholder="Ej: Certificado de inducción">
    ${cargoField}
    <label>Exigencia</label><select id="m-creq-o"><option value="1">Obligatorio</option><option value="0">Opcional</option></select>
    <div class="row"><button class="cancelbtn" onclick="closeModal()">Cancelar</button>
    <button class="btn-orange" style="color:#fff" onclick="confirmAddContratoReq('${cid}','${vkey}','${ambito}')">Agregar →</button></div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}
function confirmAddContratoReq(cid,vkey,ambito){
  const t=$('#m-creq-nombre').value.trim();
  if(!t){ toast('Ingresa el nombre del requisito'); return; }
  const o=$('#m-creq-o').value==='1';
  const cargoEl=$('#m-creq-cargo');
  const cargo=cargoEl?cargoEl.value:'';
  const reqs=platformReqs(cid,vkey);
  reqs[ambito].push({id:'cr'+Date.now(), t, o, cargo});
  persistState();
  closeModal();
  toast('✓ Requisito agregado');
  reRender();
}
function removeContratoReq(cid,vkey,ambito,id){
  const reqs=platformReqs(cid,vkey);
  reqs[ambito]=reqs[ambito].filter(r=>r.id!==id);
  persistState();
  reRender();
}

function openAddPlataforma(cid){
  const p=getContrato(cid);
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box">
    <h3>Agregar plataforma</h3><div class="sub">Se asociará al contrato <b>${p.nombre}</b> (${p.faenaObj.n}). Luego podrás agregar los requisitos que esa plataforma exige, tanto para personal como para equipos.</div>
    <label>Nombre de la plataforma *</label><input id="m-plat-nombre" placeholder="Ej: SICEP, Portal Contratistas...">
    <label>Descripción</label><input id="m-plat-desc" placeholder="Ej: Sistema de control de acceso de la faena">
    <label>URL (opcional)</label><input id="m-plat-url" placeholder="https://...">
    <div class="row"><button class="cancelbtn" onclick="closeModal()">Cancelar</button>
    <button class="btn-orange" style="color:#fff" onclick="confirmAddPlataforma('${cid}')">Crear plataforma →</button></div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}
function confirmAddPlataforma(cid){
  const nombre=$('#m-plat-nombre').value.trim();
  if(!nombre){ toast('Ingresa el nombre de la plataforma'); return; }
  const desc=$('#m-plat-desc').value.trim()||'Plataforma agregada manualmente';
  const url=$('#m-plat-url').value.trim()||'#';
  const key='custom_'+Date.now();
  const colors=['#e0f2fe','#fff7ed','#f3e8ff','#dcfce7','#fee2e2'];
  const pl={key,nom:nombre,desc,url,color:colors[Math.floor(Math.random()*colors.length)],est:'activa',estC:'#15803d',estBg:'#dcfce7',nota:'Agregada manualmente',custom:true};
  if(!CUSTOM_PLATFORMS[cid]) CUSTOM_PLATFORMS[cid]=[];
  CUSTOM_PLATFORMS[cid].push(pl);
  persistState();
  toast('✓ Plataforma "'+nombre+'" creada');
  openPlataformaDetail(cid,key);
}
function openPlataformaDetail(cid,key){
  const p=getContrato(cid);
  const all=platformsOf(cid,p.faenaObj.id);
  const pl=all.find(x=>x.key===key); if(!pl){ toast('Plataforma no encontrada'); return; }
  const reqs=platformReqs(cid,key);
  const renderList=(arr,cat)=> arr.length? arr.map(r=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--linea)">
      <span style="font-size:.83rem;color:var(--txt)">${r.t}</span>
      <div style="display:flex;align-items:center;gap:8px">
        <span class="chip ${r.o?'vencido':'inactivo'}" style="font-size:.62rem">${r.o?'Obligatorio':'Opcional'}</span>
        <span class="act-ico" style="width:24px;height:24px;font-size:.7rem" title="Eliminar" onclick="removePlatformReq('${cid}','${key}','${cat}','${r.id}')">✕</span>
      </div>
    </div>`).join('') : `<div style="font-size:.78rem;color:var(--gris);padding:8px 0">Sin requisitos agregados aún.</div>`;
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box" style="max-width:560px">
    <h3>${pl.nom}</h3><div class="sub">${pl.desc}${pl.custom?' · <span style="color:#5b21b6">Plataforma personalizada</span>':''} — Contrato <b>${p.nombre}</b> (${p.faenaObj.n})</div>

    <div style="margin:16px 0 6px;font-size:.8rem;font-weight:700;color:var(--azul)">👤 Requisitos — Personal</div>
    <div>${renderList(reqs.personal,'personal')}</div>
    <div style="display:flex;gap:8px;margin-top:10px">
      <input id="m-preq-personal" placeholder="Ej: Certificado de inducción" style="flex:1">
      <select id="m-preq-personal-o" style="width:auto"><option value="1">Obligatorio</option><option value="0">Opcional</option></select>
      <button class="btn-outline" style="font-size:.78rem" onclick="addPlatformReq('${cid}','${key}','personal')">+ Agregar</button>
    </div>

    <div style="margin:20px 0 6px;font-size:.8rem;font-weight:700;color:var(--azul)">🚛 Requisitos — Equipos</div>
    <div>${renderList(reqs.equipo,'equipo')}</div>
    <div style="display:flex;gap:8px;margin-top:10px">
      <input id="m-preq-equipo" placeholder="Ej: Certificado GPS" style="flex:1">
      <select id="m-preq-equipo-o" style="width:auto"><option value="1">Obligatorio</option><option value="0">Opcional</option></select>
      <button class="btn-outline" style="font-size:.78rem" onclick="addPlatformReq('${cid}','${key}','equipo')">+ Agregar</button>
    </div>

    <div style="text-align:center;margin-top:14px"><span class="linkbtn" style="font-size:.76rem" onclick="closeModal();setProjTab('requisitosc')">Ver todos los requisitos del contrato →</span></div>
    <div class="row" style="margin-top:14px"><button class="cancelbtn" onclick="closeModal()">Cerrar</button></div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}
function addPlatformReq(cid,key,cat){
  const inp=$('#m-preq-'+cat); const osel=$('#m-preq-'+cat+'-o');
  const t=inp.value.trim(); if(!t){ toast('Ingresa el nombre del requisito'); return; }
  const o=osel.value==='1';
  const reqs=platformReqs(cid,key);
  reqs[cat].push({id:'pr'+Date.now(),t,o});
  persistState();
  toast('✓ Requisito agregado a '+cat);
  openPlataformaDetail(cid,key);
}
function removePlatformReq(cid,key,cat,id){
  const reqs=platformReqs(cid,key);
  reqs[cat]=reqs[cat].filter(r=>r.id!==id);
  persistState();
  openPlataformaDetail(cid,key);
}
function persistState(){
  if(currentCompanyId==='demo') saveDemoState();
  else if(currentCompanyId && currentCompanyId!=='tiex') saveCompanyData();
}

function viewCats(){
  const p=nav.proj, f=p.faenaObj;
  const dc=contratoDocCounts(p.id);
  const pct=dc.tot?Math.round(dc.ok/dc.tot*100):0;
  const cs=contratoStats(p.id);
  const vigente=pct>=70;

  // Tema visual del contrato — heredado de los colores de marca del mandante, así cada
  // contrato se siente distinto según a quién le estás acreditando (AMSA azul, Lundin ámbar,
  // Codelco rojo, Energía celeste, etc).
  const theme = mandanteTheme(f);

  const TABS=[['resumen','Resumen'],['documentos','Documentos'],['empresa','🏢 Empresa'],['personal','Personal'],['equipos','Vehículos / Equipos'],['licenciainterna','🪪 Licencia Interna'],['alertasIA','Alertas IA'],['requisitosc','📐 Requisitos'],['historial','Historial']];
  const tabsHtml=`<div style="display:flex;gap:0;border-bottom:2px solid var(--linea);margin-bottom:22px;background:#fff;border-radius:16px 16px 0 0;overflow:hidden;border:1px solid var(--linea)">
    ${TABS.map(t=>`<div style="padding:13px 20px;font-size:.83rem;font-weight:600;cursor:pointer;border-bottom:3px solid ${projTab===t[0]?theme.ph:'transparent'};color:${projTab===t[0]?theme.ph:'var(--gris)'};white-space:nowrap;background:#fff;transition:.15s" onclick="setProjTab('${t[0]}')">${t[1]}</div>`).join('')}
  </div>`;

  const ctNum=ctNumero(p.id);
  return `<div style="max-width:1200px">
    <!-- breadcrumb -->
    <div style="display:flex;align-items:center;gap:6px;font-size:.8rem;color:var(--gris);margin-bottom:16px">
      <span class="linkbtn" onclick="navTo('contratos')" style="font-size:.8rem">Contratos</span>
      <span>›</span><span class="linkbtn" onclick="navTo('contratos')" style="font-size:.8rem">Detalle del contrato</span>
    </div>
    <!-- AMBIENTE DEL MANDANTE — fondo/textura con los colores de marca de ${f.emp} -->
    <div style="position:relative;overflow:hidden;background:linear-gradient(135deg,${theme.bg} 0%,#fff 62%);border:1px solid ${theme.ph}30;border-top:4px solid ${theme.ph};border-radius:18px;padding:20px 24px 18px;margin-bottom:22px">
      <div style="position:absolute;top:-70px;right:-50px;width:230px;height:230px;border-radius:50%;background:${theme.ph};opacity:.12;pointer-events:none"></div>
      <div style="position:absolute;bottom:-90px;right:110px;width:170px;height:170px;border-radius:50%;background:${theme.ph};opacity:.08;pointer-events:none"></div>
      <!-- header row -->
      <div style="position:relative;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px">
        <div style="display:flex;align-items:center;gap:14px">
          <h2 style="color:#0F172A;font-size:1.45rem;margin:0">Contrato ${ctNum}</h2>
          <span class="chip ${vigente?'activo':'por-vencer'}" style="font-size:.78rem">${vigente?'Vigente':'En evaluación'}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <button class="btn-outline" onclick="toast('Descargando reporte — demo')"><span style="font-size:.9rem">↓</span> Descargar reporte</button>
          <button class="btn-primary" style="background:${theme.ph}" onclick="toast('Editar contrato — demo')">✎ Editar contrato</button>
          <button class="btn-outline" style="padding:9px 10px">⋮</button>
        </div>
      </div>
      <!-- mandante logo + faena -->
      <div style="position:relative;display:flex;align-items:center;gap:12px">
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:6px 12px;display:flex;align-items:center;height:40px;box-shadow:0 2px 8px rgba(0,0,0,.04)">
          <img src="${f.logo||'assets/brand/logo_amsa.png'}" style="max-height:26px;max-width:110px;object-fit:contain" onerror="this.style.display='none';this.insertAdjacentHTML('afterend','<span style=&quot;font-size:.78rem;font-weight:700;color:${theme.tx}&quot;>${f.emp}</span>')">
        </div>
        <span style="color:${theme.tx};font-size:.88rem;font-weight:600">${f.n} · ${f.emp}</span>
      </div>
    </div>
    <!-- platforms -->
    ${platformCards(p)}
    <!-- tabs -->
    ${tabsHtml}
    <!-- tab content -->
    <div>${projTabContent(p,f)}</div>
    <!-- bottom back link -->
    <div style="margin-top:28px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--dline);padding-top:16px">
      <span class="linkbtn" style="font-size:.82rem" onclick="navTo('contratos')">← Volver al listado de contratos</span>
      <span style="font-size:.75rem;color:var(--dmut)">Creado el 01/01/2024 por ${currentCompanyName||'Administrador'}</span>
    </div>
  </div>`;
}

function projTabContent(p,f){
  if(projTab==='personal') return projTabPersonal(p);
  if(projTab==='equipos') return projTabEquipos(p);
  if(projTab==='documentos') return projTabDocumentos(p);
  if(projTab==='requisitosc') return projTabRequisitosContrato(p);
  if(projTab==='alertasIA') return projTabAlertasIA(p);
  if(projTab==='historial') return projTabHistorial(p);
  if(projTab==='empresa') return projTabEmpresa(p);
  if(projTab==='licenciainterna') return projTabLicenciaInterna(p);
  // RESUMEN (default)
  return projTabResumen(p,f);
}

function projTabEmpresa(p){
  const docs=getEmpresaDocs(p.id);
  const okN=docs.filter(d=>docStatus(d)==='ok').length;
  const pct=Math.round(okN/docs.length*100);
  let lines='';
  docs.forEach(d=>{const ds=docStatus(d);
    if(ds==='venc') lines+=`<div class="line crit"><span class="i">⛔</span><div><b>${d.t}</b> venció el ${fmt(d.vence)}. Renueva el documento.</div></div>`;
    else if(ds==='porvenc') lines+=`<div class="line warn"><span class="i">⏰</span><div><b>${d.t}</b> vence en ${diasPara(d.vence)} días (${fmt(d.vence)}).</div></div>`;
  });
  const faltan=docs.filter(d=>docStatus(d)==='falta'&&d.o);
  if(faltan.length) lines+=`<div class="line"><span class="i">📋</span><div>Faltan <b>${faltan.length} documentos obligatorios</b>: ${faltan.map(d=>d.t).join(', ')}.</div></div>`;
  if(!lines) lines=`<div class="line good"><span class="i">✅</span><div>La documentación de empresa está al día. Contrato en condiciones de acreditar.</div></div>`;
  const barColor=pct>=80?'#16a34a':pct>=50?'#d97706':'#dc2626';
  return `<div style="max-width:900px">
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px">
      <div style="width:56px;height:56px;background:#dbeafe;border-radius:14px;display:grid;place-items:center;font-size:1.5rem">🏢</div>
      <div style="flex:1">
        <h3 style="font-size:1rem;color:#1E293B;margin:0 0 4px">Acreditación de Empresa — ${p.nombre}</h3>
        <div style="font-size:.82rem;color:#64748b">Tiex SpA · ${p.faenaObj.n} · ${p.faenaObj.emp}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:1.6rem;font-weight:900;color:${barColor}">${pct}%</div>
        <div style="font-size:.75rem;color:#64748b">${okN} de ${docs.length} al día</div>
      </div>
    </div>
    <div style="height:6px;background:#e2e8f0;border-radius:4px;margin-bottom:20px"><div style="width:${pct}%;height:100%;background:${barColor};border-radius:4px"></div></div>
    <div class="ai" style="margin-bottom:20px">
      <div class="aih"><div class="ab">IA</div><div><b>Diagnóstico de acreditación de empresa</b><small>Revisado contra el estándar ${p.faenaObj.n}</small></div></div>
      ${lines}
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <h3 style="font-size:.95rem;color:#1E293B">Documentos requeridos (${docs.length})</h3>
      <span style="font-size:.78rem;color:#64748b">${docs.filter(r=>r.o).length} obligatorios · ${docs.filter(r=>!r.o).length} opcionales</span>
    </div>
    ${docs.map((d,i)=>docRowEmpresa(p.id,d,i)).join('')}
  </div>`;
}

/* =========================================================
   LICENCIA INTERNA DE MINA (LIM) — tab EMSIPOR
   ========================================================= */
/* =================== REQUISITOS EN TERRENO (Reglamento de Tránsito MLP v.16) =================== */
const REQ_TERRENO_CONDUCTOR=[
  {ico:'🪪', t:'AIC vigente (tipo según zona)',        desc:'Autorización de Ingreso de Conductor activa y vigente. El tipo determina la zona de acceso: General (hasta garita mina), Mina (rajo y túneles), Escolta, o Carga Esporádica.', nivel:'critico'},
  {ico:'📱', t:'Código QR al inicio de turno',         desc:'Escanear código QR en punto de control al inicio de cada turno. Obligatorio antes de operar cualquier equipo liviano dentro de la faena.', nivel:'critico'},
  {ico:'⏱',  t:'Máximo 12 horas continuas de conducción', desc:'El conductor no puede superar 12 horas continuas al volante. Superado este límite debe hacer pausa obligatoria antes de continuar.', nivel:'critico'},
  {ico:'🍺', t:'Control de fatiga y alcoholemia negativo', desc:'Declaración de estado de alerta y resultado negativo en alcohotest antes del turno. Valor cero tolerancia: 0,00 g/L.', nivel:'critico'},
  {ico:'📅', t:'Antigüedad de licencia ≥ 3 años',       desc:'El conductor debe tener mínimo 3 años de antigüedad en la clase de licencia correspondiente al tipo de vehículo que opera.', nivel:'importante'},
  {ico:'📋', t:'Sin infracciones graves vigentes',       desc:'No debe registrar 2 o más infracciones gravísimas ni 3 o más infracciones graves en los últimos 12 meses (según Hoja de Vida del Conductor).', nivel:'importante'},
  {ico:'🪖', t:'EPP obligatorio en operación',           desc:'Casco, chaleco reflectante, zapatos de seguridad y cinturón de seguridad de 3 puntas en todo momento dentro de la faena.', nivel:'importante'},
];

const REQ_TERRENO_EQUIPO=[
  {ico:'🏷',  t:'Sello IVM vigente y color correcto',   desc:'El Informe de Verificación Mecánica debe estar vigente. Color del sello indica zona habilitada: Verde = Mina, Amarillo = Chacay, Rojo = Puerto Punta Chungo.', nivel:'critico'},
  {ico:'📡', t:'GPS activo + integrado Multiplataforma MLP', desc:'El equipo debe tener GPS activo y conectado a la plataforma Multiplataforma MLP. Proveedores homologados: Wisetrack, MiFlota GPS, SafeTrack Systems.', nivel:'critico'},
  {ico:'✅', t:'Checklist diario pre-turno completado',  desc:'Registro físico o digital del checklist de pre-turno antes de iniciar operación. Incluye verificación de frenos, neumáticos, luces, fluidos y sistemas de seguridad.', nivel:'critico'},
  {ico:'🛞', t:'Cuñas (mínimo 2 operativas)',            desc:'El vehículo debe portar mínimo 2 cuñas de estacionamiento en buen estado. Obligatorio tenerlas disponibles durante toda la jornada.', nivel:'critico'},
  {ico:'🔲', t:'Láminas de seguridad adheridas',         desc:'Láminas de protección: 4 micrones en parabrisas y 7 micrones en vidrios laterales. Homologadas y en buen estado, sin burbujas ni cortes.', nivel:'importante'},
  {ico:'🔔', t:'Alarma marcha atrás + cámara de retroceso', desc:'Alarma sonora de marcha atrás y cámara de retroceso funcionando. Ambos sistemas obligatorios para todos los vehículos que operen en zona mina.', nivel:'importante'},
  {ico:'🔩', t:'Señalizador de torque en ruedas',        desc:'Sistema de indicador de torque (señalizador de apriete de pernos) instalado y visible en todas las ruedas. Conducir sin señalizador es infracción grave.', nivel:'importante'},
  {ico:'🛡',  t:'ABS + ESP + Airbag / SRS operativos',   desc:'Sistemas de seguridad activa (ABS, control de estabilidad ESP) y pasiva (airbag/SRS) en correcto funcionamiento. Sin excepciones para vehículos livianos.', nivel:'importante'},
  {ico:'💡', t:'Luces encendidas en todo momento',        desc:'Vehículos deben circular con luces bajas encendidas las 24 horas, incluso en horario diurno. Norma permanente dentro de la faena.', nivel:'importante'},
  {ico:'🏢', t:'Logos corporativos visibles',             desc:'El vehículo debe tener identificación corporativa (logos de empresa contratista) visible en puertas delanteras y parte trasera conforme al estándar MLP.', nivel:'informativo'},
  {ico:'🔧', t:'Mantención al día (taller calificado)',   desc:'Las mantenciones deben anticiparse al 50% del kilometraje indicado por el fabricante. Solo talleres calificados "A" por MLP. Buses >8 años y camiones de carga peligrosa >7 años requieren certificado de operatividad anual.', nivel:'informativo'},
];

const NIVEL_COLOR={critico:{bg:'#fee2e2',c:'#b91c1c',lbl:'Crítico'},importante:{bg:'#fef3c7',c:'#b45309',lbl:'Importante'},informativo:{bg:'#dbeafe',c:'#1d4ed8',lbl:'Informativo'}};

const EMSIPOR_REQ=[
  {t:'Solicitud AIC Mina',          plat:'SIGA',         platC:'#16a34a', platBg:'#dcfce7', tip:'Formulario de Autorización de Ingreso de Conductor. Se ingresa directamente en SIGA por el área de Acreditación.'},
  {t:'Fotografía Trabajador',        plat:'SIGA',         platC:'#16a34a', platBg:'#dcfce7', tip:'Foto tipo carnet reciente, fondo blanco, en formato JPG o PNG. Mínimo 300x300 px. Se adjunta en el perfil SIGA del trabajador.'},
  {t:'Licencia Municipal de Conducir',plat:'DIRECTIC',    platC:'#9a3412', platBg:'#ffedd5', tip:'Clase B, C1 o D según vehículo. Se sube escaneada en alta resolución (200+ DPI) al portal DIRECTIC de Antofagasta Minerals.'},
  {t:'Hoja de Vida del Conductor',   plat:'DIRECTIC',    platC:'#9a3412', platBg:'#ffedd5', tip:'Emitida por el Servicio de Registro Civil (SRCEI). Vigencia máxima 60 días desde emisión. Subir al portal DIRECTIC.'},
  {t:'Psicosensométrico Riguroso',   plat:'SIGA',         platC:'#16a34a', platBg:'#dcfce7', tip:'Centro autorizado Sernageomin. Incluye prueba de reflejos, visión periférica y psicomotricidad. Vigencia 2 años. Adjuntar en SIGA.'},
  {t:'Curso Manejo Defensivo y Alta Montaña', plat:'Academia MLP', platC:'#1d4ed8', platBg:'#dbeafe', tip:'Aprobación mínima 80%. El certificado se valida automáticamente si el curso fue tomado en Academia MLP.'},
  {t:'Examen Práctico Mina',         plat:'EMSIPOR',     platC:'#6d28d9', platBg:'#ede9fe', tip:'Evaluación de manejo en circuito minero y normas de tránsito interior. Puntaje mínimo 75/100. Resultado se registra directo en EMSIPOR.'},
  {t:'Anexo Faena',                  plat:'SIGA',         platC:'#16a34a', platBg:'#dcfce7', tip:'Documento de adhesión a las normas específicas de la faena Los Pelambres. Firmado por trabajador y representante legal.'},
  {t:'Anexo Mina',                   plat:'EMSIPOR',     platC:'#6d28d9', platBg:'#ede9fe', tip:'Documento que acredita el conocimiento de las normas de tránsito y señalética interior de la mina. Se envía en EMSIPOR post-examen.'},
];

/* Alertas ficticias que la IA puede detectar (se selecciona subset aleatorio) */
const IA_ALERTAS=[
  {nivel:'error',   msg:'Documento ilegible: sector inferior derecho borroso (resolución <72 DPI).'},
  {nivel:'error',   msg:'Firma del trabajador no encontrada en el documento.'},
  {nivel:'error',   msg:'Fecha de vencimiento ausente o ilegible.'},
  {nivel:'error',   msg:'RUT del trabajador no coincide con el registrado en el sistema.'},
  {nivel:'error',   msg:'Sello del organismo emisor no reconocido.'},
  {nivel:'warn',    msg:'La fecha de emisión está próxima a superar el límite de 60 días permitido.'},
  {nivel:'warn',    msg:'Nombre del trabajador difiere en un campo: "Pérez" vs "Perez" (sin tilde). Verificar.'},
  {nivel:'warn',    msg:'Formato de archivo no óptimo (.jpg en vez de .pdf). Se recomienda usar PDF para mayor fidelidad.'},
  {nivel:'warn',    msg:'Foto con fondo de color — el estándar SIGA exige fondo blanco.'},
  {nivel:'warn',    msg:'Clase de licencia "B" podría ser insuficiente para el equipo asignado. Verificar con supervisor.'},
  {nivel:'info',    msg:'Documento reconocido correctamente. Todos los campos validados por IA.'},
  {nivel:'info',    msg:'Código de barras y QR detectados y verificados contra base de datos SRCEI.'},
  {nivel:'info',    msg:'Resolución de imagen adecuada (240 DPI). No se detectan alteraciones.'},
];

/* Estado simulado para la demo (en memoria) */
if(!window._limaState) window._limaState={};

function getLimaState(pid){
  if(!window._limaState[pid]) window._limaState[pid]=Array(EMSIPOR_REQ.length).fill(null).map(()=>({estado:'pendiente',archivo:null,alertas:[]}));
  return window._limaState[pid];
}

function projTabLicenciaInterna(p){
  const conductores=rosterFor('personal',p.id).filter(s=>s.esConductor);
  const lState=getLimaState(p.id);
  const okN=lState.filter(r=>r.estado==='ok').length;
  const pct=Math.round(okN/EMSIPOR_REQ.length*100);
  const barColor=pct>=80?'#16a34a':pct>=50?'#d97706':'#dc2626';

  /* tabla de conductores */
  const condRows=conductores.map(c=>{
    const li=c.licencia_interna||{};
    const limEst=li.estado||'pendiente';
    const limChip=limEst==='vigente'?'<span style="background:#dcfce7;color:#16a34a;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">✓ Vigente</span>':
      limEst==='por_vencer'?'<span style="background:#fef9c3;color:#854d0e;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">⏰ Por vencer</span>':
      '<span style="background:#fee2e2;color:#b91c1c;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">⏳ Pendiente</span>';
    const emsiEst=li.emsipor||'pendiente';
    const emsiChip=emsiEst==='aprobado'?'<span style="background:#ede9fe;color:#6d28d9;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">✓ Aprobado</span>':
      '<span style="background:#f1f5f9;color:#64748b;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">Pendiente</span>';
    const ini=c.nombre.split(' ').slice(0,2).map(w=>w[0]).join('');
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:10px">
        <div style="width:36px;height:36px;border-radius:50%;background:${c.color||'#dbeafe'};display:grid;place-items:center;font-size:.78rem;font-weight:700;color:#1e3a8a">${ini}</div>
        <div><div style="font-size:.83rem;font-weight:600;color:#1E293B">${c.nombre}</div><div style="font-size:.72rem;color:#64748b">${c.cargo}</div></div>
      </div></td>
      <td style="font-size:.8rem;color:#1E293B">${li.num||'—'}</td>
      <td>${limChip}</td>
      <td style="font-size:.78rem;color:#64748b">${li.vence||'—'}</td>
      <td>${emsiChip}</td>
      <td><button class="btn-outline" style="font-size:.72rem;padding:4px 10px" onclick="toast('Ver detalle ${c.nombre.split(' ')[0]}')">Ver detalle</button></td>
    </tr>`;
  }).join('');

  /* filas de requisitos */
  const reqRows=EMSIPOR_REQ.map((r,i)=>{
    const st=lState[i];
    const chipC=st.estado==='ok'?'#dcfce7':st.estado==='alerta'?'#fee2e2':st.estado==='analizando'?'#dbeafe':'#f1f5f9';
    const chipTC=st.estado==='ok'?'#16a34a':st.estado==='alerta'?'#b91c1c':st.estado==='analizando'?'#1d4ed8':'#64748b';
    const chipT=st.estado==='ok'?'✓ Cargado':st.estado==='alerta'?'⚠ Con alertas':st.estado==='analizando'?'🔄 Analizando...':'Pendiente';
    const alertasBadge=st.alertas.length?`<span style="background:#fee2e2;color:#b91c1c;font-size:.65rem;font-weight:700;padding:2px 7px;border-radius:8px;margin-left:6px">${st.alertas.filter(a=>a.nivel==='error').length} error(es)</span>`:'';
    const alertasPanel=st.estado==='analizando'?
      `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:#eff6ff;border-radius:10px;border:1px solid #bfdbfe;margin-top:8px">
        <div style="width:18px;height:18px;border:2px solid #3D62F5;border-top-color:transparent;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0"></div>
        <div><div style="font-size:.8rem;font-weight:600;color:#1d4ed8">IA analizando documento…</div>
        <div style="font-size:.72rem;color:#3d62f5">Verificando legibilidad, datos requeridos y estándar Los Pelambres</div></div>
      </div>`:
    st.alertas.length?`<div id="lim-alerta-${i}" style="margin-top:8px;border-radius:10px;overflow:hidden;border:1px solid #e2e8f0">${st.alertas.map(a=>`<div style="display:flex;align-items:flex-start;gap:8px;padding:8px 12px;border-bottom:1px solid #f1f5f9;background:${a.nivel==='error'?'#fff5f5':a.nivel==='warn'?'#fffbeb':'#f0fdf4'}">
      <span style="font-size:.85rem;margin-top:1px">${a.nivel==='error'?'🔴':a.nivel==='warn'?'⚠️':'✅'}</span>
      <div style="font-size:.78rem;color:${a.nivel==='error'?'#b91c1c':a.nivel==='warn'?'#92400e':'#15803d'}">${a.msg}</div>
    </div>`).join('')}</div>`:
    (st.estado==='ok'?`<div style="font-size:.75rem;color:#16a34a;margin-top:6px">✓ IA no detectó problemas — ${st.archivo}</div>`:
    `<div style="font-size:.72rem;color:#94a3b8;margin-top:4px;font-style:italic">Sube el documento para que la IA lo analice automáticamente.</div>`);

    return `<div style="border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin-bottom:10px;background:#fff;transition:.15s" id="limrow-${i}">
      <div style="display:flex;align-items:flex-start;gap:12px">
        <div style="width:32px;height:32px;border-radius:8px;background:${chipC};display:grid;place-items:center;font-size:.85rem;flex-shrink:0;margin-top:1px">${st.estado==='ok'?'✓':String(i+1)}</div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:4px">
            <span style="font-size:.88rem;font-weight:600;color:#1E293B">${r.t}</span>
            <span style="background:${r.platBg};color:${r.platC};font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">${r.plat}</span>
            <span style="background:${chipC};color:${chipTC};font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">${chipT}</span>
            ${alertasBadge}
          </div>
          <div style="font-size:.76rem;color:#64748b;margin-bottom:8px">${r.tip}</div>
          ${alertasPanel}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end;flex-shrink:0">
          ${st.estado!=='analizando'?`<label style="background:#3D62F5;color:#fff;font-size:.75rem;font-weight:600;padding:6px 14px;border-radius:8px;cursor:pointer;white-space:nowrap">
            📎 Cargar
            <input type="file" style="display:none" accept=".pdf,.jpg,.jpeg,.png" onchange="limaUpload('${p.id}',${i},this)">
          </label>`:'<div style="font-size:.72rem;color:#3d62f5;font-weight:600;padding:6px 10px">⏳ Analizando…</div>'}
          <button style="background:#f8fafc;color:#3D62F5;font-size:.72rem;font-weight:600;padding:5px 12px;border-radius:8px;border:1px solid #dbeafe;cursor:pointer;white-space:nowrap" onclick="openExample('${r.ej||'contrato'}')">📄 Ver ejemplo</button>
          ${st.estado!=='pendiente'&&st.estado!=='analizando'?`<button style="background:#f1f5f9;color:#64748b;font-size:.72rem;font-weight:600;padding:5px 12px;border-radius:8px;border:none;cursor:pointer" onclick="limaReset('${p.id}',${i})">Quitar</button>`:''}
        </div>
      </div>
    </div>`;
  }).join('');

  return `<div style="max-width:960px">
    <!-- header -->
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px">
      <div style="width:56px;height:56px;background:#ede9fe;border-radius:14px;display:grid;place-items:center;font-size:1.5rem">🪪</div>
      <div style="flex:1">
        <h3 style="font-size:1rem;color:#1E293B;margin:0 0 4px">Licencia Interna de Mina (LIM)</h3>
        <div style="font-size:.82rem;color:#64748b">Tramitada vía EMSIPOR · Aplica a ${conductores.length} conductores del contrato · ${p.faenaObj.n}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:1.6rem;font-weight:900;color:${barColor}">${pct}%</div>
        <div style="font-size:.75rem;color:#64748b">${okN} de ${EMSIPOR_REQ.length} docs</div>
      </div>
    </div>
    <div style="height:6px;background:#e2e8f0;border-radius:4px;margin-bottom:24px"><div style="width:${pct}%;height:100%;background:${barColor};border-radius:4px;transition:.4s"></div></div>

    <!-- conductores -->
    <div style="margin-bottom:24px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
        <h3 style="font-size:.92rem;color:#1E293B">Conductores habilitados para LIM (${conductores.length})</h3>
        <span style="font-size:.75rem;color:#64748b">${conductores.filter(c=>(c.licencia_interna||{}).estado==='vigente').length} con LIM vigente</span>
      </div>
      <div class="vtable-wrap">
        <table class="vtable">
          <thead><tr><th>Conductor</th><th>N° LIM</th><th>Estado LIM</th><th>Vencimiento</th><th>EMSIPOR</th><th></th></tr></thead>
          <tbody>${condRows}</tbody>
        </table>
      </div>
    </div>

    <!-- requisitos docs -->
    <div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
        <h3 style="font-size:.92rem;color:#1E293B">Documentos requeridos por EMSIPOR (${EMSIPOR_REQ.length})</h3>
        <div style="display:flex;gap:6px">
          <span style="background:#dcfce7;color:#16a34a;font-size:.7rem;font-weight:700;padding:3px 9px;border-radius:8px">SIGA</span>
          <span style="background:#ffedd5;color:#9a3412;font-size:.7rem;font-weight:700;padding:3px 9px;border-radius:8px">DIRECTIC</span>
          <span style="background:#dbeafe;color:#1d4ed8;font-size:.7rem;font-weight:700;padding:3px 9px;border-radius:8px">Academia MLP</span>
          <span style="background:#ede9fe;color:#6d28d9;font-size:.7rem;font-weight:700;padding:3px 9px;border-radius:8px">EMSIPOR</span>
        </div>
      </div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:6px 12px;margin-bottom:14px;display:flex;align-items:center;gap:10px">
        <span style="font-size:1rem">🤖</span>
        <span style="font-size:.78rem;color:#475569">Al subir cada documento, la <b>IA de ACREDITTIA</b> lo analiza automáticamente: detecta problemas de legibilidad, datos faltantes, estándares de faena no cumplidos y otros problemas antes de enviarlo a la plataforma.</span>
      </div>
      ${reqRows}
    </div>
  </div>`;
}

/* ---- acciones LIM (demo) ---- */
function limaUpload(pid, idx, inp){
  if(!inp.files.length) return;
  const fname=inp.files[0].name;
  const st=getLimaState(pid)[idx];
  st.archivo=fname;
  st.estado='analizando';
  reRender();
  /* simular análisis IA (~1.8 s) */
  setTimeout(()=>{
    const req=EMSIPOR_REQ[idx];
    /* construir resultado ficticio según doc */
    const pool=[...IA_ALERTAS];
    const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
    shuffle(pool);
    /* probabilidad de alertas: 40% sin problemas, 60% con 1-3 alertas */
    const sinProblemas=Math.random()<0.40;
    let alertas;
    if(sinProblemas){
      alertas=[{nivel:'info',msg:'Documento reconocido correctamente. Todos los campos validados por IA.'}];
      st.estado='ok';
    } else {
      const nErr=Math.floor(Math.random()*2); /* 0-1 errores */
      const nWarn=Math.floor(Math.random()*2)+1; /* 1-2 warnings */
      alertas=[
        ...pool.filter(a=>a.nivel==='error').slice(0,nErr),
        ...pool.filter(a=>a.nivel==='warn').slice(0,nWarn)
      ];
      if(!alertas.length) alertas=[pool.find(a=>a.nivel==='warn')];
      st.estado=nErr>0?'alerta':'ok';
    }
    st.alertas=alertas;
    reRender();
    const haErr=alertas.some(a=>a.nivel==='error');
    toast(haErr?'⚠ IA detectó problemas en el documento':'✓ Documento analizado sin problemas graves');
  }, 1800);
}

function limaReset(pid, idx){
  const st=getLimaState(pid)[idx];
  st.estado='pendiente'; st.archivo=null; st.alertas=[];
  reRender();
}

function projTabResumen(p,f){
  const dc=contratoDocCounts(p.id);
  const roster=rosterContrato(p.id);
  const pers=roster.filter(s=>s.cat==='personal'); const eqs=roster.filter(s=>s.cat==='equipo');
  const pct=dc.tot?Math.round(dc.ok/dc.tot*100):0;
  const reqAsoc=28; const reqOk=Math.round(reqAsoc*pct/100); const reqProg=Math.round(reqAsoc*0.18); const reqNo=reqAsoc-reqOk-reqProg;
  const crit=[];
  roster.forEach(s=>s.docs.forEach(d=>{const ds=docStatus(d);if(ds==='venc'||ds==='porvenc')crit.push({s,d,ds,ct:p});}));
  crit.sort((a,b)=>(a.d.vence||'9999')>(b.d.vence||'9999')?1:-1);

  const vigDias=Math.floor(Math.random()*200)+50; const vigTotal=365;
  return `<div style="display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:16px;margin-bottom:20px">
    <!-- info del contrato -->
    <div class="dpanel" style="padding:20px">
      <h3 style="font-size:.88rem;margin-bottom:14px">Información del contrato</h3>
      <div style="display:grid;gap:10px">
        <div><div style="font-size:.72rem;color:#64748b">N° de contrato</div><div style="font-size:.83rem;font-weight:600;color:#1E293B">${ctNumero(p.id)}</div></div>
        <div><span class="chip activo" style="font-size:.7rem">Vigente</span></div>
        <div><div style="font-size:.72rem;color:#64748b">Empresa</div><div style="font-size:.83rem;color:#1E293B">${currentCompanyName||'Mi empresa'}</div></div>
        <div><div style="font-size:.72rem;color:#64748b">Faena principal</div><div style="font-size:.83rem;font-weight:600;color:#1E293B">${f.n}</div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px">
          <div><div style="font-size:.72rem;color:#64748b">Fecha de inicio</div><div style="font-size:.8rem;color:#1E293B">01/01/2026</div></div>
          <div><div style="font-size:.72rem;color:#64748b">Fecha de término</div><div style="font-size:.8rem;color:#1E293B">31/12/2027</div></div>
          <div><div style="font-size:.72rem;color:#64748b">Duración total</div><div style="font-size:.8rem;color:#1E293B">24 meses</div></div>
          <div><div style="font-size:.72rem;color:#64748b">Renovación automática</div><div style="font-size:.8rem;color:#1E293B">No</div></div>
        </div>
      </div>
    </div>
    <!-- vigencia -->
    <div class="dpanel" style="padding:20px">
      <h3 style="font-size:.88rem;margin-bottom:14px">Vigencia del contrato</h3>
      <div style="font-size:.75rem;color:#64748b;margin-bottom:8px;text-align:right">${vigTotal-vigDias} días restantes</div>
      <div style="height:8px;background:#e2e8f0;border-radius:8px;overflow:hidden;margin-bottom:10px">
        <div style="height:100%;width:${Math.round(vigDias/vigTotal*100)}%;background:var(--cyan);border-radius:8px"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:.72rem;color:#64748b;margin-bottom:18px">
        <span>01/01/2026</span><span>31/12/2027</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div style="background:#f1f5f9;border-radius:10px;padding:12px">
          <div style="font-size:.72rem;color:#64748b">Días transcurridos</div>
          <div style="font-size:1.1rem;font-weight:800;color:#1E293B">${vigDias} días <span style="font-size:.75rem;color:#64748b">(${Math.round(vigDias/vigTotal*100)}%)</span></div>
        </div>
        <div style="background:#f1f5f9;border-radius:10px;padding:12px">
          <div style="font-size:.72rem;color:#64748b;margin-bottom:4px">Próximo vencimiento relevante</div>
          ${crit.length>0?`<div style="font-size:.8rem;font-weight:600;color:#fbbf24">${crit[0].d.t}</div><div style="font-size:.72rem;color:var(--dmut)">${crit[0].d.vence||'—'}</div><span class="linkbtn" style="font-size:.72rem" onclick="setProjTab('alertasIA')">Ver todos →</span>`:'<div style="font-size:.82rem;color:#5fbf80">Sin vencimientos próximos</div>'}
        </div>
      </div>
    </div>
    <!-- usuarios totales en plataformas -->
    <div class="dpanel" style="padding:20px">
      <h3 style="font-size:.88rem;margin-bottom:14px">Usuarios totales en plataformas</h3>
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
        <div style="font-size:.9rem">👥</div>
        <div><div style="font-size:2rem;font-weight:900;color:#1E293B">${roster.length}</div><div style="font-size:.75rem;color:#64748b">usuarios</div></div>
      </div>
      <div style="font-size:.72rem;color:#64748b;margin-bottom:8px">Última sincronización <span class="linkbtn" style="font-size:.72rem">↺</span></div>
      <div style="font-size:.78rem;color:#1E293B;margin-bottom:4px">Hoy 09:15</div>
      <span class="linkbtn" style="font-size:.72rem" onclick="navTo('integraciones')">Ver detalle por plataforma →</span>
    </div>
  </div>

  <!-- second row -->
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px">
    <!-- documentos -->
    <div class="dpanel" style="padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <h3 style="font-size:.88rem">Documentos</h3>
        <span class="linkbtn" style="font-size:.75rem" onclick="setProjTab('documentos')">Ver todos →</span>
      </div>
      ${[['📁','Empresa',dc.fa+4,Math.max(0,dc.vc-1)],['👤','Personal',dc.ok+dc.pv,dc.pv],['🚛','Equipos / Vehículos',dc.vc+10,Math.ceil(dc.vc/2)]].map(([ic,lbl,total,venc])=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:10px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;margin-bottom:8px">
        <div style="display:flex;align-items:center;gap:8px"><span>${ic}</span><span style="font-size:.82rem;font-weight:600;color:#1E293B">${lbl}</span></div>
        <div style="text-align:right"><div style="font-size:.8rem;color:#64748b">${total} documentos</div>${venc>0?`<div style="font-size:.72rem;color:#ef4444;font-weight:600">${venc} vencidos</div>`:''}</div>
        <button class="btn-outline" style="font-size:.72rem;padding:4px 10px" onclick="setProjTab('documentos')">Ver</button>
      </div>`).join('')}
    </div>
    <!-- alertas IA -->
    <div class="dpanel" style="padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <h3 style="font-size:.88rem">Alertas IA</h3>
        <span style="background:#fee2e2;color:#b91c1c;font-size:.68rem;font-weight:700;padding:3px 8px;border-radius:8px">${crit.filter(x=>x.ds==='venc').length} alertas activas</span>
      </div>
      ${crit.slice(0,5).map(x=>{const v=x.ds==='venc'; return `<div style="display:flex;align-items:flex-start;gap:8px;margin-bottom:10px">
        <span style="margin-top:1px">${v?'🔴':'⚠️'}</span>
        <div style="flex:1"><div style="font-size:.8rem;font-weight:600;color:${v?'#fca5a5':'#fde68a'}">${v?'Vencimiento':'Documento por vencer'}: ${x.d.t}</div>
        <div style="font-size:.72rem;color:var(--dmut)">${x.s.nombre}</div></div>
        <span class="linkbtn" style="font-size:.72rem;white-space:nowrap" onclick="setProjTab('alertasIA')">Ver detalles</span>
      </div>`;}).join('')||'<div style="font-size:.82rem;color:#5fbf80">Sin alertas activas ✓</div>'}
    </div>
    <!-- resumen general -->
    <div class="dpanel" style="padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <h3 style="font-size:.88rem">Resumen general</h3>
        <span class="chip activo" style="font-size:.7rem">Cumplido</span>
      </div>
      ${[['Estado general del contrato','Cumplido','#16a34a'],['Requisitos asociados',''+reqAsoc,'#1E293B'],['Requisitos cumplidos',reqOk+' ('+pct+'%)','#16a34a'],['Requisitos en progreso',reqProg+' (18%)','#d97706'],['Requisitos no cumplidos',reqNo+' ('+Math.max(0,100-pct-18)+'%)','#dc2626'],['Documentos totales',''+dc.tot,'#1E293B'],['Documentos vencidos',''+dc.vc,'#dc2626'],['Personal acreditado',pers.length+' / '+pers.length+' ('+pct+'%)','#1E293B'],['Equipos operativos',eqs.length+' / '+eqs.length+' ('+pct+'%)','#1E293B']].map(([k,v,c])=>`<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #e2e8f0"><span style="font-size:.78rem;color:#64748b">${k}</span><span style="font-size:.78rem;font-weight:600;color:${c}">${v}</span></div>`).join('')}
    </div>
  </div>

  <!-- Requisitos en Terreno -->
  <div style="margin-top:20px">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
      <div style="width:34px;height:34px;background:#fef3c7;border-radius:10px;display:grid;place-items:center;font-size:1.05rem">🚧</div>
      <div>
        <h3 style="margin:0;font-size:.95rem;color:#1E293B">Requisitos en Terreno</h3>
        <div style="font-size:.75rem;color:#64748b">Condiciones operativas exigidas por el Reglamento de Tránsito MLP v.16 — aplicables dentro de la faena</div>
      </div>
      <span style="margin-left:auto;background:#f1f5f9;border:1px solid #e2e8f0;color:#64748b;font-size:.7rem;font-weight:700;padding:4px 10px;border-radius:8px">Solo lectura — no documentales</span>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <!-- Conductores -->
      <div class="dpanel" style="padding:18px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
          <span style="font-size:1.1rem">👤</span>
          <h4 style="margin:0;font-size:.87rem;color:#1E293B">Conductores</h4>
          <span style="margin-left:auto;background:#dcfce7;color:#166534;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">${REQ_TERRENO_CONDUCTOR.length} requisitos</span>
        </div>
        ${REQ_TERRENO_CONDUCTOR.map(r=>{
          const nv=NIVEL_COLOR[r.nivel];
          return `<div style="display:flex;gap:10px;padding:10px;border-radius:10px;background:#fafafa;border:1px solid #f1f5f9;margin-bottom:8px">
            <div style="width:32px;height:32px;background:${nv.bg};border-radius:8px;display:grid;place-items:center;font-size:1rem;flex-shrink:0">${r.ico}</div>
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px">
                <div style="font-size:.8rem;font-weight:700;color:#1E293B">${r.t}</div>
                <span style="background:${nv.bg};color:${nv.c};font-size:.62rem;font-weight:700;padding:1px 6px;border-radius:6px;flex-shrink:0">${nv.lbl}</span>
              </div>
              <div style="font-size:.73rem;color:#64748b;line-height:1.45">${r.desc}</div>
            </div>
          </div>`;
        }).join('')}
      </div>
      <!-- Vehículos / Equipos -->
      <div class="dpanel" style="padding:18px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
          <span style="font-size:1.1rem">🚛</span>
          <h4 style="margin:0;font-size:.87rem;color:#1E293B">Vehículos / Equipos</h4>
          <span style="margin-left:auto;background:#dbeafe;color:#1d4ed8;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">${REQ_TERRENO_EQUIPO.length} requisitos</span>
        </div>
        ${REQ_TERRENO_EQUIPO.map(r=>{
          const nv=NIVEL_COLOR[r.nivel];
          return `<div style="display:flex;gap:10px;padding:10px;border-radius:10px;background:#fafafa;border:1px solid #f1f5f9;margin-bottom:8px">
            <div style="width:32px;height:32px;background:${nv.bg};border-radius:8px;display:grid;place-items:center;font-size:1rem;flex-shrink:0">${r.ico}</div>
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px">
                <div style="font-size:.8rem;font-weight:700;color:#1E293B">${r.t}</div>
                <span style="background:${nv.bg};color:${nv.c};font-size:.62rem;font-weight:700;padding:1px 6px;border-radius:6px;flex-shrink:0">${nv.lbl}</span>
              </div>
              <div style="font-size:.73rem;color:#64748b;line-height:1.45">${r.desc}</div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>`;
}

function iaVerdictChip(v){
  if(!v||v.estado==='none') return '<span style="color:#94A3B8;font-size:.72rem">—</span>';
  if(v.estado==='analizando') return '<span class="chip por-iniciar" style="font-size:.68rem">🔄 Analizando IA…</span>';
  if(v.estado==='aprobado') return `<span class="chip activo" style="font-size:.68rem" title="${v.motivo||''}">✅ Aprobado IA</span>`;
  return `<span class="chip vencido" style="font-size:.68rem" title="${v.motivo||''}">⛔ Rechazado IA</span>`;
}

function quickIAUpload(inp){
  if(!inp.files.length) return;
  toast('🔄 IA analizando "'+inp.files[0].name+'"…');
  setTimeout(()=>{
    const ok=Math.random()<0.8;
    toast(ok?'✅ Documento aprobado automáticamente por IA':'⛔ IA rechazó el documento — requiere reemplazo');
  },1400);
}

function docUpload(pid, inp){
  if(!inp.files.length) return;
  const fname=inp.files[0].name;
  window._docUploads=window._docUploads||{};
  window._docUploads[pid]=window._docUploads[pid]||[];
  const entry={nombre:fname.replace(/\.[a-z0-9]+$/i,''),ambito:'Personal',plat:'<span style="font-size:.72rem;font-weight:900;font-style:italic;color:#2d6a4f">siga</span>',ia:{estado:'analizando'},subido:'Recién subido'};
  window._docUploads[pid].unshift(entry);
  reRender();
  toast('🔄 IA revisando el documento automáticamente…');
  setTimeout(()=>{
    const ok=Math.random()<0.8;
    entry.ia=ok
      ?{estado:'aprobado',motivo:'Vigencia, firma y datos del trabajador validados por IA.'}
      :{estado:'rechazado',motivo:'IA detectó un problema: revisa firma, vigencia o legibilidad.'};
    reRender();
    toast(ok?'✅ Documento aprobado automáticamente por IA':'⛔ IA rechazó el documento — requiere reemplazo');
  },1500);
}

function projTabDocumentos(p){
  const allDocs=rosterContrato(p.id).flatMap(s=>s.docs.map(d=>({...d,sujeto:s.nombre,cat:s.cat})));
  const empDocs=getEmpresaDocs(p.id);
  const total=allDocs.length+empDocs.length;
  const CATS_DOC=[['todos','Todos los documentos',total],['empresa','Empresa',empDocs.length],['personal','Personal',allDocs.filter(d=>d.cat==='personal').length],['equipo','Equipos / Vehículos',allDocs.filter(d=>d.cat==='equipo').length]];
  const PLATS=['siga','SIGA','webcontrol','WEBCONTROL','metacontratas','METACONTRATAS','workmate','WORKMATE'];
  const PLAT_CHIPS=['<span style="font-size:.72rem;font-weight:900;font-style:italic;color:#2d6a4f">siga</span>','<span style="font-size:.72rem;font-weight:900;color:#7c2d12">WC</span>','<span style="font-size:.72rem;font-weight:900;color:#581c87">MC</span>','<span style="font-size:.72rem;font-weight:900;color:#1e3a8a">WM</span>'];
  const randPlat=()=>PLAT_CHIPS[Math.floor(Math.random()*PLAT_CHIPS.length)];
  const combined=[...empDocs.map(d=>({...d,sujeto:'Empresa',ambito:'Empresa',plat:randPlat()})),...allDocs.map(d=>({...d,ambito:d.cat==='personal'?'Personal':'Equipos / Vehículos',plat:randPlat()}))];
  const uploads=(window._docUploads&&window._docUploads[p.id])||[];
  const uploadRows=uploads.map(u=>`<tr style="background:#F8FAFF">
      <td><div style="display:flex;align-items:center;gap:8px"><span style="font-size:1rem">📄</span><div><div style="font-size:.83rem;font-weight:600;color:var(--txt)">${u.nombre}</div><div class="sub">${u.subido}</div></div></div></td>
      <td style="font-size:.75rem;color:var(--gris)">—</td>
      <td><span class="chip activo" style="font-size:.65rem;background:#EEF2FF;color:#3730a3">${u.ambito}</span></td>
      <td><div style="width:44px;height:22px;background:#f0fdf4;border-radius:5px;display:grid;place-items:center">${u.plat}</div></td>
      <td>${iaVerdictChip(u.ia)}</td>
      <td style="font-size:.78rem;color:var(--gris)">—</td>
      <td style="font-size:.75rem;color:var(--gris)">Ahora<div class="sub">IA automática</div></td>
      <td><button class="btn-outline" style="font-size:.72rem;padding:4px 10px" onclick="toast('Ver documento')">Ver</button>&nbsp;<span class="act-ico">⋮</span></td>
    </tr>`).join('');
  const rows=combined.slice(0,10).map(d=>{
    const ds=docStatus(d); const chipC=ds==='ok'?'activo':ds==='porvenc'?'por-vencer':ds==='venc'?'vencido':'inactivo';
    const chipT=ds==='ok'?'Vigente':ds==='porvenc'?'Por vencer':ds==='venc'?'Vencido':'Pendiente';
    const iaAuto=ds==='falta'?{estado:'none'}:ds==='venc'?{estado:'rechazado',motivo:'Documento vencido — la IA lo marcó automáticamente al detectar la fecha.'}:{estado:'aprobado',motivo:'Validado automáticamente por IA al momento de la carga.'};
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:8px"><span style="font-size:1rem">📄</span><div><div style="font-size:.83rem;font-weight:600;color:var(--txt)">${d.t}</div><div class="sub">${d.sujeto}</div></div></div></td>
      <td style="font-size:.75rem;color:var(--gris)">COD-${Math.floor(Math.random()*9000+1000)}</td>
      <td><span class="chip activo" style="font-size:.65rem;background:#EEF2FF;color:#3730a3">${d.ambito}</span></td>
      <td><div style="width:44px;height:22px;background:#f0fdf4;border-radius:5px;display:grid;place-items:center">${d.plat}</div></td>
      <td>${iaVerdictChip(iaAuto)}</td>
      <td style="font-size:.78rem;color:${ds==='venc'?'#f87171':ds==='porvenc'?'#fbbf24':'var(--gris)'}">${d.vence?`<div style="font-weight:600">${d.vence}</div><div class="sub">${ds==='venc'?'Vencido':'en '+diasPara(d.vence)+' días'}</div>`:'—'}</td>
      <td style="font-size:.75rem;color:var(--gris)">Hoy<div class="sub">Sistema</div></td>
      <td><button class="btn-outline" style="font-size:.72rem;padding:4px 10px" onclick="toast('Ver documento')">Ver</button>&nbsp;<span class="act-ico">⋮</span></td>
    </tr>`;
  }).join('');
  return `<div style="display:grid;grid-template-columns:160px 1fr;gap:16px;align-items:start">
    <div style="background:#fff;border:1px solid var(--linea);border-radius:14px;overflow:hidden">
      <div style="padding:12px 14px;background:#fafafa;border-bottom:1px solid var(--linea);font-size:.75rem;font-weight:700;color:var(--gris);text-transform:uppercase">Categoría</div>
      ${CATS_DOC.map(([k,lbl,n])=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid var(--linea);cursor:pointer;font-size:.82rem;font-weight:600;color:var(--azul);transition:.1s" onclick="toast('Filtrar: ${lbl}')">${lbl}<span style="background:#EEF2FF;color:#3730a3;font-size:.68rem;font-weight:700;padding:2px 7px;border-radius:8px">${n}</span></div>`).join('')}
      <div style="padding:12px 14px;background:#F0FDF4;border-top:1px solid var(--linea)">
        <div style="font-size:.68rem;font-weight:700;color:#166534;text-transform:uppercase;margin-bottom:4px">🛡️ Vigía IA</div>
        <div style="font-size:.72rem;color:#15803d;line-height:1.4">Revisa cada documento al instante, apenas se sube. Sin cola de validación manual.</div>
      </div>
    </div>
    <div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
        <h3 style="color:#1E293B;font-size:.95rem">Documentos del contrato</h3>
        <div style="display:flex;gap:8px">
          <label class="btn-primary" style="font-size:.78rem;cursor:pointer;display:inline-flex;align-items:center;gap:6px">↑ Subir documento<input type="file" style="display:none" onchange="docUpload('${p.id}',this)"></label>
          <button class="btn-outline" style="font-size:.78rem">Acciones masivas ▾</button>
        </div>
      </div>
      <div class="view-filters" style="margin-bottom:12px">
        <input class="view-search" placeholder="Buscar por nombre, código..." style="max-width:280px;font-size:.82rem">
        <select class="view-select" style="font-size:.78rem"><option>Tipo de documento: Todos</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Categoría: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Plataforma: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Validación IA: Todas</option></select>
      </div>
      <div class="vtable-wrap">
        <table class="vtable">
          <thead><tr><th>Nombre del documento</th><th>Código / N°</th><th>Categoría</th><th>Plataforma</th><th>Validación IA</th><th>Vencimiento</th><th>Última actualización</th><th>Acciones</th></tr></thead>
          <tbody>${uploadRows}${rows}</tbody>
        </table>
        <div class="tfoot"><span>Mostrando 1 a ${Math.min(10,combined.length)+uploads.length} de ${combined.length+uploads.length} documentos</span><div style="display:flex;gap:4px;font-size:.8rem">← 1 2 3 ... →</div><span style="color:var(--azul)">10 por página ▾</span></div>
      </div>
    </div>
  </div>`;
}

function projTabPersonal(p){
  const list=rosterFor('personal',p.id);
  const acred=list.filter(s=>subjectStats(s).pct>=70).length;
  const porAcred=list.filter(s=>{const st=subjectStats(s);return st.porvenc>0&&st.venc===0;}).length;
  const venc=list.filter(s=>subjectStats(s).venc>0).length;
  const suspendidos=Math.max(0,list.length-acred-porAcred-venc);
  const PLAT_CHIPS=['<span style="font-size:.7rem;font-weight:900;font-style:italic;color:#2d6a4f">siga</span>','<span style="font-size:.7rem;font-weight:700;color:#7c2d12;background:#fff3e0;padding:1px 4px;border-radius:3px">WC</span>','<span style="font-size:.7rem;font-weight:700;color:#581c87;background:#f3e8ff;padding:1px 4px;border-radius:3px">MC</span>'];
  const rows=list.map(s=>{
    const st=subjectStats(s); const ds=st.venc>0?'vencido':st.porvenc>0?'por-vencer':'activo';
    const ini=s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('');
    const plts=PLAT_CHIPS.slice(0,1+Math.floor(Math.random()*2)).join('&nbsp;');
    const acred2=st.pct>=70?'Completa':st.pct>=40?'Incompleta':'Sin acreditar';
    const docVenc=s.docs.filter(d=>d.vence).sort((a,b)=>diasPara(a.vence)-diasPara(b.vence));
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:9px"><div style="width:32px;height:32px;border-radius:50%;background:${s.color};display:grid;place-items:center;font-size:.75rem;font-weight:700;color:#fff;flex-shrink:0">${ini}</div><div><div class="ct-link" style="font-size:.83rem" onclick="openSubject('${p.id}','personal','${s.id}')">${s.nombre}</div><div class="sub">${s.rut}</div></div></div></td>
      <td style="font-size:.8rem;color:var(--gris)">${s.rut}</td>
      <td style="font-size:.8rem">${s.cargo}</td>
      <td style="font-size:.8rem">${p.faenaObj.n}</td>
      <td>${plts}</td>
      <td><span class="chip ${ds}" style="font-size:.68rem">${ds==='activo'?'Acreditado':ds==='por-vencer'?'Por acreditar':'Vencido'}</span></td>
      <td><span class="chip ${st.pct>=70?'activo':st.pct>=40?'por-vencer':'vencido'}" style="font-size:.68rem;background:${st.pct>=70?'#f0fdf4':st.pct>=40?'#fef9c3':'#fef2f2'};color:${st.pct>=70?'#166534':st.pct>=40?'#854d0e':'#991b1b'}">${acred2}</span></td>
      <td style="font-size:.78rem;color:${st.venc>0?'#f87171':st.porvenc>0?'#fbbf24':'var(--gris)'}">${docVenc.length?docVenc[0].vence:'—'}</td>
      <td style="font-size:.72rem;color:var(--gris)">Hoy</td>
      <td><span class="ct-link" style="font-size:.8rem" onclick="openSubject('${p.id}','personal','${s.id}')">Ver perfil</span>&nbsp;<span class="act-ico">⋮</span></td>
    </tr>`;
  }).join('');
  return `<div style="display:grid;grid-template-columns:1fr 260px;gap:16px;align-items:start">
    <div>
      <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:14px;gap:12px">
        <div><h3 style="color:#1E293B;font-size:.95rem">Personal del contrato</h3><p style="font-size:.78rem;color:var(--dmut);margin:2px 0 0">Consulta y gestiona todo el personal asociado a este contrato.</p></div>
        <div style="display:flex;gap:8px;flex-shrink:0;align-items:center">
          ${viewToggleHtml('personal')}
          <button class="btn-primary" style="font-size:.78rem" onclick="openAdd('personal','${p.id}')">✨ Asignar con Sofía IA</button>
          <label class="btn-outline" style="font-size:.78rem;cursor:pointer">↑ Subir documento<input type="file" style="display:none" onchange="quickIAUpload(this)"></label>
        </div>
      </div>
      <div style="display:flex;gap:16px;margin-bottom:16px;flex-wrap:wrap">
        ${[['👥','Total personal',list.length,'personas','#64748B'],['✅','Acreditados',acred,Math.round(acred/list.length*100||0)+'% del total','#15803d'],['⏳','Por acreditar',porAcred,Math.round(porAcred/list.length*100||0)+'% del total','#b45309'],['⛔','Vencidos',venc,Math.round(venc/list.length*100||0)+'% del total','#b91c1c'],['⊖','Suspendidos',suspendidos,Math.round(suspendidos/list.length*100||0)+'% del total','#64748b']].map(([ic,lbl,n,sub,c])=>`<div style="background:#F8FAFC;border-radius:12px;padding:12px 16px;display:flex;align-items:center;gap:10px;border:1px solid var(--dline)"><span style="font-size:1.1rem">${ic}</span><div><div style="font-size:.72rem;color:var(--dmut)">${lbl}</div><div style="font-size:1.3rem;font-weight:800;color:#0F172A">${n}</div><div style="font-size:.7rem;color:${c}">${sub}</div></div></div>`).join('')}
      </div>
      ${viewMode.personal==='cuadricula' ? cuadriculaView(list,'personal',p) : `
      <div class="view-filters" style="margin-bottom:12px">
        <input class="view-search" placeholder="Buscar por nombre, RUT o cargo..." style="font-size:.82rem">
        <select class="view-select" style="font-size:.78rem"><option>Plataforma: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Estado: Todos</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Acreditación: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Faena: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Cargo: Todos</option></select>
      </div>
      <div class="vtable-wrap">
        <table class="vtable">
          <thead><tr><th>Nombre</th><th>RUT</th><th>Cargo</th><th>Faena</th><th>Plataformas</th><th>Estado</th><th>Acreditación</th><th>Vencimiento</th><th>Últ. actualización</th><th>Acciones</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="tfoot"><span>Mostrando 1 a ${list.length} de ${list.length} personas</span><span style="color:var(--azul)">10 por página ▾</span></div>
      </div>`}
    </div>
    <!-- right sidebar -->
    <div style="display:flex;flex-direction:column;gap:14px">
      ${cumplimientoCard(p)}
      ${reqCriticosCard(p)}
    </div>
  </div>`;
}

function projTabEquipos(p){
  const list=rosterFor('equipo',p.id);
  const acred=list.filter(s=>subjectStats(s).pct>=70).length;
  const mant=list.filter(s=>{const st=subjectStats(s);return st.porvenc>0&&st.venc===0;}).length;
  const fueraSvc=list.filter(s=>subjectStats(s).venc>0).length;
  const baja=Math.max(0,list.length-acred-mant-fueraSvc);
  const PLAT_CHIPS=['<span style="font-size:.7rem;font-weight:900;font-style:italic;color:#2d6a4f">siga</span>','<span style="font-size:.7rem;font-weight:700;color:#1e3a8a;background:#dbeafe;padding:1px 4px;border-radius:3px">WM</span>','<span style="font-size:.7rem;font-weight:700;color:#581c87;background:#f3e8ff;padding:1px 4px;border-radius:3px">MC</span>'];
  const TIPOS=['Camión Tolva','Excavadora','Camioneta','Retroexcavadora','Cargador Frontal','Minicargador','Tracto-Camión','Bus'];
  const MODELOS=['Volvo FMX 440','Komatsu PC 350','Toyota Hilux','JCB 3CX','CAT 950H','Bobcat S770','Mercedes-Benz Actros','Mercedes-Benz Citaro'];
  const rows=list.map((s,i)=>{
    const st=subjectStats(s);
    const plts=PLAT_CHIPS.slice(0,1+Math.floor(Math.random()*2)).join('&nbsp;');
    const docVenc=s.docs.filter(d=>d.vence).sort((a,b)=>diasPara(a.vence)-diasPara(b.vence));
    const tipoI=i%TIPOS.length; const modI=i%MODELOS.length;
    const estChip=st.venc>0?'vencido':st.porvenc>0?'por-vencer':'activo';
    const estLbl=st.venc>0?'Fuera de servicio':st.porvenc>0?'En mantención':'Operativo';
    const acredLbl=st.pct>=70?'Acreditado':st.pct>=40?'Por acreditar':'No acreditado';
    return `<tr>
      <td style="font-size:.78rem;font-weight:600;color:var(--cyan-d)">${s.rut}&nbsp;/<span style="color:var(--gris)"> EQ-${String(i+1).padStart(3,'0')}</span></td>
      <td style="font-size:.8rem;color:var(--gris)">${TIPOS[tipoI]}</td>
      <td style="font-size:.8rem">${MODELOS[modI]}</td>
      <td style="font-size:.8rem">${p.faenaObj.n}</td>
      <td>${plts}</td>
      <td><span class="chip ${estChip}" style="font-size:.68rem">${estLbl}</span></td>
      <td><span class="chip ${st.pct>=70?'activo':'vencido'}" style="font-size:.68rem;background:${st.pct>=70?'#f0fdf4':'#fef2f2'};color:${st.pct>=70?'#166534':'#991b1b'}">${acredLbl}</span></td>
      <td style="font-size:.78rem;color:${st.venc>0?'#f87171':st.porvenc>0?'#fbbf24':'var(--gris)'}">${docVenc.length?`<div style="font-weight:600">${docVenc[0].vence}</div><div class="sub">${diasPara(docVenc[0].vence)} días</div>`:'—'}</td>
      <td style="font-size:.72rem;color:var(--gris)">Hoy</td>
      <td><span class="ct-link" style="font-size:.8rem" onclick="openSubject('${p.id}','equipo','${s.id}')">Ver detalle</span>&nbsp;<span class="act-ico">⋮</span></td>
    </tr>`;
  }).join('') || '<tr><td colspan="10" style="text-align:center;color:var(--gris);padding:24px">Sin equipos registrados</td></tr>';
  return `<div style="display:grid;grid-template-columns:1fr 260px;gap:16px;align-items:start">
    <div>
      <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:14px;gap:12px">
        <div><h3 style="color:#1E293B;font-size:.95rem">Equipos y vehículos del contrato</h3><p style="font-size:.78rem;color:var(--dmut);margin:2px 0 0">Consulta y gestiona todos los equipos y vehículos asociados a este contrato.</p></div>
        <div style="display:flex;gap:8px;flex-shrink:0;align-items:center">
          ${viewToggleHtml('equipo')}
          <button class="btn-primary" style="font-size:.78rem" onclick="openAdd('equipo','${p.id}')">✨ Asignar con Sofía IA</button>
          <label class="btn-outline" style="font-size:.78rem;cursor:pointer">↑ Subir documento<input type="file" style="display:none" onchange="quickIAUpload(this)"></label>
          <button class="btn-outline" style="font-size:.78rem">🔽 Filtros</button>
        </div>
      </div>
      <div style="display:flex;gap:14px;margin-bottom:16px;flex-wrap:wrap">
        ${[['🚛','Total equipos',list.length,'unidades','#64748B'],['✅','Operativos',acred,Math.round(acred/Math.max(1,list.length)*100)+'% del total','#15803d'],['🔧','En mantención',mant,Math.round(mant/Math.max(1,list.length)*100)+'% del total','#b45309'],['❌','Fuera de servicio',fueraSvc,Math.round(fueraSvc/Math.max(1,list.length)*100)+'% del total','#b91c1c'],['⊖','Dados de baja',baja,Math.round(baja/Math.max(1,list.length)*100)+'% del total','#64748b']].map(([ic,lbl,n,sub,c])=>`<div style="background:#F8FAFC;border-radius:12px;padding:12px 16px;display:flex;align-items:center;gap:10px;border:1px solid var(--dline)"><span style="font-size:1.1rem">${ic}</span><div><div style="font-size:.72rem;color:var(--dmut)">${lbl}</div><div style="font-size:1.3rem;font-weight:800;color:#0F172A">${n}</div><div style="font-size:.7rem;color:${c}">${sub}</div></div></div>`).join('')}
      </div>
      ${viewMode.equipo==='cuadricula' ? cuadriculaView(list,'equipo',p) : `
      <div class="view-filters" style="margin-bottom:12px">
        <input class="view-search" placeholder="Buscar por patente, código interno o modelo..." style="font-size:.82rem">
        <select class="view-select" style="font-size:.78rem"><option>Tipo: Todos</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Estado: Todos</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Acreditación: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Faena: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Plataforma: Todas</option></select>
      </div>
      <div class="vtable-wrap">
        <table class="vtable">
          <thead><tr><th>Patente / Código interno</th><th>Tipo</th><th>Descripción / Modelo</th><th>Faena</th><th>Plataformas</th><th>Estado</th><th>Acreditación</th><th>Vencimiento</th><th>Últ. mantención</th><th>Acciones</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="tfoot"><span>Mostrando 1 a ${list.length} de ${list.length} equipos</span><span style="color:var(--azul)">10 por página ▾</span></div>
      </div>`}
    </div>
    <div style="display:flex;flex-direction:column;gap:14px">
      ${cumplimientoCard(p)}
      ${reqCriticosCard(p)}
    </div>
  </div>`;
}

function projTabAlertasIA(p){
  const crit=[];
  rosterContrato(p.id).forEach(s=>s.docs.forEach(d=>{const ds=docStatus(d);if(ds==='venc'||ds==='porvenc')crit.push({s,d,ds});}));
  const criticas=crit.filter(x=>x.ds==='venc');
  const altas=crit.filter(x=>x.ds==='porvenc').slice(0,4);
  // Alertas LP específicas (fijas + dinámicas)
  const platSIGA='<span style="font-size:.7rem;font-weight:900;font-style:italic;color:#2d6a4f">SIGA</span>';
  const platDIR='<span style="font-size:.7rem;font-weight:900;color:#0c4a6e">DIRECTIC</span>';
  const platSGES='<span style="font-size:.7rem;font-weight:700;color:#6b21a8">SGES</span>';
  const platAMLP='<span style="font-size:.7rem;font-weight:700;color:#7c2d12">Academia</span>';
  const platEMSI='<span style="font-size:.7rem;font-weight:700;color:#1e3a8a">EMSIPOR</span>';

  const ALL=[
    // Dinámicas (vencidas/por vencer reales de los docs seed)
    ...criticas.map(x=>({sev:'Crítica',cls:'vencido',sevC:'#ef4444',ic:'⛔',tit:`Documento vencido: ${x.d.t}`,desc:`"${x.d.t}" está vencido. Afecta a ${x.s.nombre}. SIGA bloqueará el acceso a la faena.`,plat:platSIGA,fecha:'Hoy 07:50',est:'Nueva',estCls:'vencido'})),
    ...altas.map(x=>({sev:'Alta',cls:'por-vencer',sevC:'#f59e0b',ic:'⚠️',tit:`Próximo a vencer: ${x.d.t}`,desc:`Afecta a ${x.s.nombre}. Renueva antes de que SIGA bloquee el pase.`,plat:platSIGA,fecha:'Hoy 08:15',est:'Nueva',estCls:'por-vencer'})),
    // LP-specific fijas
    {sev:'Crítica',cls:'vencido',sevC:'#ef4444',ic:'⛔',tit:'Acceso SGES no habilitado — generación SIGS bloqueada',desc:'El contrato TIEX-MLP-TOP-2026 no tiene acceso activo a SGES. Sin SGES no se puede generar la Credencial SIGS necesaria para la habilitación final en Pelambres.',plat:platSGES,fecha:'Hoy 09:00',est:'Bloqueante',estCls:'vencido'},
    {sev:'Alta',cls:'por-vencer',sevC:'#f59e0b',ic:'⚠️',tit:'Acceso DIRECTIC pendiente de aprobación',desc:'La solicitud de acceso al portal DIRECTIC fue enviada el 05/06/2026. Sin aprobación, el personal no podrá registrar ingreso/egreso a la faena.',plat:platDIR,fecha:'05/06/2026 14:22',est:'En progreso',estCls:'por-vencer'},
    {sev:'Alta',cls:'por-vencer',sevC:'#f59e0b',ic:'⚠️',tit:'Conductor Herrera Cáceres sin Licencia Interna Mina',desc:'Rodrigo Herrera Cáceres no ha completado el proceso EMSIPOR. No puede operar vehículos dentro de la mina hasta obtener su Licencia Interna Mina (LIM).',plat:platEMSI,fecha:'Hoy 08:30',est:'Nueva',estCls:'por-vencer'},
    {sev:'Media',cls:'informativa',sevC:'#94a3b8',ic:'⚠️',tit:'2 conductores con Licencia Interna Mina por vencer',desc:'Contreras Sepúlveda Diego tiene LIM con vencimiento el 08/07/2026. Programar renovación con al menos 15 días de anticipación según protocolo MLP.',plat:platEMSI,fecha:'Ayer 16:10',est:'En progreso',estCls:'activo'},
    {sev:'Media',cls:'informativa',sevC:'#94a3b8',ic:'⚠️',tit:'Castro Vera Marcelo: Contrato de Trabajo vencido',desc:'El contrato laboral del mecánico Castro Vera Marcelo aparece como vencido en el sistema. Regularizar para que SIGA no bloquee el ingreso.',plat:platSIGA,fecha:'Ayer 11:05',est:'En progreso',estCls:'activo'},
    {sev:'Baja',cls:'informativa',sevC:'#60a5fa',ic:'ℹ️',tit:'Retroexcavadora Komatsu PC300LC sin documentación',desc:'El equipo CDEF-81 no tiene ningún documento cargado. Completar los 10 documentos requeridos por el estándar MLP para acreditar el equipo.',plat:platSIGA,fecha:'Ayer 09:40',est:'Informativa',estCls:'activo'},
    {sev:'Baja',cls:'informativa',sevC:'#60a5fa',ic:'ℹ️',tit:'Cursos Academia MLP: 3 trabajadores pendientes',desc:'Fuentes Gutiérrez Ana María, Lagos Arenas Valentina y Muñoz Carrasco Felipe no han completado el módulo "Manejo Defensivo y Alta Montaña" requerido.',plat:platAMLP,fecha:'02/06/2026 10:00',est:'Informativa',estCls:'activo'},
    {sev:'Resuelta',cls:'activo',sevC:'#5fbf80',ic:'✅',tit:'Reunión de Arranque registrada en SIGA',desc:'El acta de la Reunión de Arranque fue validada y subida a SIGA. Requisito empresa cumplido automáticamente.',plat:platSIGA,fecha:'01/06/2026 09:10',est:'Resuelta',estCls:'activo'},
    {sev:'Resuelta',cls:'activo',sevC:'#5fbf80',ic:'✅',tit:'IRL Mina y Chancado completado para 7 trabajadores',desc:'La IA detectó y registró la finalización del curso IRL Mina y Chancado para el 70% del personal activo del contrato.',plat:platAMLP,fecha:'30/05/2026 15:00',est:'Resuelta',estCls:'activo'},
  ];
  const criN=criticas.length+2, altN=altas.length+2, medN=2, bajN=2, resN=2;
  const rows=ALL.map(r=>`<tr>
    <td><span style="display:flex;align-items:center;gap:4px;font-size:.78rem;font-weight:700;color:${r.sevC}">${r.ic} ${r.sev}</span></td>
    <td><div style="font-size:.83rem;font-weight:600;color:var(--txt)">${r.tit}</div><div class="sub">${r.desc}</div></td>
    <td><div style="min-width:60px">${r.plat}</div></td>
    <td><span class="chip ${r.cls}" style="font-size:.65rem">${r.sev}</span></td>
    <td style="font-size:.75rem;color:var(--gris);white-space:nowrap">${r.fecha}</td>
    <td><span class="chip ${r.estCls}" style="font-size:.65rem">${r.est}</span></td>
    <td><span class="ct-link" style="font-size:.8rem" onclick="toast('Ver detalle alerta')">Ver detalle</span>&nbsp;<span class="act-ico">⋮</span></td>
  </tr>`).join('');
  return `<div style="display:grid;grid-template-columns:1fr 270px;gap:16px;align-items:start">
    <div>
      <div style="margin-bottom:14px"><h3 style="color:#1E293B;font-size:.95rem">Alertas IA — Minera Los Pelambres</h3><p style="font-size:.78rem;color:#64748b;margin:2px 0 0">Detección automática de riesgos en SIGA, DIRECTIC, SGES, Academia MLP y EMSIPOR.</p></div>
      <div style="display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap">
        ${[['⛔','Críticas',criN,'Acción inmediata','#fee2e2','#b91c1c'],['⚠️','Altas',altN,'Riesgo alto','#fef3c7','#92400e'],['⚠️','Medias',medN,'Riesgo medio','#e0e7ff','#3730a3'],['ℹ️','Bajas',bajN,'Informativas','#f0fdf4','#166534'],['✅','Resueltas',resN,'Últimos 30 días','#dcfce7','#166534']].map(([ic,lbl,n,sub,bg,c])=>`<div style="background:${bg};border-radius:12px;padding:12px 16px;display:flex;align-items:center;gap:10px"><span style="font-size:1.1rem">${ic}</span><div><div style="font-size:.72rem;font-weight:600;color:${c}">${lbl}</div><div style="font-size:1.35rem;font-weight:900;color:${c}">${n}</div><div style="font-size:.68rem;color:${c}">${sub}</div></div></div>`).join('')}
      </div>
      <div class="view-filters" style="margin-bottom:12px">
        <input class="view-search" placeholder="Buscar alerta por descripción, tipo o plataforma..." style="font-size:.82rem">
        <select class="view-select" style="font-size:.78rem"><option>Severidad: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Plataforma: Todas</option><option>SIGA</option><option>DIRECTIC</option><option>SGES</option><option>Academia MLP</option><option>EMSIPOR</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Estado: Todos</option></select>
      </div>
      <div class="vtable-wrap">
        <table class="vtable">
          <thead><tr><th>Severidad</th><th>Descripción</th><th>Plataforma</th><th>Nivel</th><th>Detectado</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="tfoot"><span>Mostrando 1 a ${ALL.length} de ${ALL.length} alertas</span></div>
      </div>
    </div>
    <!-- Insights IA sidebar -->
    <div style="display:flex;flex-direction:column;gap:14px">
      <div class="dpanel" style="padding:18px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
          <h3 style="font-size:.88rem">Insights IA · LP</h3>
          <span style="background:#dbeafe;color:#1e40af;font-size:.65rem;font-weight:700;padding:2px 6px;border-radius:6px">BETA</span>
        </div>
        <p style="font-size:.75rem;color:var(--dmut);margin-bottom:12px">Análisis del contrato basado en el estándar Minera Los Pelambres.</p>
        ${[
          ['🔴','SGES sin habilitación — bloquea SIGS','Sin acceso a SGES no se puede generar la Credencial SIGS. El contrato no puede llegar a habilitación final hasta resolverlo.','#fee2e2'],
          ['⚠️','EMSIPOR: 1 de 4 conductores sin LIM','Herrera Cáceres Rodrigo no tiene Licencia Interna Mina. No puede ingresar a labores de conducción en mina.','#fef3c7'],
          ['⚠️','Cumplimiento personal: 70%','3 de 10 trabajadores tienen documentación incompleta o vencida según los 13 requisitos MLP.','#fef3c7'],
          ['ℹ️','Camioneta L200 con documentación vencida','El equipo UVWX-61 tiene al menos un documento crítico vencido. Riesgo de rechazo en portería.','#e0e7ff'],
        ].map(([ic,tit,desc,bg])=>`<div style="background:${bg};border-radius:10px;padding:12px;margin-bottom:10px"><div style="font-size:.79rem;font-weight:700;color:var(--txt);margin-bottom:4px">${ic} ${tit}</div><div style="font-size:.71rem;color:var(--gris);margin-bottom:6px">${desc}</div><span class="linkbtn" style="font-size:.71rem" onclick="toast('Ver recomendación IA')">Ver recomendación →</span></div>`).join('')}
        <span class="linkbtn" style="font-size:.78rem" onclick="toast('Ver análisis completo IA')">Ver análisis completo →</span>
      </div>
      <div class="dpanel" style="padding:18px">
        <h3 style="font-size:.88rem;margin-bottom:12px">Acciones recomendadas</h3>
        ${[
          ['🔌','Solicitar habilitación SGES a MLP',1,'#fee2e2','#b91c1c'],
          ['🪪','Completar EMSIPOR de Herrera Cáceres',1,'#fef3c7','#92400e'],
          ['📄','Regularizar docs vencidos (personal + equipos)',3,'#fef3c7','#92400e'],
          ['🎓','Completar cursos Academia MLP pendientes',3,'#e0e7ff','#3730a3'],
        ].map(([ic,tit,n,bg,c])=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0"><div style="display:flex;align-items:center;gap:6px"><span>${ic}</span><span style="font-size:.77rem;color:#1E293B">${tit}</span></div><span style="background:${bg};color:${c};font-size:.68rem;font-weight:700;padding:2px 6px;border-radius:6px">${n}</span></div>`).join('')}
        <span class="linkbtn" style="font-size:.77rem;margin-top:10px;display:block" onclick="toast('Ver todas las acciones')">Ver todas las acciones →</span>
      </div>
    </div>
  </div>`;
}

function projTabHistorial(p){
  const TIPOS_ACT=[{l:'Creación',c:'#dcfce7',tc:'#166534'},{l:'Actualización',c:'#dbeafe',tc:'#1e40af'},{l:'Subida de documento',c:'#f3e8ff',tc:'#6b21a8'},{l:'Asignación',c:'#fef9c3',tc:'#854d0e'},{l:'Alerta IA',c:'#fee2e2',tc:'#b91c1c'},{l:'Visualización',c:'#f0fdf4',tc:'#166534'},{l:'Comentario',c:'#fff7ed',tc:'#9a3412'}];
  const MODULOS=['Contrato','Información del contrato','Documentos','Personal','Equipos / Vehículos','Alertas IA','Requisitos','Reportes'];
  const PLATS=['<span style="font-size:.7rem;font-weight:900;font-style:italic;color:#2d6a4f">siga</span>','<span style="font-size:.7rem;font-weight:700;color:#1e3a8a">WM</span>','<span style="font-size:.7rem;font-weight:700;color:#581c87">MC</span>','—'];
  const USERS=['Juan Pérez Rodríguez<div class="sub">Administrador</div>','María López<div class="sub">Coordinadora</div>','Andrés Vega<div class="sub">Supervisor</div>','Carolina Rojas<div class="sub">Asesora</div>','Sistema IA<div class="sub">Automático</div>'];
  const DESCS=['Contrato creado','Se actualizó la vigencia del contrato','Se subió el documento "Póliza de responsabilidad civil"','Se asignó a 3 personas al contrato','Se agregaron 2 equipos al contrato','Nueva alerta creada: "Vencimiento próximo de documentos críticos"','Se marcó 5 requisitos como cumplidos','Se generó reporte de cumplimiento','Se agregó un comentario al contrato','Se actualizó la faena principal del contrato'];
  const rows=DESCS.map((desc,i)=>{
    const tipo=TIPOS_ACT[i%TIPOS_ACT.length];
    return `<tr>
      <td style="font-size:.78rem;color:var(--gris);white-space:nowrap">01/04/2025 ${String(10+i).padStart(2,'0')}:${String(Math.floor(Math.random()*60)).padStart(2,'0')}</td>
      <td><span style="background:${tipo.c};color:${tipo.tc};font-size:.68rem;font-weight:700;padding:3px 8px;border-radius:8px">${tipo.l}</span></td>
      <td style="font-size:.8rem;color:var(--gris)">${MODULOS[i%MODULOS.length]}</td>
      <td style="font-size:.8rem;color:var(--txt)">${desc}</td>
      <td style="font-size:.78rem;color:var(--txt)">${USERS[i%USERS.length]}</td>
      <td>${PLATS[i%PLATS.length]}</td>
      <td><span class="ct-link" style="font-size:.78rem" onclick="toast('Ver detalle actividad')">Ver detalle</span></td>
    </tr>`;
  }).join('');
  return `<div>
    <div style="margin-bottom:14px"><h3 style="color:#1E293B;font-size:.95rem">Historial del contrato</h3><p style="font-size:.78rem;color:#64748b;margin:2px 0 0">Registro de todas las actividades y cambios realizados en este contrato.</p></div>
    <div class="view-filters" style="margin-bottom:12px">
      <input class="view-search" placeholder="Buscar por actividad, usuario o detalle..." style="font-size:.82rem">
      <select class="view-select" style="font-size:.78rem"><option>Tipo de actividad: Todas</option></select>
      <select class="view-select" style="font-size:.78rem"><option>Módulo: Todos</option></select>
      <select class="view-select" style="font-size:.78rem"><option>01/01/2025 → 01/04/2025 📅</option></select>
      <button class="btn-outline" style="font-size:.78rem">🔽 Filtros</button>
    </div>
    <div class="vtable-wrap">
      <table class="vtable">
        <thead><tr><th>Fecha y hora</th><th>Tipo de actividad</th><th>Módulo</th><th>Descripción</th><th>Usuario</th><th>Plataforma</th><th>Detalle</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="tfoot"><span>Mostrando 1 a ${DESCS.length} de 68 actividades</span><div>← 1 2 3 ... 7 →</div></div>
    </div>
  </div>`;
}

function rosterTableInner(p,cat,limit){
  let list=rosterFor(cat,p.id);
  if(!list.length) return `<div class="empty">Aún no hay ${cat==='personal'?'personas':'equipos'}. Usa "Acreditar persona".</div>`;
  const shown=limit?list.slice(0,limit):list;
  const rows=shown.map(s=>{
    const st=subjectStats(s); const es=subjEstado(s);
    const bar= st.venc>0?'var(--rojo)':st.porvenc>0?'var(--naranja)':st.falta>0?'var(--cyan)':'var(--verde)';
    const ini= cat==='personal'? s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('') : '🚛';
    return `<tr><td><div class="pj" onclick="openSubject('${p.id}','${cat}','${s.id}')"><div class="pic" style="background:${s.color};width:38px;height:38px;border-radius:50%;font-size:.8rem">${ini}</div><div><b>${s.nombre}</b><small>${s.rut}</small></div></div></td>
      <td>${empOf(s)}</td><td>${s.cargo}</td>
      <td><b>${st.ok}</b> / ${st.total} <span class="pbar"><i style="width:${st.pct}%;background:${bar}"></i></span> <small style="color:var(--gris)">${st.pct}%</small></td>
      <td><span class="estado ${es[1]}">${es[0]}</span></td>
      <td class="dots" onclick="openSubject('${p.id}','${cat}','${s.id}')">⋯</td></tr>`;
  }).join('');
  return `<table class="ptable" id="rtable"><thead><tr><th>${cat==='personal'?'Persona':'Equipo'}</th><th>Empresa</th><th>Cargo</th><th>Acreditaciones</th><th>Estado</th><th></th></tr></thead><tbody>${rows}</tbody></table>
  ${limit&&list.length>limit?`<div class="tablefoot"><span class="linkbtn" onclick="setProjTab('${cat==='personal'?'personas':'equipos'}')">Ver los ${list.length} ${cat==='personal'?'registros':'equipos'} →</span></div>`:''}`;
}
function rosterTable(p,cat){
  return `<div class="wcard"><div class="ph"><h3>${cat==='personal'?'Personas':'Equipos'} del proyecto</h3><button class="btn btn-orange" style="color:#fff;padding:9px 15px" onclick="openAdd('${cat}','${p.id}')">+ Agregar ${cat==='personal'?'persona':'equipo'}</button></div>
    <div class="toolrow"><input class="sinp" placeholder="🔍 Buscar..." oninput="filterRoster(this.value)"><select class="sel"><option>Estado: Todos</option></select></div>
    ${rosterTableInner(p,cat,0)}</div>`;
}
function filterRoster(q){ q=q.toLowerCase(); const t=document.getElementById('rtable'); if(!t)return;
  t.querySelectorAll('tbody tr').forEach(tr=>{ tr.style.display = tr.textContent.toLowerCase().includes(q)?'':'none'; }); }

function cumplimientoCard(p){
  const dc=contratoDocCounts(p.id); const tot=dc.ok+dc.pv+dc.vc||1;
  const pct=Math.round(dc.ok/tot*100);
  const r=52,C=2*Math.PI*r;
  const segs=[['#3f8f5b',dc.ok],['#d68a2e',dc.pv],['#c0392b',dc.vc]];
  let off=0; const arcs=segs.map(([col,val])=>{ const len=val/tot*C; const el=`<circle cx="85" cy="85" r="${r}" fill="none" stroke="${col}" stroke-width="18" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 85 85)"/>`; off+=len; return el; }).join('');
  return `<div class="wcard"><div class="ph"><h3>Cumplimiento del proyecto</h3><select class="sel"><option>Últimos 30 días</option></select></div>
    <div class="donutwrap">
      <div class="donut"><svg width="170" height="170" viewBox="0 0 170 170"><circle cx="85" cy="85" r="52" fill="none" stroke="#eee5da" stroke-width="18"/>${arcs}</svg><div class="ctr"><div><b>${pct}%</b><small>Cumplimiento<br>general</small></div></div></div>
      <div class="leg">
        <div class="lr"><span class="d" style="background:#3f8f5b"></span>Vigentes <span class="v">${dc.ok} (${Math.round(dc.ok/tot*100)}%)</span></div>
        <div class="lr"><span class="d" style="background:#d68a2e"></span>Por vencer <span class="v">${dc.pv} (${Math.round(dc.pv/tot*100)}%)</span></div>
        <div class="lr"><span class="d" style="background:#c0392b"></span>Vencidas <span class="v">${dc.vc} (${Math.round(dc.vc/tot*100)}%)</span></div>
      </div></div></div>`;
}

function reqCriticosCard(p){
  const map={};
  rosterContrato(p.id).forEach(s=>s.docs.forEach(d=>{ const ds=docStatus(d); if(ds==='venc'||ds==='porvenc'){ const k=d.t; (map[k]=map[k]||{venc:0,pv:0,min:999}); if(ds==='venc')map[k].venc++; else map[k].pv++; if(d.vence){const dd=diasPara(d.vence); if(dd<map[k].min)map[k].min=dd;} } }));
  let arr=Object.entries(map).sort((a,b)=>(a[1].min)-(b[1].min)).slice(0,4);
  if(!arr.length) return `<div class="wcard" style="margin-top:18px"><div class="ph"><h3>Requisitos críticos</h3></div><p style="color:var(--gris);font-size:.9rem">Sin requisitos críticos. 👍</p></div>`;
  const rows=arr.map(([t,o])=>{ const red=o.venc>0; const n=o.venc+o.pv;
    return `<div class="reqc ${red?'red':''}"><div class="ri">⚠️</div><div class="rt"><b>${t}</b><small>${n} ${n>1?'registros':'registro'} ${red?'con vencidos':'por vencer'}</small></div><span class="rb">${red?'Vencido':(o.min+' días')}</span></div>`;
  }).join('');
  return `<div class="wcard" style="margin-top:18px"><div class="ph"><h3>Requisitos críticos</h3><span class="linkbtn" onclick="setProjTab('requisitos')">Ver todos</span></div>${rows}</div>`;
}

function actividadFeed(p){
  const ros=rosterContrato(p.id);
  const items=[];
  ros.forEach(s=>{ s.docs.forEach(d=>{ const ds=docStatus(d);
    if(ds==='venc') items.push([`⛔`,`Documento vencido: ${d.t}`,`${s.nombre}`,'Hace 3 h']);
    else if(ds==='ok'&&d.vence) items.push([`✅`,`${s.nombre} acreditada en ${d.t}`,'','Hace 1 h']);
  }); });
  const sel=items.slice(0,5);
  if(!sel.length) return `<p style="color:var(--gris);font-size:.9rem">Sin actividad reciente.</p>`;
  return sel.map(it=>`<div class="actv"><span class="av">${it[0]}</span><div><b style="font-weight:600">${it[1]}</b>${it[2]?`<div style="color:var(--gris);font-size:.8rem">${it[2]}</div>`:''}</div><span class="ago">${it[3]}</span></div>`).join('');
}

function empresaInline(p){
  const docs=getEmpresaDocs(p.id);
  const rows=docs.map((d,i)=>docRowEmpresa(p.id,d,i)).join('');
  return `<div class="wcard"><div class="ph"><h3>Documentos de la empresa · ${p.nombre}</h3></div>${rows}</div>`;
}
function requisitosInline(){
  function block(cat,label){ const tpl=reqTemplate(cat);
    return `<h3 style="margin:6px 0 10px">${CATS[cat].icon} ${label} (${tpl.length})</h3>`+
      tpl.map(r=>`<div class="reqc"><div class="ri" style="background:var(--cobre-soft);color:var(--cyan-d)">📋</div><div class="rt"><b>${r.t}</b><small>${r.o?'Obligatorio':'Opcional'}</small></div><span class="rb" style="background:var(--cobre-soft);color:var(--cyan-d)" onclick="openExample('${r.ej}')">Ver ejemplo</span></div>`).join('');
  }
  return `<div class="wcard">${block('empresa','Requisitos de Empresa')}<div style="height:18px"></div>${block('personal','Requisitos de Personal')}<div style="height:18px"></div>${block('equipo','Requisitos de Equipos')}</div>`;
}

/* ----- Roster (personal / equipos) ----- */
function viewRoster(){
  const p=nav.proj,f=p.faenaObj,cat=nav.cat,c=CATS[cat];
  const list=rosterFor(cat,p.id);
  const nombre = cat==='personal'?'trabajador':'equipo';
  let cards = list.map(s=>{
    const st=subjectStats(s); const al=subjectAlert(s);
    const barColor= st.venc>0?'var(--rojo)':st.porvenc>0?'var(--naranja)':st.falta>0?'var(--cyan)':'var(--verde)';
    const ini = cat==='personal'? s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('') : '🚛';
    return `<div class="pcard" onclick="openSubject('${p.id}','${cat}','${s.id}')">
      <div class="pic" style="background:${s.color}">${ini}</div>
      <div class="pinfo"><h4>${s.nombre}</h4><small>${s.rut+' · '+s.cargo}</small>
        <div class="bar"><i style="width:${st.pct}%;background:${barColor}"></i></div></div>
      <div class="right"><span class="alert ${al.cls}">${al.txt}</span><small style="color:var(--gris)">${st.ok}/${st.total} al día</small></div>
    </div>`;
  }).join('');
  if(!list.length) cards=`<div class="empty">Aún no hay ${nombre}s. Agrega el primero.</div>`;
  return `<button class="backbtn" onclick="openProj('${p.id}')">← Volver al contrato</button>
  <div class="toolbar">
    <div style="flex:1"><h1 class="pagetitle">${c.icon} ${c.label}</h1>
    <p class="pagesub" style="margin:0">${p.nombre} · ${f.n} · ${list.length} ${nombre}${list.length!==1?'s':''} en proceso</p></div>
    <button class="btn btn-orange" onclick="openAdd('${cat}','${p.id}')">+ Agregar ${nombre}</button>
  </div>
  <div class="roster">${cards}</div>`;
}
function find(cat,id){ const arr=cat==='personal'?personal:equipos; return arr.find(x=>x.id===id); }
// todas las acreditaciones (registros) de una misma persona/equipo por RUT/patente
function personaRecords(cat,rut){ const arr=cat==='personal'?personal:equipos; return arr.filter(x=>x.rut===rut); }

/* ----- Detalle de un sujeto (checklist documentos) ----- */
function viewDetalle(){
  const p=nav.proj,f=p.faenaObj,cat=nav.cat; const s=nav.subject; const c=CATS[cat];
  const st=subjectStats(s);
  // ¿esta persona/equipo está acreditándose en más de una faena?
  const recs=personaRecords(cat,s.rut);
  let switchHtml='';
  if(recs.length>1){
    const chips=recs.map(r=>{ const rc=getContrato(r.contrato); const rst=subjectStats(r); const active=r.id===s.id;
      const dot= rst.venc>0?'var(--rojo)':rst.porvenc>0?'var(--naranja)':rst.falta>0?'var(--cyan)':'var(--verde)';
      return `<div class="fchip ${active?'on':''}" onclick="openSubject('${r.contrato}','${cat}','${r.id}')">
        <span class="fd" style="background:${dot}"></span><b>${rc.faenaObj.n}</b><small>${rc.nombre} · ${rst.ok}/${rst.total}</small></div>`;
    }).join('');
    switchHtml=`<div class="fswitch"><div class="fsl">📍 Acreditándose en ${recs.length} faenas — los documentos se cargan por faena:</div><div class="fchips">${chips}</div></div>`;
  }
  let lines='';
  s.docs.forEach((d,i)=>{ const ds=docStatus(d);
    if(ds==='venc') lines+=`<div class="line crit"><span class="i">⛔</span><div><b>${d.t}</b> venció el ${fmt(d.vence)}. Renueva el documento y vuelve a cargarlo.</div></div>`;
    else if(ds==='porvenc') lines+=`<div class="line warn"><span class="i">⏰</span><div><b>${d.t}</b> vence en ${diasPara(d.vence)} días (${fmt(d.vence)}). Programa la renovación.</div></div>`;
  });
  const faltanObl=s.docs.filter(d=>docStatus(d)==='falta'&&d.o);
  if(faltanObl.length) lines+=`<div class="line"><span class="i">📋</span><div>Faltan <b>${faltanObl.length} documentos obligatorios</b>: ${faltanObl.map(d=>d.t).join(', ')}. Súbelos para completar la acreditación.</div></div>`;
  if(!lines) lines=`<div class="line good"><span class="i">✅</span><div>Este ${cat==='personal'?'trabajador':'equipo'} está completamente al día. No requiere acción.</div></div>`;

  const ini = cat==='personal'? s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('') : '🚛';
  let docsHtml=s.docs.map((d,i)=>docRow(s,d,i,cat)).join('');

  // ── Sección EMSIPOR / Licencia Interna Mina (solo conductores en faena LP) ──
  let emsiporHtml='';
  if(cat==='personal' && s.esConductor && s.licencia_interna){
    const li=s.licencia_interna;
    const liEstClr=li.estado==='vigente'?'#15803d':li.estado==='por_vencer'?'#92400e':'#991b1b';
    const liEstBg=li.estado==='vigente'?'#dcfce7':li.estado==='por_vencer'?'#fef3c7':'#fee2e2';
    const liEstTxt=li.estado==='vigente'?'Vigente':li.estado==='por_vencer'?'Por vencer':'Pendiente';
    const liNumHtml=li.num?`<span style="font-family:monospace;font-size:.82rem;color:var(--azul)">${li.num}</span>`:`<span style="color:#991b1b;font-size:.82rem">Sin LIM asignada</span>`;
    const liVenceHtml=li.vence?`<div style="font-size:.75rem;color:var(--gris)">Vence: <b>${li.vence}</b></div>`:'';
    const emsiDocs=s.emsipor_docs||[];
    const emsiOk=emsiDocs.filter(d=>d.estado==='ok').length;
    const emsiPct=emsiDocs.length?Math.round(emsiOk/emsiDocs.length*100):0;
    const emsiRows=emsiDocs.map((d,i)=>{
      const ds=d.estado; const loaded=ds==='ok';
      return `<div class="doc ${loaded?'okdoc':ds}" style="margin-bottom:8px">
        <div class="chk" onclick="toast('EMSIPOR actualizado — demo')">${loaded?'✓':''}</div>
        <div class="body"><h4>${d.t}<span class="${d.o?'obl':'opc'}">${d.o?'Obligatorio':'Opcional'}</span>${platTag(d.plat||'EMSIPOR')}</h4>
          <div class="venceinfo" style="color:${loaded?'var(--verde)':'#8f5223'}">${loaded?'✓ Cargado':'📋 Pendiente de carga'}</div>
          <div class="acts"><label class="upbtn">📎 Subir documento<input type="file" style="display:none" onchange="toast('Documento EMSIPOR cargado')"></label>
          <button class="exbtn" onclick="openExample('${d.ej}')">📄 Ver ejemplo</button></div>
        </div></div>`;
    }).join('');
    emsiporHtml=`
  <div style="background:#dbeafe;border:1.5px solid #93c5fd;border-radius:14px;padding:18px 20px;margin:18px 0">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:8px">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:40px;height:40px;background:#1e3a8a;border-radius:10px;display:grid;place-items:center;font-size:.75rem;font-weight:900;color:#fff">EM</div>
        <div><div style="font-size:.9rem;font-weight:700;color:#1e3a8a">EMSIPOR · Licencia Interna Mina</div>
          <div style="font-size:.73rem;color:#1e40af">Requerido para conductores en Minera Los Pelambres</div></div>
      </div>
      <span style="background:${liEstBg};color:${liEstClr};font-size:.72rem;font-weight:700;padding:4px 10px;border-radius:8px">${liEstTxt}</span>
    </div>
    <div style="display:flex;gap:18px;margin-bottom:14px;flex-wrap:wrap">
      <div><div style="font-size:.7rem;color:#1e40af;font-weight:600">Nº LIM</div>${liNumHtml}${liVenceHtml}</div>
      <div><div style="font-size:.7rem;color:#1e40af;font-weight:600">Proceso EMSIPOR</div>
        <div style="display:flex;align-items:center;gap:6px;margin-top:2px">
          <div style="width:100px;height:6px;background:#bfdbfe;border-radius:3px"><div style="width:${emsiPct}%;height:100%;background:#1e3a8a;border-radius:3px"></div></div>
          <span style="font-size:.78rem;font-weight:700;color:#1e3a8a">${emsiOk}/${emsiDocs.length} docs</span>
        </div>
      </div>
    </div>
    <details style="cursor:pointer">
      <summary style="font-size:.8rem;font-weight:600;color:#1e3a8a;list-style:none;display:flex;align-items:center;gap:6px">
        <span>▶</span> Ver documentos EMSIPOR (${emsiDocs.length} requeridos)
      </summary>
      <div style="margin-top:12px">${emsiRows}</div>
    </details>
  </div>`;
  } else if(cat==='personal' && s.esConductor){
    emsiporHtml=`<div style="background:#fee2e2;border:1.5px solid #fca5a5;border-radius:14px;padding:14px 18px;margin:18px 0">
      <div style="font-size:.85rem;font-weight:700;color:#991b1b">⛔ EMSIPOR requerido — datos no cargados</div>
      <div style="font-size:.75rem;color:#7f1d1d;margin-top:4px">Este conductor debe completar el proceso EMSIPOR para obtener su Licencia Interna Mina y poder operar vehículos dentro de Minera Los Pelambres.</div>
      <button class="btn-primary" style="margin-top:10px;font-size:.78rem" onclick="toast('Iniciar proceso EMSIPOR — demo')">Iniciar proceso EMSIPOR</button>
    </div>`;
  }

  return `<button class="backbtn" onclick="openCat('${p.id}','${cat}')">← Volver a ${c.label.toLowerCase()}</button>
  <div class="dethead"><div class="pic" style="background:${s.color}">${ini}</div>
    <div class="info"><h2>${s.nombre}</h2><small>${s.rut} · ${s.cargo}${s.esConductor?' · <span style="color:#1e3a8a;font-weight:700">🚗 Conductor</span>':''}</small>
      <div style="margin-top:6px;font-size:.84rem"><span class="fbadge">📍 ${f.n}</span> <span style="color:var(--gris)">· ${p.nombre}</span></div></div>
    <div class="prog"><b>${st.pct}%</b><br><small style="color:var(--gris)">${st.ok} de ${st.total} al día</small></div></div>

  ${switchHtml}

  <div class="ai">
    <div class="aih"><div class="ab">IA</div><div><b>Diagnóstico de acreditación · ${f.n}</b><small>Documentos exigidos por el estándar de esta faena</small></div></div>
    ${lines}
  </div>

  ${emsiporHtml}

  <h3 style="font-size:1.05rem;margin-bottom:12px">Documentos requeridos en ${f.n}</h3>
  ${docsHtml}`;
}
function platTag(plat){ return plat?`<span class="plat">📡 ${plat}</span>`:''; }
function docRow(s,d,i,cat){
  const ds=docStatus(d);
  let venceTxt='';
  if(ds==='venc') venceTxt=`<div class="venceinfo" style="color:var(--rojo);font-weight:600">⛔ DOCUMENTO VENCIDO · ${fmt(d.vence)} (hace ${Math.abs(diasPara(d.vence))} días)</div>`;
  else if(ds==='porvenc') venceTxt=`<div class="venceinfo" style="color:var(--naranja-d);font-weight:600">⏰ DOCUMENTO VA A VENCER · ${fmt(d.vence)} (en ${diasPara(d.vence)} días)</div>`;
  else if(ds==='ok'&&d.vence) venceTxt=`<div class="venceinfo" style="color:var(--verde)">✓ Vigente hasta ${fmt(d.vence)}</div>`;
  else if(ds==='ok') venceTxt=`<div class="venceinfo" style="color:var(--verde)">✓ Cargado</div>`;
  else venceTxt=`<div class="venceinfo" style="color:#8f5223">📋 Pendiente de carga</div>`;
  const files=(d.files||[]).map((fn,fx)=>`<span class="file-chip">📄 ${fn} <span class="x" onclick="event.stopPropagation();rmFile('${cat}','${s.id}',${i},${fx})">×</span></span>`).join('');
  return `<div class="doc ${ds==='ok'?'okdoc':ds}">
    <div class="chk" onclick="toggleDoc('${cat}','${s.id}',${i})">${ds!=='falta'?'✓':''}</div>
    <div class="body"><h4>${d.t}${d.o?'<span class="obl">Obligatorio</span>':'<span class="opc">Opcional</span>'}${platTag(d.plat||'SIGA')}</h4>
      ${venceTxt}
      <div class="acts">
        <label class="upbtn">📎 Subir documento<input type="file" style="display:none" onchange="upFile('${cat}','${s.id}',${i},this)"></label>
        <button class="exbtn" onclick="openExample('${d.ej}')">📄 Ver ejemplo</button>
        ${files}
      </div>
    </div></div>`;
}

/* ----- Empresa (checklist contrato) ----- */
function viewEmpresa(){
  const p=nav.proj,f=p.faenaObj; const docs=getEmpresaDocs(p.id);
  let lines='';
  docs.forEach((d,i)=>{const ds=docStatus(d);
    if(ds==='venc') lines+=`<div class="line crit"><span class="i">⛔</span><div><b>${d.t}</b> venció el ${fmt(d.vence)}.</div></div>`;
    else if(ds==='porvenc') lines+=`<div class="line warn"><span class="i">⏰</span><div><b>${d.t}</b> vence en ${diasPara(d.vence)} días.</div></div>`;});
  const faltan=docs.filter(d=>docStatus(d)==='falta'&&d.o);
  if(faltan.length) lines+=`<div class="line"><span class="i">📋</span><div>Faltan <b>${faltan.length} documentos obligatorios</b>: ${faltan.map(d=>d.t).join(', ')}.</div></div>`;
  if(!lines) lines=`<div class="line good"><span class="i">✅</span><div>La documentación de tu empresa está al día.</div></div>`;
  const okN=docs.filter(d=>docStatus(d)==='ok').length;
  const pct=Math.round(okN/docs.length*100);
  let rows=docs.map((d,i)=>docRowEmpresa(p.id,d,i)).join('');
  return `<button class="backbtn" onclick="openProj('${p.id}')">← Volver al contrato</button>
  <div class="dethead"><div class="pic" style="background:${CATS.empresa.color}">🏢</div>
    <div class="info"><h2>Acreditación de Empresa · ${p.nombre}</h2><small>Tiex SpA · ${f.n} · ${f.emp}</small></div>
    <div class="prog"><b>${pct}%</b><br><small style="color:var(--gris)">${okN} de ${docs.length} al día</small></div></div>
  <div class="ai"><div class="aih"><div class="ab">IA</div><div><b>Diagnóstico de acreditación</b><small>Revisado por IA contra el estándar de ${f.n}</small></div></div>${lines}</div>
  <h3 style="font-size:1.05rem;margin-bottom:12px">Documentos requeridos</h3>${rows}`;
}
function docRowEmpresa(fid,d,i){
  const ds=docStatus(d); let venceTxt='';
  if(ds==='venc') venceTxt=`<div class="venceinfo" style="color:var(--rojo);font-weight:600">⛔ DOCUMENTO VENCIDO · ${fmt(d.vence)}</div>`;
  else if(ds==='porvenc') venceTxt=`<div class="venceinfo" style="color:var(--naranja-d);font-weight:600">⏰ DOCUMENTO VA A VENCER · ${fmt(d.vence)} (en ${diasPara(d.vence)} días)</div>`;
  else if(ds==='ok') venceTxt=`<div class="venceinfo" style="color:var(--verde)">✓ ${d.vence?'Vigente hasta '+fmt(d.vence):'Cargado'}</div>`;
  else venceTxt=`<div class="venceinfo" style="color:#8f5223">📋 Pendiente de carga</div>`;
  const files=(d.files||[]).map((fn,fx)=>`<span class="file-chip">📄 ${fn} <span class="x" onclick="event.stopPropagation();rmFileEmp('${fid}',${i},${fx})">×</span></span>`).join('');
  return `<div class="doc ${ds==='ok'?'okdoc':ds}">
    <div class="chk" onclick="toggleDocEmp('${fid}',${i})">${ds!=='falta'?'✓':''}</div>
    <div class="body"><h4>${d.t}${d.o?'<span class="obl">Obligatorio</span>':'<span class="opc">Opcional</span>'}${platTag(d.plat||'SIGA')}</h4>${venceTxt}
    <div class="acts"><label class="upbtn">📎 Subir documento<input type="file" style="display:none" onchange="upFileEmp('${fid}',${i},this)"></label>
    <button class="exbtn" onclick="openExample('${d.ej}')">📄 Ver ejemplo</button>${files}</div></div></div>`;
}

/* =================== ACCIONES DOCS =================== */
function reRender(){ const y=window.scrollY; render(); window.scrollTo(0,y); }
/* ================================================================
   ANÁLISIS IA UNIVERSAL — se dispara al subir cualquier documento
   ================================================================ */
function showIADocModal(filename, docName, context){
  const ctxLabel={empresa:'Documentos de Empresa',personal:'Documentos de Personal',equipo:'Documentos de Equipos / Vehículos',contrato:'Contrato'}[context]||context;
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box" style="max-width:560px;width:95vw">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
      <div style="width:40px;height:40px;background:#dbeafe;border-radius:12px;display:grid;place-items:center;font-size:1.2rem;flex-shrink:0">🤖</div>
      <div>
        <div style="font-size:.98rem;font-weight:700;color:#1E293B">Análisis IA — ${docName}</div>
        <div style="font-size:.74rem;color:#64748b">${filename} · ${ctxLabel}</div>
      </div>
    </div>
    <div id="ia-doc-result">
      <div style="display:flex;align-items:center;gap:12px;padding:16px;background:#eff6ff;border-radius:10px;border:1px solid #bfdbfe">
        <div style="width:22px;height:22px;border:2.5px solid #3D62F5;border-top-color:transparent;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0"></div>
        <div><div style="font-size:.85rem;font-weight:600;color:#1d4ed8">IA analizando documento…</div>
        <div style="font-size:.74rem;color:#3d62f5;margin-top:2px">Verificando legibilidad, campos requeridos y estándar de faena Los Pelambres</div></div>
      </div>
    </div>
    <div style="margin-top:16px;display:flex;justify-content:flex-end">
      <button id="ia-doc-ok-btn" class="btn-primary" style="color:#fff;opacity:.35;cursor:default" disabled onclick="closeModal()">Aceptar</button>
    </div>
  </div></div>`;
  $('#modalroot').innerHTML=html;

  setTimeout(()=>{
    const resultDiv=document.getElementById('ia-doc-result');
    const okBtn=document.getElementById('ia-doc-ok-btn');
    if(!resultDiv) return;

    /* seleccionar alertas aleatorias */
    const pool=[...IA_ALERTAS];
    for(let k=pool.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[pool[k],pool[j]]=[pool[j],pool[k]];}
    const sinProblemas=Math.random()<0.40;
    let alertas, hasError;
    if(sinProblemas){
      alertas=[{nivel:'info',msg:'Documento reconocido correctamente. Todos los campos validados por IA.'},
               {nivel:'info',msg:'Resolución adecuada y sin alteraciones detectadas.'}];
      hasError=false;
    } else {
      const nErr=Math.floor(Math.random()*2);
      const nWarn=Math.floor(Math.random()*2)+1;
      alertas=[...pool.filter(a=>a.nivel==='error').slice(0,nErr),...pool.filter(a=>a.nivel==='warn').slice(0,nWarn)];
      if(!alertas.length) alertas=[pool.find(a=>a.nivel==='warn')];
      hasError=alertas.some(a=>a.nivel==='error');
    }

    const hdrBg=hasError?'#fff5f5':sinProblemas?'#f0fdf4':'#fffbeb';
    const hdrBorder=hasError?'#fca5a5':sinProblemas?'#86efac':'#fde68a';
    const hdrIcon=hasError?'⚠️':sinProblemas?'✅':'🟡';
    const hdrTitle=hasError?'Se detectaron problemas que requieren atención':sinProblemas?'Documento validado correctamente':'Cargado con observaciones menores';
    const hdrColor=hasError?'#b91c1c':sinProblemas?'#15803d':'#92400e';

    const alertRows=alertas.map(a=>`<div style="display:flex;align-items:flex-start;gap:8px;padding:9px 14px;border-bottom:1px solid #f1f5f9;background:${a.nivel==='error'?'#fff5f5':a.nivel==='warn'?'#fffbeb':'#f0fdf4'}">
      <span style="font-size:.9rem;margin-top:1px">${a.nivel==='error'?'🔴':a.nivel==='warn'?'⚠️':'✅'}</span>
      <div style="font-size:.8rem;color:${a.nivel==='error'?'#b91c1c':a.nivel==='warn'?'#92400e':'#15803d'}">${a.msg}</div>
    </div>`).join('');

    resultDiv.innerHTML=`<div style="background:${hdrBg};border:1.5px solid ${hdrBorder};border-radius:10px;overflow:hidden">
      <div style="display:flex;align-items:center;gap:10px;padding:11px 14px;border-bottom:1px solid ${hdrBorder}">
        <div style="width:28px;height:28px;background:${hdrBorder};border-radius:8px;display:grid;place-items:center;font-size:.9rem">${hdrIcon}</div>
        <div style="font-size:.85rem;font-weight:700;color:${hdrColor}">${hdrTitle}</div>
        <span style="margin-left:auto;font-size:.7rem;color:${hdrColor};font-weight:700">${alertas.length} hallazgo(s)</span>
      </div>
      ${alertRows}
    </div>
    ${hasError?`<div style="font-size:.75rem;color:#b91c1c;margin-top:8px;padding:0 2px">⚠ Se recomienda corregir antes de enviar a la plataforma. El documento fue igualmente guardado.</div>`:''}`;

    if(okBtn){okBtn.disabled=false;okBtn.style.opacity='1';okBtn.style.cursor='pointer';}
  }, 1850);
}

function toggleDoc(cat,id,i){ const s=find(cat,id); const d=s.docs[i];
  if(docStatus(d)==='falta'){ d.estado='ok'; if(!d.files.length)d.files=['documento.pdf']; }
  else { d.estado='falta'; d.files=[]; }
  syncSubject(); fsaveSubject(cat,s); persistState(); reRender(); toast('Documento actualizado'); }
function upFile(cat,id,i,inp){ if(!inp.files.length)return; const s=find(cat,id); const docName=s.docs[i].t; const fname=inp.files[0].name; s.docs[i].estado='ok'; s.docs[i].files=[fname]; syncSubject(); fsaveSubject(cat,s); persistState(); reRender(); showIADocModal(fname, docName, cat); }
function rmFile(cat,id,i,fx){ const s=find(cat,id); s.docs[i].files.splice(fx,1); if(!s.docs[i].files.length)s.docs[i].estado='falta'; syncSubject(); fsaveSubject(cat,s); persistState(); reRender(); }
function toggleDocEmp(fid,i){ const d=getEmpresaDocs(fid)[i]; if(docStatus(d)==='falta'){d.estado='ok';if(!d.files.length)d.files=['documento.pdf'];} else {d.estado='falta';d.files=[];} persistState(); reRender(); toast('Documento actualizado'); }
function upFileEmp(fid,i,inp){ if(!inp.files.length)return; const d=getEmpresaDocs(fid)[i]; const docName=d.t; const fname=inp.files[0].name; d.estado='ok'; d.files=[fname]; persistState(); reRender(); showIADocModal(fname, docName, 'empresa'); }
function rmFileEmp(fid,i,fx){ const d=getEmpresaDocs(fid)[i]; d.files.splice(fx,1); if(!d.files.length)d.estado='falta'; persistState(); reRender(); }
// keep nav.subject reference fresh
function syncSubject(){ if(nav.subject){ nav.subject = find(nav.cat,nav.subject.id)||nav.subject; } }

/* =================== AGREGAR NUEVO =================== */
function openAdd(cat,cid){
  const tpl=reqTemplate(cat,cid); const p=getContrato(cid);
  const nombre = cat==='personal'?'trabajador':'equipo';
  const campos = cat==='personal'
    ? `<label>Nombre completo</label><input id="m-nombre" placeholder="Ej: Roberto Díaz Soto">
       <label>RUT</label><input id="m-rut" placeholder="12.345.678-9">
       <label>Cargo</label><input id="m-cargo" placeholder="Ej: Operador de equipo">`
    : `<label>Patente *</label><input id="m-patente" placeholder="Ej: ABCD-12" style="text-transform:uppercase">
       <label>Marca *</label><input id="m-marca" placeholder="Ej: Volvo, Mercedes-Benz, Randon">
       <label>Modelo</label><input id="m-modelo" placeholder="Ej: FH 460, Actros 2653">
       <label>Año</label><input id="m-anio" placeholder="Ej: 2022" type="number" min="1990" max="2030">
       <label>Tipo de vehículo *</label>
       <select id="m-tipo"><option value="">— Seleccione uno —</option><option>Furgón</option><option>Bus</option><option>MINIBUS</option><option>Automóvil</option><option>Camioneta</option><option>JEEP</option><option>Camión</option><option>Camión Pluma</option><option>Camión Aljibe</option><option>Tracto-Camión</option><option>Cama Baja</option><option>Semirremolque</option><option>Rampla Plana</option><option>Grúa</option><option>Grúa Horquilla</option><option>Retroexcavadora</option><option>Motoniveladora</option><option>Equipo de levante</option><option>Equipo de producción</option><option>Otro</option></select>`;
  const lista=tpl.map(r=>`<li>${r.t} ${r.o?'<b style="color:#b91c1c">(obligatorio)</b>':'<span style="color:#b6a791">(opcional)</span>'}</li>`).join('');
  const docLabel = cat==='personal'?'la Cédula de Identidad':'el Padrón o Permiso de Circulación';
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box">
    <h3>Agregar ${nombre}</h3><div class="sub">Se sumará al contrato <b>${p.nombre}</b> (${p.faenaObj.n}). ACREDITTIA generará automáticamente todos los requisitos del estándar.</div>

    <div id="sofia-upload-box" style="border:2px dashed #93c5fd;border-radius:12px;padding:16px;text-align:center;background:#f0f7ff;margin-bottom:18px;cursor:pointer" onclick="document.getElementById('sofia-file-input').click()">
      <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:4px">
        <span style="font-size:1.2rem">✨</span>
        <span style="font-size:.85rem;font-weight:700;color:#1e40af">Crear con Sofía IA</span>
        <span style="font-size:.65rem;background:#dbeafe;color:#1e3a8a;padding:2px 7px;border-radius:6px">AUTOMÁTICO</span>
      </div>
      <div style="font-size:.78rem;color:#64748b">Sube ${docLabel} y Sofía completa el formulario por ti — sin escribir nada a mano.</div>
      <input type="file" accept="image/*,.pdf" style="display:none" id="sofia-file-input" onchange="sofiaExtract('${cat}',this)">
    </div>
    <div style="text-align:center;font-size:.72rem;color:#94a3b8;margin:-10px 0 16px">— o completa el formulario manualmente —</div>

    ${campos}
    <div class="reqpreview"><div class="ph">📋 Requisitos que se crearán (${tpl.length})</div><ul>${lista}</ul></div>
    <div class="row"><button class="cancelbtn" onclick="closeModal()">Cancelar</button>
    <button class="btn-orange" style="color:#fff" onclick="confirmAdd('${cat}','${cid}')">Crear y ver requisitos →</button></div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}

function sofiaExtract(cat,inp){
  if(!inp.files.length) return;
  const box=document.getElementById('sofia-upload-box');
  if(box){
    box.innerHTML=`<div style="display:flex;align-items:center;justify-content:center;gap:10px;padding:6px 0">
      <div style="width:20px;height:20px;border:2.5px solid #3D62F5;border-top-color:transparent;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0"></div>
      <div style="font-size:.83rem;font-weight:600;color:#1d4ed8">Sofía leyendo el documento…</div>
    </div>`;
    box.style.cursor='default'; box.removeAttribute('onclick');
  }
  setTimeout(()=>{
    let fields;
    if(cat==='personal'){
      const NOMBRES=['Roberto Díaz Soto','Manuel Andrés Pizarro','Katherine Soledad Reyes','Cristopher Ignacio Vega','Marcela Alejandra Toro'];
      const CARGOS=['Conductor','Operador de equipo','Mecánico','Supervisor de terreno','Prevencionista de riesgos'];
      const nombre=NOMBRES[Math.floor(Math.random()*NOMBRES.length)];
      const rut=`${Math.floor(Math.random()*9+1)}.${Math.floor(Math.random()*900+100)}.${Math.floor(Math.random()*900+100)}-${Math.floor(Math.random()*9)}`;
      const cargo=CARGOS[Math.floor(Math.random()*CARGOS.length)];
      if($('#m-nombre'))$('#m-nombre').value=nombre;
      if($('#m-rut'))$('#m-rut').value=rut;
      if($('#m-cargo'))$('#m-cargo').value=cargo;
      fields=[['Nombre',nombre],['RUT',rut],['Cargo sugerido',cargo]];
    } else {
      const MARCAS=[['Volvo','FH 460'],['Mercedes-Benz','Actros 2653'],['Scania','R 450'],['Komatsu','FG25']];
      const [marca,modelo]=MARCAS[Math.floor(Math.random()*MARCAS.length)];
      const patente=`${['B','C','D','H','J'][Math.floor(Math.random()*5)]}${['B','C','D','H','J'][Math.floor(Math.random()*5)]}${['X','Y','Z'][Math.floor(Math.random()*3)]}${Math.floor(Math.random()*90+10)}`;
      const anio=2018+Math.floor(Math.random()*7);
      if($('#m-patente'))$('#m-patente').value=patente;
      if($('#m-marca'))$('#m-marca').value=marca;
      if($('#m-modelo'))$('#m-modelo').value=modelo;
      if($('#m-anio'))$('#m-anio').value=anio;
      fields=[['Patente',patente],['Marca / Modelo',marca+' '+modelo],['Año',anio]];
    }
    if(box){
      box.innerHTML=`<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
        <div style="width:26px;height:26px;background:#16a34a;border-radius:8px;display:grid;place-items:center;color:#fff;font-size:.7rem;font-weight:900">✓</div>
        <div style="font-size:.83rem;font-weight:700;color:#166534">Sofía extrajo los datos automáticamente</div>
        <span style="margin-left:auto;font-size:.68rem;color:#16a34a;font-weight:700">96% confianza</span>
      </div>
      ${fields.map(([k,v])=>`<div style="display:flex;gap:8px;font-size:.78rem;margin-bottom:3px;text-align:left"><span style="color:#64748b;min-width:110px">${k}:</span><span style="font-weight:600;color:#1E293B">${v}</span></div>`).join('')}
      <div style="margin-top:6px;font-size:.72rem;color:#166534;text-align:left">✓ Campos completados abajo. Revísalos y crea cuando quieras — no necesitas validar nada más.</div>`;
      box.style.background='#f0fdf4'; box.style.borderColor='#86efac'; box.style.borderStyle='solid';
    }
    toast('✨ Sofía completó el formulario automáticamente');
  },1500);
}
// Sube un Excel/archivo con el checklist de la Carpeta de Arranque y simula la detección IA de
// sus requisitos, dejándolos definidos automáticamente en el vínculo 'arranque' del contrato
// (empresa, personal y equipos), sin que el equipo tenga que tipearlos uno por uno.
function arranqueUploadHandle(cid,inp){
  if(!inp.files.length) return;
  const fname=inp.files[0].name;
  const box=document.getElementById('arranque-upload-'+cid);
  if(box){
    box.innerHTML=`<div style="display:flex;align-items:center;justify-content:center;gap:10px;padding:6px 0">
      <div style="width:20px;height:20px;border:2.5px solid #d97706;border-top-color:transparent;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0"></div>
      <div style="font-size:.83rem;font-weight:600;color:#92400e">Leyendo "${fname}" y detectando requisitos…</div>
    </div>`;
    box.style.cursor='default'; box.removeAttribute('onclick');
  }
  setTimeout(()=>{
    const reqs=platformReqs(cid,'arranque');
    let added=0;
    ['empresa','personal','equipo'].forEach(amb=>{
      ARRANQUE_DETECTED[amb].forEach(item=>{
        const yaExiste=reqs[amb].some(r=>r.t===item.t);
        if(!yaExiste){ reqs[amb].push({id:'ar'+Date.now()+Math.random().toString(36).slice(2,6),t:item.t,o:item.o}); added++; }
      });
    });
    persistState();
    if(box){
      box.innerHTML=`<div style="display:flex;align-items:center;gap:8px;justify-content:center">
        <div style="width:26px;height:26px;background:#16a34a;border-radius:8px;display:grid;place-items:center;color:#fff;font-size:.7rem;font-weight:900">✓</div>
        <div style="font-size:.83rem;font-weight:700;color:#166534">${added?added+' requisitos detectados y agregados':'No se detectaron requisitos nuevos'} desde "${fname}"</div>
      </div>`;
      box.style.background='#f0fdf4'; box.style.borderColor='#86efac';
    }
    toast(added?`✓ ${added} requisitos de Carpeta de Arranque detectados`:'No se detectaron requisitos nuevos en el archivo');
    setTimeout(reRender,650);
  },1500);
}
function confirmAdd(cat,cid){
  let nombre, rut, cargo, extra={};
  if(cat==='personal'){
    nombre=$('#m-nombre').value.trim(); rut=$('#m-rut').value.trim(); cargo=$('#m-cargo').value.trim();
    if(!nombre){ toast('Ingresa el nombre del trabajador'); return; }
  } else {
    const patente=($('#m-patente').value||'').trim().toUpperCase();
    const marca=($('#m-marca').value||'').trim();
    const modelo=($('#m-modelo').value||'').trim();
    const anio=($('#m-anio').value||'').trim();
    const tipo=($('#m-tipo').value||'').trim();
    if(!patente){ toast('Ingresa la patente del equipo'); return; }
    if(!tipo){ toast('Selecciona el tipo de vehículo'); return; }
    nombre=[marca,modelo].filter(Boolean).join(' ') || patente;
    rut=patente;
    cargo=tipo;
    extra={marca,modelo,anio,tipo,patente};
  }
  const arr=cat==='personal'?personal:equipos;
  const id=cat[0]+'n'+Date.now();
  const colors=cat==='personal'?['#2448E0','#3D62F5','#1a3db8','#4F75FF']:['#1E3A8A','#2448E0','#163278','#3D62F5'];
  const nuevo={id,nombre,rut:rut||'—',cargo:cargo||'—',contrato:cid,color:colors[arr.length%colors.length],docs:mkDocs(cat,null,contratoPlat(cid),cid),...extra};
  arr.push(nuevo); persistState(); fsaveSubject(cat,nuevo);
  closeModal();
  toast(`${cat==='personal'?'Trabajador':'Equipo'} agregado con ${nuevo.docs.length} requisitos`);
  openSubject(cid,cat,id);
}

/* nuevo contrato — flujo con mockup IA */
function openNewContratoModal(){
  // Group faenas by empresa for <optgroup>
  const groups={};
  FAENAS.forEach(f=>{ if(!groups[f.grp]) groups[f.grp]=[]; groups[f.grp].push(f); });
  const grpOrder=['AMSA','Lundin','Codelco'];
  const faenasOpts=grpOrder.map(g=>groups[g]
    ?`<optgroup label="${g === 'AMSA' ? 'Antofagasta Minerals (AMSA)' : g === 'Lundin' ? 'Lundin Mining' : 'Codelco'}">`+
      groups[g].map(f=>`<option value="${f.id}"${f.id==='flp'?' selected':''}>${f.n}</option>`).join('')+
     `</optgroup>`:''
  ).join('');
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box" style="max-width:680px;width:95vw">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:4px">
      <div style="width:36px;height:36px;background:#dbeafe;border-radius:10px;display:grid;place-items:center;font-size:1.1rem">📋</div>
      <h3 style="margin:0;font-size:1.05rem">Crear nuevo contrato</h3>
    </div>
    <div class="sub" style="margin-bottom:18px">Define el contrato y selecciona la faena. ACREDITTIA cargará automáticamente los requisitos del estándar del mandante.</div>

    <!-- Sección 1: datos básicos -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px">
      <div><label>Nombre del contrato *</label><input id="m-cnombre" placeholder="Ej: Transporte y Operaciones MLP"></div>
      <div><label>Código / N° contrato</label><input id="m-ccod" placeholder="Ej: TIEX-MLP-TOP-2026"></div>
    </div>
    <label>Faena (mandante) *</label>
    <select id="m-cfaena" onchange="ncPreviewFaena()" style="margin-bottom:18px">${faenasOpts}</select>

    <!-- Subir contrato para análisis IA -->
    <div style="border:2px dashed #bfdbfe;border-radius:12px;padding:18px;text-align:center;background:#f0f7ff;margin-bottom:16px;cursor:pointer" onclick="ncSimulateIA()">
      <div style="font-size:1.4rem;margin-bottom:6px">🤖</div>
      <div style="font-size:.85rem;font-weight:700;color:#1e40af;margin-bottom:4px">Subir contrato para análisis IA <span style="font-size:.7rem;background:#dbeafe;color:#1e3a8a;padding:2px 7px;border-radius:6px;margin-left:6px">BETA</span></div>
      <div style="font-size:.75rem;color:#64748b">Sube el PDF o Word del contrato y la IA detectará automáticamente la faena, empresa mandante y tipo de servicio.</div>
      <div style="margin-top:10px"><span style="background:#1e40af;color:#fff;font-size:.75rem;font-weight:600;padding:6px 16px;border-radius:8px">📎 Seleccionar archivo</span></div>
      <input type="file" accept=".pdf,.doc,.docx" style="display:none" id="nc-file-input">
    </div>

    <!-- Panel IA análisis (oculto hasta simular) -->
    <div id="nc-ia-panel" style="display:none;background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;padding:14px;margin-bottom:16px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
        <div style="width:28px;height:28px;background:#16a34a;border-radius:8px;display:grid;place-items:center;color:#fff;font-size:.75rem;font-weight:900">IA</div>
        <div style="font-size:.85rem;font-weight:700;color:#166534">Análisis completado — datos detectados</div>
        <span style="margin-left:auto;font-size:.7rem;color:#16a34a">✓ 98% confianza</span>
      </div>
      ${[['Mandante','Minera Los Pelambres (Antofagasta Minerals)'],['Faena','Los Pelambres — IV Región'],['Tipo de servicio','Transporte de carga y operaciones mineras'],['Empresa contratista','Tiex SpA'],['Fecha inicio','01/01/2026'],['Fecha término','31/12/2027']].map(([k,v])=>`<div style="display:flex;gap:8px;font-size:.78rem;margin-bottom:4px"><span style="color:#64748b;min-width:130px">${k}:</span><span style="font-weight:600;color:#1E293B">${v}</span></div>`).join('')}
      <div style="margin-top:8px;font-size:.73rem;color:#166534">✓ Los datos han sido pre-llenados en el formulario. Puedes editarlos antes de crear.</div>
    </div>

    <!-- Preview requisitos de la faena -->
    <div id="nc-req-preview" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:18px">
      <div style="font-size:.82rem;font-weight:700;color:#1E293B;margin-bottom:10px">📋 Requisitos que se crearán para esta faena</div>
      <div id="nc-req-content"></div>
    </div>

    <div class="row">
      <button class="cancelbtn" onclick="closeModal()">Cancelar</button>
      <button class="btn-orange" style="color:#fff" onclick="confirmContratoNew()">Crear contrato →</button>
    </div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
  ncPreviewFaena();
}

function ncSimulateIA(){
  const uploadArea=document.querySelector('#modalroot [onclick="ncSimulateIA()"]');
  if(uploadArea){
    uploadArea.innerHTML=`<div style="display:flex;align-items:center;justify-content:center;gap:10px;padding:6px 0">
      <div style="width:20px;height:20px;border:2.5px solid #3D62F5;border-top-color:transparent;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0"></div>
      <div style="font-size:.83rem;font-weight:600;color:#1d4ed8">IA leyendo contrato…</div>
    </div>`;
    uploadArea.style.cursor='default';
    uploadArea.removeAttribute('onclick');
  }
  setTimeout(()=>{
    const panel=$('#nc-ia-panel'); if(!panel) return;
    /* pre-llenar campos */
    const fn=$('#m-cnombre'); const fc=$('#m-ccod'); const ff=$('#m-cfaena');
    if(fn&&!fn.value) fn.value='Transporte y Operaciones MLP';
    if(fc&&!fc.value) fc.value='TIEX-MLP-TOP-2026';
    if(ff){ ff.value='flp'; ncPreviewFaena(); }
    /* mostrar panel con observaciones del contrato */
    const contAlerts=[
      {nivel:'info', msg:'Mandante identificado: Minera Los Pelambres (Antofagasta Minerals).'},
      {nivel:'info', msg:'Empresa contratista identificada: Tiex SpA — RUT 76.543.210-9.'},
      {nivel:'info', msg:'Tipo de servicio: Transporte de carga y operaciones. Faena: Los Pelambres IV Región.'},
      {nivel:'warn', msg:'Fecha de término no encontrada en el documento. Se usará 31/12/2027 por defecto — verificar.'},
      {nivel:'warn', msg:'No se detectó cláusula de renovación automática. Se asumirá contrato sin renovación.'},
    ];
    const alertRows=contAlerts.map(a=>`<div style="display:flex;align-items:flex-start;gap:8px;padding:7px 12px;border-bottom:1px solid #d1fae5;background:${a.nivel==='warn'?'#fffbeb':'#f0fdf4'}">
      <span style="font-size:.85rem;margin-top:1px">${a.nivel==='warn'?'⚠️':'✅'}</span>
      <div style="font-size:.78rem;color:${a.nivel==='warn'?'#92400e':'#15803d'}">${a.msg}</div>
    </div>`).join('');
    panel.innerHTML=`<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
      <div style="width:28px;height:28px;background:#16a34a;border-radius:8px;display:grid;place-items:center;color:#fff;font-size:.75rem;font-weight:900">IA</div>
      <div style="font-size:.85rem;font-weight:700;color:#166534">Análisis completado — contrato leído</div>
      <span style="margin-left:auto;font-size:.7rem;color:#16a34a;font-weight:700">97% confianza</span>
    </div>
    <div style="border-radius:8px;overflow:hidden;border:1px solid #86efac;margin-bottom:10px">${alertRows}</div>
    <div style="font-size:.73rem;color:#166534">✓ Datos pre-llenados en el formulario. Puedes editarlos antes de crear el contrato.</div>`;
    panel.style.display='block';
    if(uploadArea) uploadArea.style.display='none';
  }, 2000);
}

function ncPreviewFaena(){
  const fid=$('#m-cfaena')?.value; if(!fid)return;
  const f=getFaena(fid);
  const cont=$('#nc-req-content'); if(!cont)return;
  const items=[
    {cat:'🏢 Empresa',reqs:REQ_EMPRESA,color:'#dbeafe',tc:'#1e40af'},
    {cat:'👤 Personal (c/u)',reqs:REQ_PERSONAL,color:'#dcfce7',tc:'#166534'},
    {cat:'🚛 Equipo (c/u)',reqs:REQ_EQUIPO,color:'#fef3c7',tc:'#92400e'},
    {cat:'🪪 EMSIPOR conductores',reqs:REQ_EMSIPOR,color:'#ede9fe',tc:'#5b21b6'},
  ];
  cont.innerHTML=`<div style="font-size:.75rem;color:#64748b;margin-bottom:8px">Faena seleccionada: <b style="color:#1E293B">${f.n} — ${f.emp}</b></div>`+
  items.map(it=>`<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
    <span style="background:${it.color};color:${it.tc};font-size:.7rem;font-weight:700;padding:2px 8px;border-radius:6px;min-width:160px">${it.cat}</span>
    <span style="font-size:.75rem;color:#1E293B">${it.reqs.length} documentos</span>
    <span style="font-size:.7rem;color:#64748b">(${it.reqs.filter(r=>r.o).length} obligatorios · ${it.reqs.filter(r=>!r.o).length} opcionales)</span>
  </div>`).join('');
}

function confirmContratoNew(){
  const nombre=$('#m-cnombre').value.trim();
  const cod=$('#m-ccod').value.trim();
  const fid=$('#m-cfaena').value;
  if(!nombre){ toast('Ingresa el nombre del contrato'); return; }
  if(!fid){ toast('Selecciona la faena'); return; }
  const id='c'+Date.now();
  const nCont={id,nombre,cod:cod||'S/N',faena:fid};
  CONTRATOS.push(nCont); fsaveContrato(nCont);
  empresaState[id]=mkDocs('empresa',null,contratoPlat(id),id);
  persistState();
  closeModal(); toast('✓ Contrato creado con todos los requisitos de '+getFaena(fid).n);
  openProj(id);
}

/* nuevo contrato en una faena (legacy — redirige al nuevo modal) */
function openNewContrato(fid){
  openNewContratoModal();
  // pre-select the faena after modal renders
  setTimeout(()=>{ const sel=$('#m-cfaena'); if(sel){sel.value=fid;ncPreviewFaena();} },50);
}
function confirmContrato(fid){
  confirmContratoNew();
}
function closeModal(){ $('#modalroot').innerHTML=''; }

/* =================== DOCUMENTO EJEMPLO =================== */
/* Mapa ej-key → archivo PDF de ejemplo */
const EJ_PDF={
  contrato:'assets/docs/ejemplo_contrato.pdf', anexo:'assets/docs/ejemplo_anexo.pdf',
  altura:'assets/docs/ejemplo_salud.pdf',      examen:'assets/docs/ejemplo_salud.pdf',
  induccion:'assets/docs/ejemplo_induccion.pdf', irlmina:'assets/docs/ejemplo_irlmina.pdf',
  odi:'assets/docs/ejemplo_odi.pdf',           rioshs:'assets/docs/ejemplo_rioshs.pdf',
  curso:'assets/docs/ejemplo_curso.pdf',       consentimiento:'assets/docs/ejemplo_consentimiento.pdf',
  residencia:'assets/docs/ejemplo_residencia.pdf', estudios:'assets/docs/ejemplo_estudios.pdf',
  finiquito:'assets/docs/ejemplo_finiquito.pdf',   licencia:'assets/docs/ejemplo_cedula.pdf',
  psico:'assets/docs/ejemplo_salud.pdf',       f07:'assets/docs/ejemplo_contrato.pdf',
  revtec:'assets/docs/ejemplo_contrato.pdf',   soap:'assets/docs/ejemplo_contrato.pdf',
  gps:'assets/docs/ejemplo_contrato.pdf',      mantencion:'assets/docs/ejemplo_contrato.pdf',
  seguro:'assets/docs/ejemplo_contrato.pdf',   f30:'assets/docs/ejemplo_contrato.pdf',
  mutual:'assets/docs/ejemplo_contrato.pdf',   programa:'assets/docs/ejemplo_contrato.pdf',
  sii:'assets/docs/ejemplo_contrato.pdf',      circulacion:'assets/docs/ejemplo_contrato.pdf',
  extintor:'assets/docs/ejemplo_contrato.pdf', barra:'assets/docs/ejemplo_contrato.pdf',
  checklist:'assets/docs/ejemplo_contrato.pdf',gases:'assets/docs/ejemplo_contrato.pdf',
};

function openExample(ej){
  const e=EJEMPLOS[ej]||{nombre:'Documento',campos:[['Campo','—']],tip:'Documento requerido por la faena.'};
  const pdfFile=EJ_PDF[ej]||'assets/docs/ejemplo_contrato.pdf';

  /* Notas de qué debe incluir */
  const notasHtml=(e.notas||[]).map(n=>`<div style="display:flex;align-items:flex-start;gap:6px;font-size:.76rem;color:#166534;margin-bottom:4px"><span style="flex-shrink:0;margin-top:1px">✓</span><span>${n.replace(/^✓\s*/,'')}</span></div>`).join('');

  /* Laboratorios */
  const labsHtml=e.labs?`<div style="margin-top:14px">
    <div style="font-size:.78rem;font-weight:700;color:#1e3a8a;margin-bottom:6px">🏥 Centros médicos aceptados por Los Pelambres</div>
    ${e.labs.map(l=>`<div style="display:flex;align-items:flex-start;gap:8px;padding:6px 10px;background:#f0f7ff;border-radius:7px;border:1px solid #dbeafe;margin-bottom:5px">
      <div style="flex:1"><div style="font-size:.76rem;font-weight:600;color:#1E293B">${l.nom}</div><div style="font-size:.68rem;color:#64748b">${l.loc}</div></div>
      <span style="background:#dcfce7;color:#16a34a;font-size:.62rem;font-weight:700;padding:1px 6px;border-radius:5px;white-space:nowrap">${l.cert}</span>
    </div>`).join('')}
    <div style="font-size:.68rem;color:#94a3b8;margin-top:4px;font-style:italic">Lista 2026 — consultar en SIGA para actualizaciones.</div>
  </div>`:'';

  /* Talleres */
  const talleresHtml=e.talleres?`<div style="margin-top:14px">
    <div style="font-size:.78rem;font-weight:700;color:#7c2d12;margin-bottom:6px">🔧 ${e.tallerLabel||'Talleres autorizados por Los Pelambres'}</div>
    ${e.talleres.map(t=>`<div style="display:flex;align-items:flex-start;gap:8px;padding:6px 10px;background:#fff7ed;border-radius:7px;border:1px solid #fed7aa;margin-bottom:5px">
      <div style="flex:1"><div style="font-size:.76rem;font-weight:600;color:#1E293B">${t.nom}</div><div style="font-size:.68rem;color:#64748b">${t.loc}</div></div>
      <span style="background:#ffedd5;color:#9a3412;font-size:.62rem;font-weight:700;padding:1px 6px;border-radius:5px;white-space:nowrap">${t.cert}</span>
    </div>`).join('')}
    <div style="font-size:.68rem;color:#94a3b8;margin-top:4px;font-style:italic">Taller no autorizado invalida el certificado en garita MLP.</div>
  </div>`:'';

  const html=`<div class="modal" onclick="if(event.target===this)closeModal()">
    <div class="box" style="max-width:1000px;width:96vw;padding:0;overflow:hidden;border-radius:18px;max-height:92vh;display:flex;flex-direction:column">

      <!-- header -->
      <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-bottom:1px solid #e2e8f0;background:#fff;flex-shrink:0">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:36px;height:36px;background:#dbeafe;border-radius:10px;display:grid;place-items:center;font-size:1rem">📄</div>
          <div>
            <div style="font-size:.95rem;font-weight:700;color:#1E293B">Ejemplo: ${e.nombre}</div>
            <div style="font-size:.72rem;color:#64748b">Documento modelo — Minera Los Pelambres${e.ref?` · ${e.ref}`:''}</div>
          </div>
        </div>
        <button onclick="closeModal()" style="background:#f1f5f9;border:none;border-radius:8px;width:30px;height:30px;font-size:1rem;cursor:pointer;color:#64748b">✕</button>
      </div>

      <!-- body: split -->
      <div style="display:flex;flex:1;overflow:hidden;min-height:0">

        <!-- izquierda: visor PDF -->
        <div style="flex:1.1;border-right:1px solid #e2e8f0;display:flex;flex-direction:column;background:#f8fafc;min-width:0">
          <div style="padding:8px 14px;background:#1E293B;display:flex;align-items:center;justify-content:space-between;flex-shrink:0">
            <span style="font-size:.74rem;font-weight:700;color:#94a3b8">DOCUMENTO DE EJEMPLO · ${e.nombre.toUpperCase()}</span>
            <span style="font-size:.65rem;background:#3D62F5;color:#fff;padding:2px 8px;border-radius:5px">DEMO</span>
          </div>
          <iframe src="${pdfFile}" style="flex:1;border:none;width:100%;min-height:400px" title="Ejemplo: ${e.nombre}"></iframe>
        </div>

        <!-- derecha: tips y notas -->
        <div style="width:330px;flex-shrink:0;overflow-y:auto;padding:16px 18px;background:#fff">

          <!-- qué debe incluir -->
          ${notasHtml?`<div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:10px;padding:11px 13px;margin-bottom:12px">
            <div style="font-size:.78rem;font-weight:700;color:#15803d;margin-bottom:7px">✅ Qué debe incluir</div>
            ${notasHtml}
          </div>`:''}

          <!-- tip ACREDITTIA -->
          <div style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:10px;padding:11px 13px;margin-bottom:4px">
            <div style="font-size:.76rem;font-weight:700;color:#92400e;margin-bottom:5px">💡 Recomendación ACREDITTIA</div>
            <div style="font-size:.76rem;color:#78350f;line-height:1.5">${e.tip}</div>
          </div>

          ${labsHtml}
          ${talleresHtml}

          <button class="btn-primary" style="color:#fff;width:100%;margin-top:16px;padding:10px" onclick="closeModal()">Entendido →</button>
        </div>

      </div>
    </div>
  </div>`;
  $('#modalroot').innerHTML=html;
}

/* =================== TOAST =================== */
let toastT;
function toast(m){ const t=$('#toast'); t.textContent=m; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2200); }


/* =================== HERO VIDEO CAROUSEL =================== */
const HERO_VIDEOS = [
  {
    src: 'https://videos.pexels.com/video-files/6794002/6794002-hd_1920_1080_24fps.mp4',
    label: '⛏️ Gran Minería', stat: '100%', txt: 'Cobertura de requisitos por faena'
  },
  {
    src: 'https://videos.pexels.com/video-files/3611040/3611040-hd_1920_1080_30fps.mp4',
    label: '💨 Energía Eólica', stat: '30+', txt: 'Proyectos de energía en Chile'
  },
  {
    src: 'https://videos.pexels.com/video-files/9584827/9584827-hd_1920_1080_25fps.mp4',
    label: '☀️ Energía Solar', stat: '24/7', txt: 'Monitoreo activo de documentos'
  }
];
let _heroIdx = 0;
let _heroActive = 'a'; // 'a' or 'b'

function initHeroVideo(){
  const vidA = document.getElementById('hero-vid-a');
  if (!vidA) return;
  vidA.volume = 0;
  // Preload next video
  preloadNext();
}

function preloadNext(){
  const nextIdx = (_heroIdx + 1) % HERO_VIDEOS.length;
  const inactive = _heroActive === 'a' ? 'hero-vid-b' : 'hero-vid-a';
  const vidNext = document.getElementById(inactive);
  if (vidNext) {
    vidNext.src = HERO_VIDEOS[nextIdx].src;
    vidNext.load();
    vidNext.volume = 0;
  }
}

function cycleHeroVideo(){
  _heroIdx = (_heroIdx + 1) % HERO_VIDEOS.length;
  const data = HERO_VIDEOS[_heroIdx];
  const activeId  = 'hero-vid-' + _heroActive;
  const inactiveId = 'hero-vid-' + (_heroActive === 'a' ? 'b' : 'a');
  const vidActive   = document.getElementById(activeId);
  const vidInactive = document.getElementById(inactiveId);

  if (!vidActive || !vidInactive) return;

  // Fade in the preloaded next video
  vidInactive.classList.remove('hidden-vid');
  vidInactive.play().catch(()=>{});
  vidInactive.onended = cycleHeroVideo;

  // Fade out current
  setTimeout(()=>{ vidActive.classList.add('hidden-vid'); vidActive.onended = null; }, 800);

  // Swap active
  _heroActive = _heroActive === 'a' ? 'b' : 'a';

  // Update labels
  const label = document.getElementById('hero-sector');
  const num   = document.getElementById('hero-stat-num');
  const txt   = document.getElementById('hero-stat-txt');
  if(label) label.textContent = data.label;
  if(num)   num.textContent   = data.stat;
  if(txt)   txt.textContent   = data.txt;

  // Preload next
  preloadNext();
}

// Init when DOM is ready
(function waitForDOM(){
  if(document.getElementById('hero-vid-a')){ initHeroVideo(); }
  else { setTimeout(waitForDOM, 200); }
})();

/* =================== LANDING i18n (ES/EN) =================== */
const I18N_ES = {};
const I18N_EN = {
  'nav.agentes':'AI Agents',
  'nav.red':'Authorized Network',
  'nav.como':'How It Works',
  'nav.plataformas':'Platforms',
  'nav.sectores':'Sectors',
  'nav.laplataforma':'The Platform',
  'nav.login':'Log in',
  'nav.cta':'Start free →',
  'hero.tag':'⛏️ AI AGENTS · ALL YOUR PLATFORMS · MINING CHILE',
  'hero.h1':'YOUR ACCREDITATION,<br><span class="hl">ALL IN ONE PLACE</span>',
  'hero.desc':'Monitor every accreditation — no matter the client\'s platform — from a single panel. Our <b style="color:#25D366">AI Agents</b> follow up with each worker by WhatsApp and phone, so your team stops chasing paperwork.',
  'hero.lbl1':'Where do you want to get accredited?',
  'hero.selfaena':'Select the worksite or project',
  'hero.lbl2':'What do you want to accredit?',
  'hero.tipo0':'People or Equipment',
  'hero.tipo1':'👷 People',
  'hero.tipo2':'🚛 Equipment',
  'hero.tipo3':'🏢 Company (documents)',
  'hero.tipo4':'📋 Everything (company + people + equipment)',
  'hero.lbl3':'What type of equipment?',
  'hero.btn':'Get started →',
  'hero.stat1':'Worksites currently integrated',
  'hero.stat2':'Visibility of your active accreditations',
  'hero.stat3':'Reduction in accreditation staff',
  'hero.stat4':'Automatic expiration monitoring',
  'hero.sofianame':'Sofía · AI Assistant',
  'hero.sofiatxt':'Hi! 👋 I\'m Sofía. I\'ll walk you through accrediting step by step at any integrated worksite.',
  'agia.label':'OUR ADVANTAGE · AI AGENTS',
  'agia.h2':'Your team no longer has to chase<br>anyone down. The AI Agents do it.',
  'agia.p':'We\'re not just a platform that reviews documents. Every worker has an <b style="color:#F1F5F9">AI Accreditation Agent</b> assigned who contacts them by <b style="color:#F1F5F9">WhatsApp, email and phone call</b> — to request documents, remind them of expirations, and schedule exams or courses, before it becomes a problem at the gate.',
  'agia.pill1':'💬 WhatsApp',
  'agia.pill2':'📧 Email',
  'agia.pill3':'📞 Phone call',
  'agia.pill4':'🗓️ Schedules exams and courses',
  'agia.f1t':'Requests documents via WhatsApp and email',
  'agia.f1d':'The agent writes directly to the worker asking for the pending document or course, and follows up on whichever channel replies until it\'s resolved.',
  'agia.f2t':'Reminds about expirations before they become a problem',
  'agia.f2d':'Exams, licenses and courses about to expire are flagged days in advance — not after the worker is already turned away at the gate.',
  'agia.f3t':'Schedules exams and courses on its own',
  'agia.f3d':'Coordinates the time with the authorized provider and proposes it to the worker — once confirmed, it\'s booked without anyone having to call.',
  'agia.f4t':'Calls when there\'s no response',
  'agia.f4d':'If the worker doesn\'t reply to the message or email, the AI follows up with a phone call — without your accreditation team having to dial a number.',
  'agia.s1':'channels per worker<br>WhatsApp · Email · Call',
  'agia.s2':'agents active<br>no shifts, no schedule',
  'agia.s3':'manual calls<br>from your team',
  'agia.feedtitle':'Agents working right now',
  'agia.feed1':'WhatsApp · Rodrigo M. — exam reminder sent',
  'agia.feed2':'Call · Camila R. — scheduling height exam',
  'agia.feed3':'Email · Diego P. — requesting driver\'s license',
  'agia.chatname':'AI Accreditation Agent',
  'agia.chatstatus':'● Active on WhatsApp',
  'agia.chat1':'Hi Rodrigo 👋 your height exam expires in 5 days for Los Pelambres. Do you already have an appointment booked?',
  'agia.chat2':'Not yet, I hadn\'t seen the message',
  'agia.chat3':'No problem. I have an open slot at Mutual Los Andes tomorrow 9:00 AM. If you don\'t confirm today, I\'ll call you. 📞',
  'agia.chat4':'✅ Document received and validated. Contract CT-45641 up to date.',
  'red.label':'AUTHORIZED PROVIDER NETWORK',
  'red.h2':'Don\'t search on your own.<br>We connect you with who\'s already authorized.',
  'red.p':'Every worksite requires occupational exams and equipment inspections to be done with providers authorized by the client. ACREDITTIA knows exactly who they are at each worksite and connects you directly with them — no searching, no calling one by one.',
  'red.f1t':'Labs authorized per worksite',
  'red.f1d':'Mutual, ACHS or others: we show you which ones are authorized for occupational exams at each worksite and connect you to book an appointment.',
  'red.f2t':'Authorized shops for visual inspection',
  'red.f2d':'When equipment needs a visual inspection for its standard, we connect you with the shops authorized by that worksite to coordinate the review.',
  'red.f3t':'Equipment-standard companies',
  'red.f3d':'If your crane, lift or excavator needs adjustments, we connect you with companies specialized in bringing your machinery up to the client\'s exact standard.',
  'red.cardtitle':'Authorized providers near you',
  'red.row1':'✓ Authorized · Los Pelambres',
  'red.cta1':'Book →',
  'red.row2':'✓ Authorized · Centinela',
  'red.cta2':'Coordinate →',
  'red.row3':'✓ Authorized · El Teniente',
  'red.cta3':'Request →',
  'vid.label':'SEE HOW IT WORKS',
  'vid.h2':'A platform built<br>for any industry',
  'vid.p':'Full integration with every worksite, AI that reviews your documents, and total visibility of all your projects — from a single place.',
  'vid.ready':'Ready to integrate your first worksite?',
  'vid.cta':'Request access →',
  'hero.grp.mineria':'── LARGE-SCALE MINING ──',
  'hero.grp.eolica':'── WIND ENERGY ──',
  'hero.grp.solar':'── SOLAR ENERGY ──',
  'hero.grp.agro':'── AGRICULTURE ──',
  'hero.grp.salmon':'── SALMON FARMING ──',
  'hero.grp.constr':'── CONSTRUCTION ──',
  'hero.grp.otro':'── OTHER ──',
  'hero.grp.otroval':'Other project / worksite',
  'awp.badge':'9 worksites already in production',
  'awp.h1':'AI-powered accreditation, without overhauling your team.',
  'awp.p':'ACREDITTIA deploys AI Accreditation Agents that work inside the platforms you already use — Workmate, SIGA, Metacontratas, Pronexo, AQS — reviewing documents, contacting workers and updating your contracts, every day.',
  'awp.cta':'Start free →',
  'awp.breadcrumb':'\n          <svg style="width:14px;height:13px;flex-shrink:0" viewBox="0 0 100 92" xmlns="http://www.w3.org/2000/svg"><path d="M50 6 L92 80 L66 80 L50 42 L34 80 L8 80 Z" fill="#3D62F5"/></svg>\n          <span>AI Agents</span><span>/</span><span style="color:#0F172A;font-weight:700">Accreditation Agent</span>\n        ',
  'awp.cardtitle':'AI Accreditation Agent',
  'awp.carddesc':'Detects expirations, contacts the worker and updates the contract before it becomes a problem at the gate.',
  'awp.runbtn':'▶ Run',
  'awp.editbtn':'Edit',
  'awp.stat1':'<span style="color:#94A3B8">Alerts this week</span><b style="color:#0F172A">11</b>',
  'awp.stat2':'<span style="color:#94A3B8">Awaiting confirmation</span><b style="color:#0F172A">1</b>',
  'awp.st1':'<span style="color:#94A3B8">Status</span><b style="color:#16A34A">Active</b>',
  'awp.st2':'<span style="color:#94A3B8">Role</span><b style="color:#0F172A">Accreditation</b>',
  'awp.st3':'<span style="color:#94A3B8">Cadence</span><b style="color:#0F172A">Every day 8:00 AM</b>',
  'awp.st4':'<span style="color:#94A3B8">Next run</span><b style="color:#0F172A">in 21 hours</b>',
  'awp.systems':'Systems',
  'awp.tabsrow':'\n              <span style="color:#0F172A;border-bottom:2px solid #3D62F5;padding-bottom:9px;margin-bottom:-11px">Activity</span>\n              <span>Chat</span><span>Runs</span><span>Findings</span><span>Integrations</span><span>Settings</span>\n            ',
  'awp.act1t':'Run started <span style="color:#94A3B8;font-weight:600">· 8:00 AM</span>',
  'awp.act1d':'Daily review of expirations across all active contracts.',
  'awp.act2t':'Alert detected <span style="color:#94A3B8;font-weight:600">· 8:01 AM</span>',
  'awp.act2d':'Height exam expires in 5 days — Rodrigo P., Los Pelambres.',
  'awp.tag1':'contract · flp01',
  'awp.tag2':'risk · height',
  'awp.act3t':'Data point <span style="color:#94A3B8;font-weight:600">· 8:02 AM</span>',
  'awp.act3d':'His previous exam <b style="color:#0F172A">expired 5 days ago</b>.',
  'awp.act4t':'Contacted the worker <span style="color:#94A3B8;font-weight:600">· 8:03 AM</span> <span style="background:#EEF2FF;color:#3D62F5;font-size:.6rem;font-weight:700;padding:2px 6px;border-radius:6px;margin-left:4px">whatsapp.send</span>',
  'awp.act4d':'Sent the alert and available exam time slots to Rodrigo via WhatsApp.',
  'awp.act5t':'Finding <span style="color:#94A3B8;font-weight:600">· 9:00 AM</span>',
  'awp.act5d':'Mutual Los Andes has an available slot tomorrow at 9:00 AM.',
  'awp.act6t':'Escalated — needs review <span style="color:#94A3B8;font-weight:600">· 9:15 AM</span>',
  'awp.act6d':'Rodrigo didn\'t confirm within 24h, so it paused and notified the contract manager.',
  'awp.sc1':'Exams',
  'awp.sc2':'Courses',
  'awp.sc3':'CV / Résumé',
  'orbit.label':'REAL INTEGRATION',
  'orbit.h2':'One single platform,<br>connected to every industry.',
  'orbit.p':'ACREDITTIA is 100% integrated with the platforms, processes and forms of Chile\'s leading mining, energy, agriculture and construction worksites — with AI that understands the real workflow of each one.',
  'wf.eyebrow':'<span class="wf-livedot" style="width:6px;height:6px;border-radius:50%;background:#25D366;display:inline-block"></span>SEE A LIVE WORKFLOW',
  'wf.h2':'Watch an AI Agent at work',
  'wf.p':'An occupational exam expires in 5 days. An AI Accreditation Agent detects the alert, contacts the worker via WhatsApp, books the appointment, validates the new document and gets the contract up to date — without your team writing a single message.',
  'wf.live':'<span class="wf-livedot" style="width:6px;height:6px;border-radius:50%;background:#16A34A;display:inline-block"></span>LIVE',
  'wf.title':'Height exam expiring — Rodrigo P.',
  'wf.secsago':'· <span id="wfSecs">0</span> seconds ago',
  'wf.autobadge':'AUTOMATIC',
  'wf.doinglabel':'What the agent is doing',
  'wf.s0t':'Detects expiration in 5 days<span style="background:#DCFCE7;color:#166534;font-size:.55rem;font-weight:800;letter-spacing:.05em;padding:2px 6px;border-radius:8px;margin-left:6px">TRIGGER</span>',
  'wf.s0d':'Rodrigo\'s height exam, Los Pelambres contract',
  'wf.s1t':'Contacts the worker via WhatsApp',
  'wf.s1d':'Notifies him of the expiration and asks him to confirm a time',
  'wf.s2t':'Books a time slot at Mutual Los Andes',
  'wf.s2d':'Awaiting the worker\'s confirmation',
  'wf.s3t':'Validates the new document with AI',
  'wf.s4t':'Updates the contract on the platform',
  'wf.alertlabel':'The alert that triggered it',
  'wf.alerttitle':'ACREDITTIA · 24/7 monitoring',
  'wf.alertdesc':'Height exam expires in 5 days — Rodrigo P., Los Pelambres contract. No action from the manager.',
  'wf.nowlabel':'Right now',
  'wf.leg1':'<span style="width:7px;height:7px;border-radius:50%;background:#CBD5E1;display:inline-block"></span>PENDING',
  'wf.leg2':'<span style="width:7px;height:7px;border-radius:50%;background:#3D62F5;display:inline-block"></span>IN PROGRESS',
  'wf.leg3':'<span style="width:7px;height:7px;border-radius:50%;background:#16A34A;display:inline-block"></span>DONE',
  'fsc.label':'WHERE WE WORK',
  'fsc.h2':'100% integrated worksites. One single place to get accredited.',
  'fsc.p':'At these 9 worksites, we already have the workflow and platforms fully mapped: direct integration, no manual steps. Don\'t see your worksite? It can be integrated too: our AI reads the manuals and regulations, and you can add the specific requirements for any other worksite yourself.',
  'fsc.d.flp':'Coquimbo Region — one of the largest copper mines in Chile.',
  'fsc.d.fcen':'Antofagasta Region — large-scale copper and gold operation.',
  'fsc.d.fant':'Antofagasta Region — low-grade copper deposit with heap leaching.',
  'fsc.d.fzal':'Antofagasta Region — copper mine operated jointly with Barrick.',
  'fsc.d.fcan':'Atacama Region — underground and open-pit copper operation.',
  'fsc.d.fcas':'Atacama Region — copper and molybdenum deposit.',
  'fsc.d.ften':'O\'Higgins Region — the largest underground copper mine in the world.',
  'fsc.d.fand':'Valparaíso Region — one of the highest-altitude copper operations in the world.',
  'fsc.energtag':'<div class="fsc-card-badge"><img src="assets/brand/logo_repsol.svg" alt="Repsol"><span>REPSOL</span></div><span class="fsc-card-tag">METACONTRATAS</span>',
  'fsc.d.feol':'Antofagasta Region — Repsol wind farm in the desert, on-site personnel accreditation.',
  'hub.label':'ACCREDITATION ECOSYSTEM',
  'hub.h2':'ACREDITTIA: the hub that connects<br>clients and platforms',
  'hub.p':'Your company accredits at the leading worksites in Chile. Each worksite uses its own accreditation platform. ACREDITTIA connects all of them from a single screen.',
  'hub.leg1':'Worksite / Client',
  'hub.leg2':'Accreditation Platform',
  'hub.leg3':'Real-time data flow',
  'hub.ymas':'And more coming: <strong style="color:var(--azul)">BHP Escondida, Collahuasi, Los Bronces, Anglo American, Teck, Antapaccay</strong> and any other worksite — all connectable from ACREDITTIA.',
  'stats.label':'WHY ACREDITTIA',
  'stats.h2':'We\'re not just an AI that reads a manual.<br>We integrate the worksite 100%.',
  'stats.p':'We work with industry professionals to fully integrate each worksite: platforms, processes, forms, formats, contacts and the client\'s emails. We understand the workflow from start to finish — and that\'s what gives our AI the real context to guide you through every accreditation. The result: a smaller team, more speed, fewer errors. And it doesn\'t just wait around: our AI Accreditation Agents contact each worker directly via WhatsApp and phone call so pending documents and courses get resolved on their own.',
  'stats.n1':'<b>100%</b><span>Full integration of every worksite: processes, platforms, forms and contacts</span>',
  'stats.n2':'<b>-80%</b><span>Reduction in accreditation staff thanks to AI</span>',
  'stats.n3':'<b>1 single</b><span>Platform where you manage all your active worksites</span>',
  'stats.n4':'<b>24/7</b><span>Automatic monitoring of expirations and statuses</span>',
  'ytvid.label':'PLATFORM DEMO VIDEO',
  'ytvid.h2':'Meet ACREDITTIA in 2 minutes',
  'ytvid.p':'How we integrate every worksite 100%, and why contractor companies with multiple contracts choose our platform.',
  'doc.label':'AI DETECTION',
  'doc.h2':'Upload the document. The AI does the rest.',
  'doc.p':'ID card, occupational exam, license, policy — the AI reads the document, extracts the data, sets the expiration date and detects if something doesn\'t add up: an illegible ID number, a misformatted date, or a poor-quality scan. If something is expiring, it emails the contract manager. No one has to review it by hand.',
  'doc.tab0':'🪪 National ID Card',
  'doc.tab1':'🩺 Health Exam',
  'doc.tab2':'⚠️ Document with error',
  'det.label':'ONE OF THE PLATFORM\'S FEATURES',
  'det.h2':'All your documents reviewed<br>with AI — instantly',
  'det.p':'Because we integrate the worksite 100% — processes, platforms, forms, formats and contacts — our AI knows exactly what to check in every document. It doesn\'t just read a manual: it knows the full workflow, just like an in-house specialist at that worksite.',
  'det.t1':'Occupational Exams',
  'det.d1':'Validity, doctor\'s signature, worker\'s data and document legibility. Detects if it\'s expired or about to expire.',
  'det.t2':'Technical Inspections',
  'det.d2':'Validity, license plate, workshop\'s signature and stamp. Verifies the document matches the declared vehicle or equipment.',
  'det.t3':'Identity and ID Number',
  'det.d3':'Cross-checks the worker\'s ID number across every document. If there\'s a mismatch between one certificate and another, the AI catches it instantly.',
  'det.t4':'Signatures and Stamps',
  'det.d4':'Detects documents missing the responsible party\'s signature or stamp — one of the most common causes of rejection at the gate that a rushed human always misses.',
  'det.t5':'Certificates and Inductions',
  'det.d5':'Validity, worker\'s name, matching worksite. Checks that the induction is the right one for the client being entered.',
  'det.t6':'Equipment Standards',
  'det.d6':'Verifies the machinery meets the standard required by the worksite: safety devices, periodic inspections and operator documents.',
  'det.t7':'Policies and Insurance',
  'det.d7':'Validity, minimum coverage amounts and that the insured party matches. Detects expired policies or insufficient coverage for the client.',
  'det.t8':'Illegible or Incomplete Documents',
  'det.d8':'Detects low-quality files, crooked photos, corrupted PDFs or missing pages — before the client rejects them.',
  'det.t9':'Consistency Across Documents',
  'det.d9':'If the name on the ID doesn\'t match the exam, or the license plate on the document isn\'t the declared vehicle\'s — the AI catches it by cross-checking every file in the folder against each other.',
  'risk.label':'RISKS',
  'risk.h2':'A rejected folder costs more<br>than one done right from the start.',
  'risk.p':'Accreditation errors aren\'t just administrative. They halt operations, generate fines and damage the relationship with the client. ACREDITTIA\'s AI eliminates them before they happen.',
  'risk.t1':'Worker turned away at the gate',
  'risk.d1':'An expired exam or a mismatched data point and your staff turns back without entering. A lost day, a wasted trip and a demobilization no one budgeted for. ACREDITTIA catches the problem before the worker reaches the gate.',
  'risk.t2':'Delayed worksite kickoff',
  'risk.d2':'The startup folder gets bounced and the contract doesn\'t begin. Every day of delay is billing that doesn\'t come in and a client watching the clock. The AI structures your folder to the client\'s exact standard before it\'s sent.',
  'risk.t3':'HSEC fines and non-conformities',
  'risk.d3':'Incomplete or expired documentation detected on-site generates fines, work stoppages and non-conformities that hit your margin directly. ACREDITTIA monitors 100% of active documents, 24/7.',
  'risk.t4':'Overloaded accreditation department',
  'risk.d4':'When you have 3 or 4 active worksites at once, your team reviews folders across multiple platforms simultaneously, by hand, under pressure. ACREDITTIA centralizes everything and cuts that work by up to 80% — without hiring more people.',
  'dif.label':'APPLIED INTELLIGENCE',
  'dif.h2':'Everything an accreditation department needs<br>— in a single platform.',
  'dif.p':'Built for contractor companies operating across multiple worksites at once, who need visibility, control and automation — without growing their team.',
  'dif.t1':'AI Accreditation Agents',
  'dif.d1':'Every worker has an agent who messages them on WhatsApp, emails, or calls to request the pending course or document. Your team stops chasing drivers one by one — the AI keeps at it until it\'s resolved.',
  'dif.t2':'One panel for all your worksites',
  'dif.d2':'Got active contracts at Los Pelambres, Candelaria and El Teniente at the same time? ACREDITTIA centralizes every project in a single panel with full visibility — status by worksite, people, equipment and expirations, all in real time.',
  'dif.t3':'Full integration of every worksite',
  'dif.d3':'We don\'t just connect to the platforms — we know every process: forms, document formats, the client\'s emails, approval flows and contacts. We work with industry professionals to integrate each worksite end-to-end, so the AI knows exactly what to do at every step.',
  'dif.t4':'Labs authorized per worksite',
  'dif.d4':'Every worksite has authorized labs for occupational exams. ACREDITTIA shows you which ones — Mutual, ACHS or others — and connects you directly with them to book appointments and get the certificates the worksite accepts. No searching, no calling.',
  'dif.t5':'Examples and tips per requirement',
  'dif.d5':'For every worksite requirement, the AI gives you real examples of approved documents, precise format guidance and the most common errors that trigger rejections. Upload the right document on the first try, with no back-and-forth with the client.',
  'dif.t6':'Authorized shops for visual inspection',
  'dif.d6':'When equipment needs a visual inspection for its standard, we show you the shops authorized by that worksite and connect you with them directly from the platform to coordinate the review and get the documentation the client requires.',
  'dif.t7':'Connection with equipment-standard companies',
  'dif.d7':'Does your excavator, crane or lift need adjustments to meet the worksite\'s standard? We connect you with companies specialized in bringing equipment up to the client\'s exact requirements — so your machinery can enter without observations.',
  'dif.t8':'Smart follow-up, always on',
  'dif.d8':'Once accredited, the AI doesn\'t stop. It monitors document expirations, changes to the client\'s standards and new platform requirements. It warns you ahead of time so you never lose the validity of an active contract.',
  'prob.label':'THE PROBLEM',
  'prob.h2':'Stuck between a spreadsheet and a team of 3 to 4 people.',
  'prob.p':'Every worksite requires a different accreditation process, on a different platform, with requirements that change without notice. A contractor company with several active contracts has no real alternative: either build an internal team that just chases paperwork, or pay per process to a traditional accreditation firm that disappears the moment the process ends.',
  'prob.s1':'Contractor workers at Chilean mining sites — more than 3x the mining companies\' own headcount (SERNAGEOMIN)',
  'prob.s2':'Active contractor companies in Chilean mining facing this same problem (APRIMIN / Consejo Minero)',
  'prob.s3':'People dedicated solely to managing accreditation at a contractor with several active contracts',
  'prob.s4':'Cost of each accreditation manager per month — with no guarantee a document won\'t slip through',
  'cmp.label':'COMPARISON',
  'cmp.h2':'Accreditation firms charge per process<br>and leave you on your own once it ends.',
  'cmp.p':'ACREDITTIA isn\'t a one-off service — it\'s the platform where your accreditation department operates permanently. Direct integration with every worksite, real-time visibility, and AI that works 24/7 so your team can focus on what matters.',
  'cmp.a.title':'Traditional Accreditation Firm',
  'cmp.a.sub':'The model thousands of contractors use today',
  'cmp.a.1':'A hefty fee for every accreditation process, with no fixed price or transparency',
  'cmp.a.2':'No follow-up once the process ends — you\'re on your own with documents that expire',
  'cmp.a.3':'They don\'t notify you when a standard changes or the client adds a new requirement',
  'cmp.a.4':'If you add a new worksite, you pay for another full process from scratch',
  'cmp.a.5':'No real-time visibility into the status of each accreditation',
  'cmp.a.6':'You depend on one person who can quit, forget, or make mistakes',
  'cmp.a.7':'Your team has to call and chase each worker one by one for pending courses or documents',
  'cmp.a.price':'$$$$ per process',
  'cmp.a.pricesub':'No follow-up, no updates, no platform',
  'cmp.b.title':'ACREDITTIA',
  'cmp.b.sub':'Monthly subscription, permanent intelligence',
  'cmp.b.1':'Fixed monthly subscription — accredit as many worksites and staff as you need, no extra charges',
  'cmp.b.2':'24/7 follow-up on every active accreditation — automatic alerts for expirations and changes',
  'cmp.b.3':'The AI detects when the client updates standards and tells you what changed and what to update',
  'cmp.b.4':'Add new worksites anytime — requirements are generated automatically from the manuals',
  'cmp.b.5':'Real-time dashboard: see the status of every person, piece of equipment and company instantly',
  'cmp.b.6':'The AI never quits, never forgets, and never makes the same mistake twice',
  'cmp.b.7':'AI Agents message and call the worker directly on WhatsApp — your team stops chasing anyone',
  'cmp.b.price':'Monthly subscription',
  'cmp.b.pricesub':'Unlimited accreditations + permanent follow-up + AI always on',
  'ind.label':'ALL INDUSTRIES',
  'ind.h2':'We work with any worksite that needs to accredit contractors',
  'ind.p':'Agriculture, salmon farming, mining, energy, construction or any other sector — if your worksite requires documents, contracts and requirements from its contractors, ACREDITTIA adapts. We\'re not limited to a single sector.',
  'ind.agro.title':'AGRICULTURE',
  'ind.agro.p':'Agricultural, agro-industrial and livestock operations that require accreditation from contractors, carriers and service providers.',
  'ind.agro.b1':'<span style="color:var(--cyan);font-weight:700">→</span>Contractors, carriers and agricultural machinery',
  'ind.agro.b2':'<span style="color:var(--cyan);font-weight:700">→</span>Health, food-safety and traceability requirements',
  'ind.agro.b3':'<span style="color:var(--cyan);font-weight:700">→</span>Personnel and on-site equipment documentation',
  'ind.agro.howlabel':'How it would apply',
  'ind.agro.how':'A packing plant or farm with dozens of transport and machinery contractors maps its requirements once in ACREDITTIA — and each contractor accredits itself, without the farm\'s team having to answer emails one by one.',
  'ind.salm.title':'SALMON FARMING',
  'ind.salm.p':'Farming centers, processing plants and the entire supplier chain of the salmon farming industry in southern Chile. Compatible with the platforms the industry already uses.',
  'ind.salm.b1':'<span style="color:var(--cyan);font-weight:700">→</span>AquaChile, Camanchaca, Multiexport, Cermaq, Blumar',
  'ind.salm.b2':'<span style="color:var(--cyan);font-weight:700">→</span>Pronexo, AQS, ProCheck, HP Office',
  'ind.salm.b3':'<span style="color:var(--cyan);font-weight:700">→</span>Sanitary, environmental and biosecurity requirements',
  'ind.salm.howlabel':'How it would apply',
  'ind.salm.how':'A diving, marine transport or maintenance company working for several salmon producers in Los Lagos, Aysén or Magallanes stops chasing the same document across Pronexo, AQS and ProCheck separately — ACREDITTIA uploads it once and routes it wherever it\'s needed.',
  'ind.min.title':'MINING',
  'ind.min.p':'30+ large-scale mining, mid-tier mining and exploration worksites integrated, including Workmate, SIGA and Metacontratas.',
  'ind.min.b1':'<span style="color:var(--cyan);font-weight:700">→</span>Codelco, BHP, Antofagasta Minerals, Teck',
  'ind.min.b2':'<span style="color:var(--cyan);font-weight:700">→</span>Workmate, SIGA, Metacontratas',
  'ind.min.b3':'<span style="color:var(--cyan);font-weight:700">→</span>On-site requirements: pole, radio, GPS',
  'ind.ener.title':'ENERGY',
  'ind.ener.p':'Wind farms, photovoltaic plants and renewable energy projects. Specific requirements for working at height and electrical risk.',
  'ind.ener.b1':'<span style="color:var(--cyan);font-weight:700">→</span>Nordex, Acciona, Enel Green Power, EDF',
  'ind.ener.b2':'<span style="color:var(--cyan);font-weight:700">→</span>Wind farms and solar plants across Chile',
  'ind.ener.b3':'<span style="color:var(--cyan);font-weight:700">→</span>Working at height, electrical risk, ISO 45001',
  'ind.con.title':'CONSTRUCTION',
  'ind.con.p':'Civil works, industrial assembly and construction on mining and energy projects. Aerial lifts, cranes and heavy machinery.',
  'ind.con.b1':'<span style="color:var(--cyan);font-weight:700">→</span>Works at mining sites and energy projects',
  'ind.con.b2':'<span style="color:var(--cyan);font-weight:700">→</span>Aerial lifts, cranes, specialized machinery',
  'ind.con.b3':'<span style="color:var(--cyan);font-weight:700">→</span>Certifications, emergency plans, insurance',
  'ind.other.title':'AND ANY OTHER WORKSITE',
  'ind.other.p':'Port, industrial, sanitary, or any other sector — if your worksite requires documents and requirements from its contractors, we can map the entire flow and automate it.',
  'ind.other.b1':'<span style="color:var(--cyan);font-weight:700">→</span>We adapt to your current platform or process',
  'ind.other.b2':'<span style="color:var(--cyan);font-weight:700">→</span>We map your own requirements and forms',
  'ind.other.b3':'<span style="color:var(--cyan);font-weight:700">→</span>Custom implementation for your sector',
  'ind.good1.t':'Good for the worksite / client',
  'ind.good1.p':'The entire flow gets mapped — process, requirements, contacts and platforms. You stop losing hours answering each contractor one by one: ACREDITTIA guides them and only notifies you when something truly needs your review.',
  'ind.good2.t':'Good for the contractor company',
  'ind.good2.p':'You know exactly which documents, forms and requirements each worksite asks for — no guessing, no chasing replies by email. You get accredited faster, with less back-and-forth.',
  'f5.h2':'MANAGE EVERYTHING, FROM ONE PLACE',
  'f5.i1':'<div class="f5ico">👁️</div><h4>Everything unified</h4><p>Workmate, SIGA, Metacontratas and more — all in a single panel.</p>',
  'f5.i2':'<div class="f5ico">📋</div><h4>Centralized tracking</h4><p>Statuses, documents and expirations in real time.</p>',
  'f5.i3':'<div class="f5ico">🔔</div><h4>Smart alerts</h4><p>Advance notifications before anything expires.</p>',
  'f5.i4':'<div class="f5ico">📊</div><h4>Reports and dashboards</h4><p>Indicators to make better decisions.</p>',
  'f5.i5':'<div class="f5ico">🤖</div><h4>AI that reads documents</h4><p>Upload the file and the AI extracts dates, data and detects anomalies.</p>',
  'f5.i6t':'Sofía, your AI assistant',
  'f5.i6d':'Reminds you what\'s missing and walks you through accrediting step by step at any integrated worksite.',
  'iad.label':'APPLIED ARTIFICIAL INTELLIGENCE',
  'iad.h2':'Fewer platforms.<br>Less chaos.<br><span class="hl">More control.</span>',
  'iad.p':'ACREDITTIA\'s AI studies every manual and standard for each worksite. When you upload a document, it reads it automatically — extracts expirations, detects age limits, and raises alerts without you having to do anything.',
  'iad.exlabel':'Real example — the AI reads a vehicle\'s registration',
  'iad.ex1':'<span style="color:#10B981;font-weight:700">→</span> You upload a tractor-truck\'s registration',
  'iad.ex2':'<span style="color:#10B981;font-weight:700">→</span> The AI reads the manufacturing year automatically',
  'iad.ex3':'<span style="color:#F59E0B;font-weight:700">⚠</span> Detects it exceeds the 15-year age limit required by Centinela',
  'iad.ex4':'<span style="color:#EF4444;font-weight:700">🚨</span> Raises an alert before you reach the checkpoint',
  'iad.cta':'Start free →',
  'iad.f1':'<b>Studies every manual and standard</b><span>Reads each worksite\'s manuals and maps 100% of the requirements — both platform and on-site.</span>',
  'iad.f2':'<b>Reads every document you upload</b><span>Extracts expirations, dates, ID numbers and key data. You just upload the file — the AI does the rest.</span>',
  'iad.f3':'<b>Detects maximum vehicle age</b><span>Reads the registration and verifies whether the equipment meets the maximum age each worksite requires.</span>',
  'iad.f4':'<b>On-site requirements: pole, radio and more</b><span>Knows the physical standards of each worksite — not just for platform accreditation, but for entering the site itself.</span>',
  'iad.f5':'<b>Automatic expiration alerts</b><span>Reads each certificate\'s expiration date and warns you in advance — with nothing for you to track manually.</span>',
  'tip.label':'EQUIPMENT WE ACCREDIT',
  'tip.h2':'From aerial lifts to tractor-trucks.',
  'tip.p':'We know the accreditation requirements for every type of vehicle and machinery.',
  'tip.c1':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_tractocamion.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Tractor-Truck</span>',
  'tip.c2':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_camion.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Truck</span>',
  'tip.c3':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_camionpluma.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Boom Truck</span>',
  'tip.c4':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_aljibe.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Water Tanker</span>',
  'tip.c5':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_camabaja.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Lowboy Trailer</span>',
  'tip.c6':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_semirremolque.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Semi-Trailer</span>',
  'tip.c7':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_camioneta.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Pickup Truck</span>',
  'tip.c8':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_bus.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Bus</span>',
  'tip.c9':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_minibus.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Minibus</span>',
  'tip.c10':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_alzahombre.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Aerial Lift</span>',
  'tip.c11':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_grua.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Crane</span>',
  'tip.c12':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_horquilla.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Forklift Crane</span>',
  'tip.c13':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_retroexcavadora.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Backhoe</span>',
  'tip.c14':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_motoniveladora.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Grader</span>',
  'tip.c15':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_automovil.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Car</span>',
  'tip.c16':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_otro.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Other</span>',
  'tip.c17':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_tractoragricola.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Farm Tractor</span>',
  'tip.c18':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_cosechadora.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Harvester</span>',
  'tip.c19':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_pulverizador.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Sprayer</span>',
  'tip.c20':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_camionjaula.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Livestock Truck</span>',
  'tip.c21':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_embarcacion.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Boat / Vessel</span>',
  'tip.c22':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_buceo.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Diving Equipment</span>',
  'tip.c23':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_fotovoltaica.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Solar Plant</span>',
  'tip.c24':'<div class="tc"><img class="tc-photo" src="assets/tipos/tipo_aerogenerador.jpeg" alt="" onerror="this.style.display=\'none\'"></div><span>Wind Turbine</span>',
  'tip.cta':'See all equipment types →',
  'tip.chk1':'Automatic requirement detection',
  'tip.chk2':'Coverage for any worksite',
  'tip.chk3':'Specialized support',
  'tip.chk4':'+40 equipment types covered',
  'dp.label':'WHAT SETS US APART',
  'dp.h2':'We\'re not just an AI that reads a manual.<br><span style="color:#06B6D4">We integrate the worksite 100%.</span>',
  'dp.p':'We work with industry professionals to understand each worksite\'s full workflow: platforms, internal processes, forms, document formats, and the client\'s emails and contacts. That\'s what gives our AI real context — and why you can actually get accredited, not just upload files to a system.',
  'dp.t1':'Complete processes',
  'dp.d1':'We know the workflow end-to-end — how it starts, who approves it, which form goes in which stage.',
  'dp.t2':'Formats and forms',
  'dp.d2':'We know exactly what format each worksite accepts, which fields are mandatory, and how documents need to be submitted.',
  'dp.t3':'Contacts and emails',
  'dp.d3':'We have the client\'s real contacts to manage observations, corrections and approvals directly.',
  'dp.t4':'AI with real context',
  'dp.d4':'The AI doesn\'t guess — it has the knowledge of a specialist who worked inside the worksite. That\'s why it\'s precise, not generic.',
  'gr.label':'GROWTH',
  'gr.h2':'From mining worksites in production to any industry in the country',
  'gr.p':'We started by solving the most acute problem — large-scale Chilean mining — and today we operate with real, active contracts. The same model, the same AI and the same way of mapping processes replicate to any worksite that needs to accredit contractors, regardless of the sector.',
  'gr.s1':'Integrated worksites in production',
  'gr.s2':'Connected client platforms (SIGA, Workmate, Webcontrol, Metacontratas, SUCAL)',
  'gr.s3':'Accreditation man-hours reduced',
  'gr.s4':'Of the model is replicable to any industry with contractors',
  'who.label':'WHO WE HELP',
  'who.h2':'Everyone wins when accreditation works.',
  'who.p':'Accreditation doesn\'t depend on one person — it runs through the worksite, the person leading accreditation at the company, the administrator of each contract, and the worker. ACREDITTIA is built so everyone wins.',
  'who.t0':'For worksites and mandantes',
  'who.d0':'We help their contractor companies accredit faster, clearer and with far fewer errors. <b style="color:#F1F5F9">If a contractor isn\'t accredited, the worksite can\'t operate</b> — and everyone loses: the mandante, the contractor and the workers. Fewer rejections and fewer delays mean more operational continuity for the worksite.',
  'who.t1':'For the accreditation manager',
  'who.d1':'See every contract the company has in a single panel: compliance, pending requirements and % accredited per worksite, in real time — without chasing the data across each mandante\'s platform.',
  'who.t2':'For the contract administrator',
  'who.d2':'Handle your contract\'s accreditation from one place, without having to rush or bother workers, or check expirations one by one. The platform takes care of all of that for you.',
  'who.t3':'For the worker',
  'who.d3':'Workers benefit too: each one has their own AI Agent that requests their documents and reminds them what needs to stay up to date, straight through WhatsApp — the channel they already use every day. Peace of mind and clarity, no surprises at the gate.',
  'whoq.label':'WHO ACREDITTIA IS FOR',
  'whoq.h2':'One platform, both sides of accreditation solved.',
  'whoq.p':'We work so the worksite never loses operational time, and the contractor company never loses time or money chasing documents.',
  'whoq.faena.tag':'FOR THE WORKSITE / MANDANTE',
  'whoq.faena.title':'Your contractors accredit fast — so your operation never stalls.',
  'whoq.faena.b1':'Your contractor companies accredit faster, with far fewer rejections.',
  'whoq.faena.b2':'Automatic expiration monitoring — no one shows up at the gate with an expired document.',
  'whoq.faena.b3':'An AI Agent walks every contractor through the process, step by step, so your team doesn\'t have to explain the same thing a thousand times.',
  'whoq.faena.b4':'Frees up hours from your risk-prevention team, which today go into chasing paperwork.',
  'whoq.prov.tag':'FOR THE CONTRACTOR COMPANY',
  'whoq.prov.title':'Accredit fast, smoothly, and without surprises — across all your worksites at once.',
  'whoq.prov.b1':'Faster, smoother accreditation, without back-and-forth with the mandante.',
  'whoq.prov.b2':'Automatic expiration checks, so no document expires without warning.',
  'whoq.prov.b3':'You know exactly what specific requirements each worksite demands — no guessing, no calling to ask.',
  'whoq.prov.b4':'Connect directly with each mandante\'s platform — SIGA, Workmate, Metacontratas and more.',
  'whoq.prov.b5':'Manage several accreditations, across different worksites and platforms, from one place with centralized tracking.',
  'map.label':'GLOBAL SCALABILITY',
  'map.h2':'From Chile to any worksite in the world.',
  'map.p':'The same integration and AI engine that connects 9 worksites in Chile today can be mapped to any mandante\'s accreditation platform, in any country. Scaling to a new worksite takes weeks, not years — ACREDITTIA is 100% globally scalable.',
  'map.chile':'Chile — 9 active worksites',
  'map.peru':'Peru',
  'map.arg':'Argentina',
  'map.mex':'Mexico',
  'map.usa':'United States',
  'map.aus':'Australia',
  'map.esp':'Spain',
  'map.leg1':'Operating today',
  'map.leg2':'Ready to integrate in weeks',
  'map.s1':'Active worksites today, in Chile',
  'map.s2':'Of the model is replicable to any country',
  'map.s3n':'Weeks',
  'map.s3':'To integrate a new worksite — not months',
  'xls.label':'AI-POWERED MIGRATION',
  'xls.h2':'From the Excel you already use, to ACREDITTIA — with AI.',
  'xls.p':'You don\'t have to change how you work overnight. Upload the same Excel you already use today and the AI creates your initial worker roster and their requirements — so you stop depending on an Excel file and move to an online platform where your whole team works connected, with automatic reminders for every critical point in your active documents.',
  'xls.tab1':'Upload your Excel',
  'xls.tab2':'The AI reads your data',
  'xls.tab3':'Integrated into ACREDITTIA',
  'xls.tab4':'Use the platform, not Excel',
  'xls.url':'🔒 acredittia.cl · Import data',
  'xls.s0.drop':'Drag your Excel here or click to upload',
  'xls.s0.detected':'3 sheets · 156 rows detected',
  'xls.s1.progress':'Reading with AI... 100%',
  'xls.s1.stat':'156 records imported · 0 manual work',
  'xls.s2.title':'156 records integrated into ACREDITTIA',
  'xls.s2.sub':'Your list no longer lives in an Excel file — it\'s now part of your accreditation platform, ready for your whole team to work from.',
  'xls.s2.k1':'Workers',
  'xls.s2.k2':'Equipment and vehicles',
  'xls.s2.k3':'Requirements assigned',
  'xls.s3.intro':'This is what you see now in ACREDITTIA — instead of checking your Excel by hand, row by row.',
  'xls.s3.k1':'Expired documents',
  'xls.s3.k2':'Expiring within 30 days',
  'xls.s3.k3':'Valid and in order',
  'xls.s3.a1t':'LXDY88 technical inspection expired',
  'xls.s3.a1d':'Detected automatically by ACREDITTIA — 3 days ago',
  'xls.s3.a2t':'Rodrigo P.\'s height exam',
  'xls.s3.a2d':'Expires in 12 days — alert scheduled automatically',
  'xls.s3.outro':'Your whole team sees this same view, connected in real time — they never need to open the Excel again.',
  'xls.s0.createslabel':'From that same contract Excel, ACREDITTIA automatically creates:',
  'xls.s0.c1t':'Initial worker roster',
  'xls.s0.c1d':'Each row of the Excel becomes an accreditable worker, with their role and details — your initial roster is ready instantly.',
  'xls.s0.c2t':'The equipment',
  'xls.s0.c2d':'License plates and vehicles get registered as equipment on the contract.',
  'xls.s0.c3t':'Requirements for each one',
  'xls.s0.c3d':'The AI assigns each person and piece of equipment the documents that worksite requires.',
  'xls.s0.c4t':'Company-level requirements',
  'xls.s0.c4d':'Insurance policies and contract-level documentation, also mapped automatically.',
  'xls.s0.ready':'The contract is up and running immediately and <b>no longer depends on an Excel file</b>: your whole team is connected to the same online platform, with automatic reminders for every critical point — all that\'s left is to start uploading the documents (exams, insurance policies, technical inspections...) for the AI to read, validate and keep up to date.',
  'faq.label':'FREQUENTLY ASKED QUESTIONS',
  'faq.h2':'Everything you need to know about ACREDITTIA',
  'faq.q1':'\n            What type of company is ACREDITTIA for?\n            <span style="font-size:1.4rem;color:var(--cyan);flex-shrink:0;margin-left:12px">+</span>\n          ',
  'faq.a1':'ACREDITTIA is designed for contractor companies working at one or more mining sites that need to manage accreditations on an ongoing basis. It\'s especially useful for companies with their own accreditation department handling multiple active contracts at once — looking to centralize, automate and reduce workload with AI.',
  'faq.q2':'\n            How does ACREDITTIA integrate with each worksite\'s platforms?\n            <span style="font-size:1.4rem;color:var(--cyan);flex-shrink:0;margin-left:12px">+</span>\n          ',
  'faq.a2':'We connect directly to the platforms each client uses — SIGA, Workmate, Metacontratas, Webcontrol and others. We manage the process from the inside: uploading documents, responding to observations and updating statuses. Your team doesn\'t need to log into each system separately — everything goes through ACREDITTIA.',
  'faq.q3':'\n            How much does ACREDITTIA reduce the accreditation team?\n            <span style="font-size:1.4rem;color:var(--cyan);flex-shrink:0;margin-left:12px">+</span>\n          ',
  'faq.a3':'Companies using ACREDITTIA cut man-hours spent on accreditation by up to 80%. The AI reviews documents, detects errors, manages platforms and monitors expirations autonomously. What used to require 3 or 4 people working in parallel is now handled by the platform — your team just validates and makes decisions.',
  'faq.q4':'\n            Can I manage several worksites at the same time?\n            <span style="font-size:1.4rem;color:var(--cyan);flex-shrink:0;margin-left:12px">+</span>\n          ',
  'faq.a4':'Yes — that\'s exactly what it\'s built for. You can have active contracts at Los Pelambres, Candelaria and El Teniente at the same time, each with its own folder of personnel, equipment and documents. The central panel gives you visibility into all of them from one place: what\'s current, what\'s about to expire, and what needs action.',
  'faq.q5':'\n            What happens with expirations once I\'m already accredited?\n            <span style="font-size:1.4rem;color:var(--cyan);flex-shrink:0;margin-left:12px">+</span>\n          ',
  'faq.a5':'ACREDITTIA monitors the validity of every active accreditation 24/7 — person by person, piece of equipment by piece of equipment, worksite by worksite. It alerts you in advance when something is about to expire and manages the renewal directly on the client\'s platform. It\'s not a one-off service: it\'s the tool your department operates with permanently.',
  'faq.q6':'\n            Does it work for any client, or only some?\n            <span style="font-size:1.4rem;color:var(--cyan);flex-shrink:0;margin-left:12px">+</span>\n          ',
  'faq.a6':'We\'re currently integrated with AMSA worksites (Los Pelambres, Centinela, Zaldívar, Antucoya), Lundin Mining (Candelaria, Caserones) and Codelco (Andina, El Teniente), with more worksites being added continuously. Each integration includes that client\'s specific standards, platforms and requirements — loaded and updated directly from their official documents.',
  'faq.q7':'\n            How much does it cost and how does pricing work?\n            <span style="font-size:1.4rem;color:var(--cyan);flex-shrink:0;margin-left:12px">+</span>\n          ',
  'faq.a7':'ACREDITTIA runs on a fixed monthly subscription. It manages every contract, worksite, person and piece of equipment you need, with no extra charge per process. Unlike accreditation firms that charge per accreditation and then disappear, we\'re the platform your team operates on every day — with continuous follow-up, automatic alerts and ongoing support.',
  'ctaf.h2':'CENTRALIZE ALL YOUR WORKSITES<br>IN ONE SINGLE PLATFORM.',
  'ctaf.p':'AI manages, validates and keeps all your accreditations current — while your team focuses on what really matters. Ideal for contractor companies with multiple active contracts.',
  'ctaf.cta':'Request access to ACREDITTIA →',
  'foot.tagline':'The smart platform that connects all your accreditations — mining, salmon farming, energy, agriculture, construction and any other sector — in one place.',
  'foot.contact':'📧 acredittia.contacto@gmail.com<br>🌐 www.acredittia.cl',
  'foot.col1.h':'Platform',
  'foot.col1.l1':'Industries',
  'foot.col1.l2':'Log in',
  'foot.col1.l3':'Register your company',
  'foot.col2.h':'Sectors',
  'foot.col2.l1':'Large-Scale Mining',
  'foot.col2.l2':'Solar Energy',
  'foot.col2.l3':'Wind Energy',
  'foot.col2.l4':'Agriculture',
  'foot.col2.l5':'Construction',
  'foot.col2.l6':'Other industries',
  'foot.col2.l7':'Salmon Farming',
  'foot.col3.h':'Company',
  'foot.col3.l1':'About us',
  'foot.col3.l2':'Contact',
  'foot.col3.l3':'Terms of use',
  'foot.col3.l4':'Privacy',
  'foot.copy':'© 2026 ACREDITTIA SpA · All rights reserved',
  'foot.madein':'Made in Chile 🇨🇱 · AI + Multi-industry Accreditation',
  'nav.inicio':'🏠 Home',
  'nav.contratos':'📋 Contracts',
  'nav.faenas':'🏔️ Worksites',
  'nav.personal':'👥 Personnel',
  'nav.equipos':'🚛 Equipment / Vehicles',
  'nav.requisitos':'📑 Requirements',
  'nav.reportes':'📊 Reports',
  'nav.calendario':'📅 Calendar',
  'nav.integraciones':'🔌 Integrations',
  'nav.alertas':'🔔 Alerts <span style="margin-left:auto;background:#EF4444;color:#fff;font-size:.55rem;padding:1px 5px;border-radius:8px">7</span>',
  'mock.label':'THIS IS WHAT THE PLATFORM LOOKS LIKE',
  'mock.h2':'Fast, easy and clear.<br>No headaches.',
  'mock.p':'One single panel to see all your accreditations, no matter how many worksites or platforms each one has.',
  'mock.tab1':'🏠 Home',
  'mock.tab2':'📋 Contracts',
  'mock.tab3':'👥 Personnel',
  'mock.tab4':'🚛 Equipment',
  'mock.tab5':'🏔️ Worksites',
  'mock.tab6':'📊 Reports',
  'mock.tab7':'🔔 AI Alerts',
  'dash.roleadmin':'Administrator',
  'dash.url':'🔒 acredittia.cl · Home',
  'dash.hi':'Hi, Tiex!',
  'dash.hisub':'Summary of your operations across every worksite',
  'dash.kpi1':'<div style="font-size:.55rem;color:#64748B">Active contracts</div><div style="font-size:1rem;font-weight:900;color:#0F172A">6</div>',
  'dash.kpi2':'<div style="font-size:.55rem;color:#64748B">Active worksites</div><div style="font-size:1rem;font-weight:900;color:#0F172A">4</div>',
  'dash.kpi3':'<div style="font-size:.55rem;color:#64748B">Accredited personnel</div><div style="font-size:1rem;font-weight:900;color:#0F172A">48</div>',
  'dash.kpi4':'<div style="font-size:.55rem;color:#64748B">Accredited equipment</div><div style="font-size:1rem;font-weight:900;color:#0F172A">15</div>',
  'dash.kpi5':'<div style="font-size:.55rem;color:#64748B">Compliance</div><div style="font-size:1rem;font-weight:900;color:#10B981">76%</div>',
  'dash.contracts.h':'My contracts <span style="font-weight:400;color:#64748B;font-size:.6rem">(6 active)</span>',
  'dash.contracts.viewall':'View all →',
  'dash.row1':'<div class="mr-name" style="color:#0F172A;font-size:.68rem">MLP Operations</div><div class="mr-sub" style="font-size:.58rem">Los Pelambres · SIGA · WORKMATE</div>',
  'dash.row2':'<div class="mr-name" style="color:#0F172A;font-size:.68rem">Collahuasi CT-7821</div><div class="mr-sub" style="font-size:.58rem">Collahuasi · METACONTRATAS</div>',
  'dash.row3':'<div class="mr-name" style="color:#0F172A;font-size:.68rem">Centinela Services</div><div class="mr-sub" style="font-size:.58rem">Centinela · WEBCONTROL</div>',
  'dash.row4':'<div class="mr-name" style="color:#0F172A;font-size:.68rem">El Teniente Maint.</div><div class="mr-sub" style="font-size:.58rem">El Teniente · SIGA</div>',
  'dash.row5':'<div class="mr-name" style="color:#0F172A;font-size:.68rem">Candelaria Infrastr.</div><div class="mr-sub" style="font-size:.58rem">Candelaria · WEBCONTROL</div>',
  'dash.row6':'<div class="mr-name" style="color:#0F172A;font-size:.68rem">Zaldívar Operations</div><div class="mr-sub" style="font-size:.58rem">Zaldívar · SIGA</div>',
  'dash.alerts.h':'Recent alerts',
  'dash.al1':'<div class="mr-name" style="color:#b91c1c;font-size:.62rem">Technical inspection expired</div><div class="mr-sub" style="font-size:.54rem">LXDY88 · 3 days ago</div>',
  'dash.al2':'<div class="mr-name" style="color:#b91c1c;font-size:.62rem">Accident insurance expired</div><div class="mr-sub" style="font-size:.54rem">Company · 1 day ago</div>',
  'dash.al3':'<div class="mr-name" style="color:#92400e;font-size:.62rem">F30-1 about to expire</div><div class="mr-sub" style="font-size:.54rem">Company · in 8 days</div>',
  'dash.al4':'<div class="mr-name" style="color:#92400e;font-size:.62rem">Height exam about to expire</div><div class="mr-sub" style="font-size:.54rem">Ruiz José · in 12 days</div>',
  'dash.al5':'<div class="mr-name" style="color:#1e40af;font-size:.62rem">AI: Age limit exceeded</div><div class="mr-sub" style="font-size:.54rem">RPDC68 · 17 years vs 15 max</div>',
  'dash.badge.critica':'Critical',
  'dash.badge.8dias':'8 days',
  'dash.badge.12dias':'12 days',
  'dash.badge.info':'Info',
  'dash.sofianame':'<span class="dot"></span>Sofía · AI Assistant',
  'dash.sofiatxt':'Hi! You have <b>3 documents</b> expiring this week. Want me to help you review them?',
};
let currentLang = localStorage.getItem('site_lang') || 'es';

function applyLang(lang){
  currentLang = lang;
  try{ localStorage.setItem('site_lang', lang); }catch(e){}
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const k = el.getAttribute('data-i18n');
    if(!(k in I18N_ES)) I18N_ES[k] = el.innerHTML;
    el.innerHTML = (lang==='en' ? (I18N_EN[k] ?? I18N_ES[k]) : I18N_ES[k]);
  });
  document.querySelectorAll('.lang-opt').forEach(b=>b.classList.toggle('active', b.dataset.lang===lang));
  document.documentElement.lang = lang;
  // Re-render JS-driven dynamic text that isn't plain data-i18n DOM
  try{
    const hbl = document.getElementById('heroBgLabel');
    if(hbl && typeof BG_DATA!=='undefined' && typeof _bgIdx!=='undefined'){
      hbl.textContent = (lang==='en') ? BG_DATA[_bgIdx].labelEN : BG_DATA[_bgIdx].label;
    }
  }catch(e){}
  try{ if(typeof window.docSetLang==='function') window.docSetLang(lang); }catch(e){}
  try{ if(typeof window.wfSetLang==='function') window.wfSetLang(lang); }catch(e){}
  try{ if(typeof window.awSetLang==='function') window.awSetLang(lang); }catch(e){}
  try{ styleBrandMentions(); }catch(e){}
}
function setLang(lang){ applyLang(lang); }

// Da estilo de marca (ACREDIT + TIA en cyan, como el logo) a las menciones de
// "ACREDITTIA" dentro del texto del landing. Se re-ejecuta tras cada cambio de idioma.
function styleBrandMentions(){
  document.querySelectorAll('#landing [data-i18n]').forEach(el=>{
    if(el.innerHTML.indexOf('ACREDITTIA') === -1) return;
    if(el.tagName === 'SUMMARY') return;
    var d = window.getComputedStyle(el).display;
    if(d === 'flex' || d === 'inline-flex' || d === 'grid' || d === 'inline-grid') return;
    el.innerHTML = el.innerHTML.replace(/ACREDITTIA/g, 'ACREDIT<span style="color:var(--cyan)">TIA</span>');
  });
}

(function initLangSwitcher(){
  applyLang(currentLang);
  const nav = document.querySelector('#landing .nav');
  const floatSw = document.getElementById('langSwitchFloat');
  if(nav && floatSw){
    window.addEventListener('scroll', ()=>{
      const navBottom = nav.getBoundingClientRect().bottom;
      floatSw.classList.toggle('show', navBottom < 0);
    }, {passive:true});
  }
})();

/* =================== HERO SEARCH BOX =================== */
function hsTipoChange(){
  const tipo = document.getElementById('hs-tipo').value;
  const showEquipo = tipo === 'equipo';
  const equipField = document.getElementById('hs-equipo-field');
  const sep2 = document.getElementById('hs-sep2');
  if(equipField){ equipField.classList.toggle('show', showEquipo); }
  if(sep2){ sep2.classList.toggle('show', showEquipo); }
}

function hsCheck(){
  // nothing forced, just UX
}

function hsEmpezar(){
  // Store selections
  const faena = (document.getElementById('hs-faena')||{}).value || '';
  const tipo  = (document.getElementById('hs-tipo')||{}).value  || '';
  const equip = (document.getElementById('hs-equipo-tipo')||{}).value || '';
  if(faena) sessionStorage.setItem('hs_faena', faena);
  if(tipo)  sessionStorage.setItem('hs_tipo',  tipo);
  if(equip) sessionStorage.setItem('hs_equipo_tipo', equip);
  // Go to login/app
  showLogin();
}


/* =================== HERO BACKGROUND SLIDESHOW =================== */
const BG_DATA = [
  { id: 0, label: '⛏️ Gran Minería', labelEN: '⛏️ Large-Scale Mining' },
  { id: 1, label: '💨 Energía Eólica', labelEN: '💨 Wind Energy' },
  { id: 2, label: '☀️ Energía Solar', labelEN: '☀️ Solar Energy' },
  { id: 3, label: '🌾 Agropecuario', labelEN: '🌾 Agriculture' },
  { id: 4, label: '🐟 Salmonicultura', labelEN: '🐟 Salmon Farming' },
  { id: 5, label: '🏗️ Construcción', labelEN: '🏗️ Construction' }
];
let _bgIdx = 0;
let _bgTimer = null;

function goHeroBg(idx) {
  // Deactivate current
  const cur = document.getElementById('hbg' + _bgIdx);
  const curDot = document.getElementById('hbd' + _bgIdx);
  if (cur) cur.classList.remove('active');
  if (curDot) curDot.classList.remove('on');
  // Activate new
  _bgIdx = idx;
  const next = document.getElementById('hbg' + _bgIdx);
  const nextDot = document.getElementById('hbd' + _bgIdx);
  if (next) next.classList.add('active');
  if (nextDot) nextDot.classList.add('on');
  // Update label
  const lbl = document.getElementById('heroBgLabel');
  if (lbl) lbl.textContent = (typeof currentLang!=='undefined' && currentLang==='en') ? BG_DATA[_bgIdx].labelEN : BG_DATA[_bgIdx].label;
  // Reset timer
  if (_bgTimer) clearInterval(_bgTimer);
  _bgTimer = setInterval(nextHeroBg, 6000);
}

function nextHeroBg() {
  goHeroBg((_bgIdx + 1) % BG_DATA.length);
}

// Auto-start
(function initBgSlide(){
  if (document.getElementById('hbg0')) {
    _bgTimer = setInterval(nextHeroBg, 6000);
  } else {
    setTimeout(initBgSlide, 300);
  }
})();


/* =================== MOCKUP TABS =================== */
function showMock(id, el) {
  document.querySelectorAll('.mock-screen').forEach(s => s.classList.remove('show'));
  document.querySelectorAll('.mock-tab').forEach(t => t.classList.remove('active'));
  const screen = document.getElementById('mock-' + id);
  if (screen) screen.classList.add('show');
  if (el) el.classList.add('active');
}


/* =================== MOBILE FUNCTIONS =================== */
function toggleMobSidebar(){
  const side = document.querySelector('#app .side');
  const overlay = document.getElementById('mobOverlay');
  if(!side) return;
  const isOpen = side.classList.contains('mob-open');
  side.classList.toggle('mob-open', !isOpen);
  overlay.classList.toggle('show', !isOpen);
}
function closeMobSidebar(){
  const side = document.querySelector('#app .side');
  const overlay = document.getElementById('mobOverlay');
  if(side) side.classList.remove('mob-open');
  if(overlay) overlay.classList.remove('show');
}

function setAbn(screen){
  document.querySelectorAll('.abn-item').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById('abn-' + screen);
  if(btn) btn.classList.add('active');
}

function updateAbn(){
  // Sync bottom nav with current screen
  const top = TOPMAP[nav.screen] || 'dashboard';
  const mapped = {dashboard:'dashboard',proyectos:'proyectos',personas:'personas',
    equipos_global:'equipos_global',alertas:'alertas'};
  document.querySelectorAll('.abn-item').forEach(b => b.classList.remove('active'));
  for(const [key,val] of Object.entries(mapped)){
    if(val === top || key === nav.screen){
      const btn = document.getElementById('abn-' + key);
      if(btn){btn.classList.add('active'); break;}
    }
  }
  // Update alert count badge
  const g = globalStats();
  const al = g.venc + g.porvenc;
  const badge = document.getElementById('abn-alert-count');
  if(badge){
    badge.textContent = al > 9 ? '9+' : al;
    badge.style.display = al ? 'inline-grid' : 'none';
  }
  // Auto-close sidebar on navigation (mobile)
  closeMobSidebar();
}


/* =================== DEMO SEED DATA =================== */
function seedDemo(){
  // Contratos demo: Los Pelambres (AMSA), Andina + El Teniente (Codelco), Candelaria + Caserones (Lundin Mining)
  CONTRATOS = [
    {id:'lp1',  nombre:'Transporte y Operaciones MLP',   cod:'TIEX-MLP-TOP-2026', faena:'flp'},
    {id:'and1', nombre:'Servicios Mina Andina',           cod:'TIEX-AND-2026',     faena:'fand'},
    {id:'ten1', nombre:'Mantención Minera El Teniente',   cod:'TIEX-TEN-2026',     faena:'ften'},
    {id:'can2', nombre:'Servicios Candelaria',            cod:'TIEX-CAN-2026',     faena:'fcan'},
    {id:'cas1', nombre:'Servicios Caserones',             cod:'TIEX-CAS-2026',     faena:'fcas'},
    {id:'eol1', nombre:'Servicios Parque Eólico Antofagasta I', cod:'TIEX-EOL-2026', faena:'feol'},
  ];

  // Plataforma exigida por cada mandante — se usa para etiquetar los documentos y
  // para pre-cargar la primera plataforma gestionable en el contrato (requisitos quedan vacíos).
  const CONTRATO_PLAT = {lp1:'SIGA', and1:'SUCAL', ten1:'SUCAL', can2:'WEBCONTROL', cas1:'WEBCONTROL', eol1:'METACONTRATAS'};
  CUSTOM_PLATFORMS={};
  CUSTOM_PLATFORMS['and1']=[{key:'sucal_and1', nom:'SUCAL', desc:'Sistema de Control de Acceso Laboral y Contratistas — Codelco', url:'#', color:'#fee2e2', est:'activa', estC:'#15803d', estBg:'#dcfce7', nota:'Plataforma asignada al contrato', custom:true}];
  CUSTOM_PLATFORMS['ten1']=[{key:'sucal_ten1', nom:'SUCAL', desc:'Sistema de Control de Acceso Laboral y Contratistas — Codelco', url:'#', color:'#fee2e2', est:'activa', estC:'#15803d', estBg:'#dcfce7', nota:'Plataforma asignada al contrato', custom:true}];
  CUSTOM_PLATFORMS['can2']=[{key:'webcontrol_can2', nom:'WEBCONTROL', desc:'Portal de Gestión de Contratistas — Lundin Mining', url:'https://www.webcontrol.cl', color:'#fef3c7', est:'activa', estC:'#15803d', estBg:'#dcfce7', nota:'Plataforma asignada al contrato', custom:true}];
  CUSTOM_PLATFORMS['cas1']=[{key:'webcontrol_cas1', nom:'WEBCONTROL', desc:'Portal de Gestión de Contratistas — Lundin Mining', url:'https://www.webcontrol.cl', color:'#fef3c7', est:'activa', estC:'#15803d', estBg:'#dcfce7', nota:'Plataforma asignada al contrato', custom:true}];
  CUSTOM_PLATFORMS['eol1']=[{key:'metacontratas_eol1', nom:'METACONTRATAS', desc:'Sistema de Gestión de Contratistas', url:'https://www.metacontratas.com', color:'#f3e5f5', est:'activa', estC:'#15803d', estBg:'#dcfce7', nota:'Plataforma asignada al contrato', custom:true}];
  // Requisitos de cada plataforma quedan vacíos — se agregan manualmente desde el contrato.
  // (Los requisitos propios de eol1/METACONTRATAS viven en CONTRATO_REQ_OVERRIDE, como "base".)
  PLATFORM_REQS={};

  const cp=['#2448E0','#3D62F5','#1a3db8','#4F75FF','#1E3A8A','#163278'];
  const ce=['#1E3A8A','#2448E0','#163278','#3D62F5','#0F2D6B','#2448E0'];

  // ── Helper: EMSIPOR docs para conductores ──────────────────────────
  function mkEmsiporDocs(nivel){
    // nivel: 'aprobado' | 'pendiente' | 'parcial'
    return REQ_EMSIPOR.map((r,i)=>{
      if(nivel==='aprobado') return {...r,plat:'EMSIPOR',estado:'ok',vence:addDays(180+(i*29)%120),files:['documento.pdf']};
      if(nivel==='parcial')  return i<5 ? {...r,plat:'EMSIPOR',estado:'ok',vence:addDays(120+(i*41)%100),files:['documento.pdf']} : {...r,plat:'EMSIPOR',estado:'falta',vence:null,files:[]};
      return {...r,plat:'EMSIPOR',estado:'falta',vence:null,files:[]};
    });
  }

  // ── Trabajadores ficticios — Minera Los Pelambres ─────────────────
  // [nombre, rut, cargo, contrato, nivel, vg, esConductor, licencia_interna]
  const DEMO_PER = [
    // Conductores (requieren EMSIPOR + Licencia Interna Mina)
    ['Ramírez Mondaca Carlos',     '15.234.678-9','Conductor Nacional',      'lp1','ok',      '',         true, {num:'LIM-2024-0341',estado:'vigente',  vence:'2026-11-30',emsipor:'aprobado'}],
    ['Contreras Sepúlveda Diego',  '14.123.456-K','Conductor Nacional',      'lp1','porvenc','2026-07-08',true, {num:'LIM-2024-0412',estado:'por_vencer',vence:'2026-07-08',emsipor:'aprobado'}],
    ['González Pizarro Roberto',   '12.111.222-3','Conductor Nacional',      'lp1','ok',      '',         true, {num:'LIM-2025-0087',estado:'vigente',  vence:'2027-02-14',emsipor:'aprobado'}],
    ['Herrera Cáceres Rodrigo',    '13.890.234-5','Conductor Nacional',      'lp1','falta',   '',         true, {num:null,           estado:'pendiente',vence:null,        emsipor:'pendiente'}],
    ['Pinto Leiva Mauricio',       '16.450.789-2','Conductor Pesado',        'lp1','ok',      '',         true, {num:'LIM-2025-0203',estado:'vigente',  vence:'2027-05-10',emsipor:'aprobado'}],
    ['Araya Fuenzalida Gonzalo',   '17.891.234-6','Conductor Pesado',        'lp1','ok',      '',         true, {num:'LIM-2025-0311',estado:'vigente',  vence:'2027-08-20',emsipor:'aprobado'}],
    // Supervisores, técnicos y operadores (sin EMSIPOR)
    ['Fuentes Gutiérrez Ana María','16.345.789-0','Supervisora HSE',         'lp1','ok',      '',         false,null],
    ['Valenzuela Mora Patricia',   '17.456.890-1','Prevencionista',          'lp1','ok',      '',         false,null],
    ['Soto Jiménez Claudia',       '19.012.456-7','Administradora Contrato', 'lp1','ok',      '',         false,null],
    ['Castro Vera Marcelo',        '16.789.123-4','Mecánico Industrial',     'lp1','venc',    '',         false,null],
    ['Muñoz Carrasco Felipe',      '18.567.901-2','Operador de Módulo',      'lp1','ok',      '',         false,null],
    ['Lagos Arenas Valentina',     '18.222.333-4','Supervisora de Turno',    'lp1','ok',      '',         false,null],
    ['Espinoza Rojas Hernán',      '15.678.901-3','Mecánico Diesel',         'lp1','ok',      '',         false,null],
    ['Morales Candia Javiera',     '17.123.456-8','Enfermera Faena',         'lp1','ok',      '',         false,null],
    ['Reyes Bustamante Jorge',     '14.567.890-5','Operador Cargador Frontal','lp1','porvenc','2026-08-15',false,null],
    ['Núñez Paredes Francisca',    '19.345.678-1','Supervisora Operaciones', 'lp1','ok',      '',         false,null],
    ['Ibáñez Tapia Cristóbal',     '16.901.234-7','Técnico Electromecánico', 'lp1','ok',      '',         false,null],
    ['Vera Salinas Amanda',        '15.456.789-0','Coordinadora Logística',  'lp1','falta',   '',         false,null],

    // ── Codelco · Andina ──────────────────────────────────────────
    ['Bravo Contreras Manuel',     '14.567.123-8','Supervisor de Terreno',    'and1','ok',      '',         false,null],
    ['Salazar Muñoz Pamela',       '15.678.234-9','Prevencionista de Riesgos','and1','ok',      '',         false,null],
    ['Toledo Ibarra Cristian',     '16.789.345-0','Mecánico Industrial',      'and1','porvenc','2026-08-05',false,null],
    ['Pizarro León Fernanda',      '17.890.456-1','Administradora de Contrato','and1','ok',     '',         false,null],
    ['Vargas Cortés Ignacio',      '18.901.567-2','Operador de Equipos',      'and1','falta',   '',         false,null],
    ['Sáez Molina Daniela',        '19.012.678-3','Enfermera de Faena',       'and1','ok',      '',         false,null],
    ['Rojas Fuentes Matías',       '13.456.789-4','Técnico Eléctrico',        'and1','venc',    '',         false,null],
    ['Cárdenas Silva Josefa',      '12.345.678-5','Supervisora HSE',          'and1','ok',      '',         false,null],

    // ── Codelco · El Teniente ─────────────────────────────────────
    ['Fuentealba Rojas Ricardo',   '14.111.222-3','Supervisor de Mantención', 'ten1','ok',      '',         false,null],
    ['Cifuentes Bravo Carla',      '15.222.333-4','Prevencionista',           'ten1','ok',      '',         false,null],
    ['Aravena Torres Nicolás',     '16.333.444-5','Operador de Grúa',         'ten1','porvenc','2026-08-12',false,null],
    ['Bustos Herrera Camila',      '17.444.555-6','Administrativa de Contrato','ten1','ok',     '',         false,null],
    ['Sandoval Reyes Patricio',    '18.555.666-7','Mecánico Diesel',          'ten1','falta',   '',         false,null],
    ['Godoy Espinoza Valentina',   '19.666.777-8','Supervisora de Turno',     'ten1','ok',      '',         false,null],
    ['Leiva Campos Andrés',        '13.777.888-9','Técnico Electromecánico',  'ten1','venc',    '',         false,null],
    ['Paredes Vidal Consuelo',     '12.888.999-0','Enfermera de Faena',       'ten1','ok',      '',         false,null],

    // ── Lundin Mining · Candelaria ────────────────────────────────
    ['Escobar Muñoz Waldo',        '14.234.111-2','Supervisor de Operaciones','can2','ok',      '',         false,null],
    ['Fernández Rojas Bárbara',    '15.345.222-3','Prevencionista de Riesgos','can2','ok',      '',         false,null],
    ['Contreras Vega Sebastián',   '16.456.333-4','Operador de Equipos',      'can2','porvenc','2026-08-02',false,null],
    ['Mora Aguilera Javiera',      '17.567.444-5','Administradora de Contrato','can2','ok',     '',         false,null],
    ['Riquelme Soto Álvaro',       '18.678.555-6','Mecánico Industrial',      'can2','falta',   '',         false,null],
    ['Valdés Bravo Constanza',     '19.789.666-7','Supervisora HSE',          'can2','ok',      '',         false,null],
    ['Peña Castillo Diego',        '13.890.777-8','Técnico Eléctrico',        'can2','venc',    '',         false,null],
    ['Guzmán Lara Fernanda',       '12.901.888-9','Enfermera de Faena',       'can2','ok',      '',         false,null],

    // ── Lundin Mining · Caserones ─────────────────────────────────
    ['Muñoz Torres Ignacia',       '14.321.111-K','Supervisora de Terreno',   'cas1','ok',      '',         false,null],
    ['Salinas Ponce Rodrigo',      '15.432.222-1','Prevencionista',           'cas1','ok',      '',         false,null],
    ['Herrera Díaz Josefina',      '16.543.333-2','Operadora de Equipos',     'cas1','porvenc','2026-08-09',false,null],
    ['Campos Rivas Matías',        '17.654.444-3','Administrativo de Contrato','cas1','ok',     '',         false,null],
    ['Vera Contreras Nicole',      '18.765.555-4','Mecánica Diesel',          'cas1','falta',   '',         false,null],
    ['Alarcón Fuentes Pablo',      '19.876.666-5','Supervisor HSE',           'cas1','ok',      '',         false,null],
    ['Donoso Araya Francisca',     '13.987.777-6','Técnica Electromecánica',  'cas1','venc',    '',         false,null],
    ['Rivas Molina Tomás',         '12.098.888-7','Enfermero de Faena',       'cas1','ok',      '',         false,null],

    // ── Repsol · Parque Eólico Antofagasta I ───────────────────
    ['Vergara Muñoz Ignacio',      '14.111.333-5','Técnico de Turbinas Eólicas', 'eol1','ok',      '',         false,null],
    ['Torres Aliaga Marcela',      '15.222.444-6','Supervisora HSE',             'eol1','ok',      '',         false,null],
    ['Bahamóndez Ruiz Esteban',    '16.333.555-7','Operador de Grúa Telescópica','eol1','porvenc', '2026-08-06',false,null],
    ['Concha Rivas Yasna',         '17.444.666-8','Electricista Industrial',     'eol1','ok',      '',         false,null],
    ['Olivares Prieto Ricardo',    '18.555.777-9','Administrador de Contrato',   'eol1','ok',      '',         false,null],
    ['Farías Contreras Camila',    '19.666.888-0','Prevencionista de Riesgos',   'eol1','falta',   '',         false,null],
    ['Gallardo Meza Sebastián',    '13.777.999-1','Técnico en Instrumentación y Control','eol1','venc',    '',false,null],
    ['Riveros Campos Antonia',     '12.888.111-2','Jefa de Terreno',             'eol1','ok',      '',         false,null],
  ];

  // ── Equipos ficticios — Los Pelambres ─────────────────────────────
  // [nombre, patente, tipo, contrato, nivel, vg]
  const DEMO_EQ = [
    ['Volvo FH 500 6x4',          'ABCD-11','Tracto-Camión',   'lp1','ok',      ''],
    ['Mercedes Actros 2653',       'EFGH-22','Tracto-Camión',   'lp1','porvenc','2026-06-28'],
    ['Scania R500 6x4',            'GHIJ-33','Tracto-Camión',   'lp1','ok',      ''],
    ['Randon SR PT CS 0230',       'IJKL-31','Semirremolque',   'lp1','ok',      ''],
    ['Randon SR AL CS 0335',       'MNOP-42','Semirremolque',   'lp1','ok',      ''],
    ['Cometto 31 MS Plataforma',   'KLMN-51','Semirremolque',   'lp1','falta',   ''],
    ['Toyota Hilux 4x4 DX',        'QRST-51','Camioneta',       'lp1','ok',      ''],
    ['Mitsubishi L200 4x4',        'UVWX-61','Camioneta',       'lp1','venc',    ''],
    ['Ford Ranger XLT 4x4',        'WXYZ-71','Camioneta',       'lp1','ok',      ''],
    ['Chevrolet S10 4x4',          'YZAB-81','Camioneta',       'lp1','ok',      ''],
    ['JLG 1930 ES Alzahombre',     'CDEF-81','Alzahombre',      'lp1','ok',      ''],
    ['Genie GS-2032 Tijera',       'DEFG-82','Alzahombre',      'lp1','porvenc','2026-07-20'],
    ['Komatsu PC300LC-11',         'HIJK-91','Retroexcavadora', 'lp1','falta',   ''],
    ['Bus Mercedes Benz OF1721',   'JKLM-01','Bus',             'lp1','ok',      ''],
    ['Camión Aljibe Volvo FMX',    'LMNO-11','Camión Aljibe',   'lp1','ok',      ''],

    // ── Codelco · Andina ──────────────────────────────────────────
    ['Volvo FMX 500',              'ANDA-01','Tracto-Camión',   'and1','ok',      ''],
    ['Ford Ranger 4x4',            'ANDB-02','Camioneta',       'and1','ok',      ''],
    ['Komatsu PC200',              'ANDC-03','Excavadora',      'and1','porvenc','2026-07-25'],
    ['Genie GS-1930',              'ANDD-04','Alzahombre',      'and1','falta',   ''],
    ['Mercedes Actros 2653',       'ANDE-05','Tracto-Camión',   'and1','ok',      ''],
    ['Toyota Hilux 4x4',           'ANDF-06','Camioneta',       'and1','venc',    ''],

    // ── Codelco · El Teniente ─────────────────────────────────────
    ['Scania R500',                'TENA-01','Tracto-Camión',   'ten1','ok',      ''],
    ['Randon Semirremolque',       'TENB-02','Semirremolque',   'ten1','ok',      ''],
    ['Chevrolet S10',              'TENC-03','Camioneta',       'ten1','falta',   ''],
    ['JCB 3CX Retroexcavadora',    'TEND-04','Retroexcavadora', 'ten1','porvenc','2026-07-30'],
    ['Bus Mercedes Benz OF1721',   'TENE-05','Bus',             'ten1','ok',      ''],
    ['Manitou MT-1440',            'TENF-06','Manipulador Telescópico','ten1','venc',      ''],

    // ── Lundin Mining · Candelaria ────────────────────────────────
    ['Volvo FH 460',               'CANA-01','Tracto-Camión',   'can2','ok',      ''],
    ['Ford Ranger',                'CANB-02','Camioneta',       'can2','ok',      ''],
    ['Caterpillar 320',            'CANC-03','Excavadora',      'can2','falta',   ''],
    ['Genie GS-2032',              'CAND-04','Alzahombre',      'can2','porvenc','2026-07-18'],
    ['Mercedes Actros',            'CANE-05','Tracto-Camión',   'can2','ok',      ''],
    ['Toyota Hilux',               'CANF-06','Camioneta',       'can2','venc',    ''],

    // ── Lundin Mining · Caserones ─────────────────────────────────
    ['Scania G410',                'CASA-01','Tracto-Camión',   'cas1','ok',      ''],
    ['Randon Semirremolque',       'CASB-02','Semirremolque',   'cas1','ok',      ''],
    ['Chevrolet S10',              'CASC-03','Camioneta',       'cas1','falta',   ''],
    ['Komatsu PC300',              'CASD-04','Excavadora',      'cas1','porvenc','2026-07-22'],
    ['Bus Yutong',                 'CASE-05','Bus',             'cas1','ok',      ''],
    ['JLG Alzahombre',             'CASF-06','Alzahombre',      'cas1','venc',    ''],

    // ── Repsol · Parque Eólico Antofagasta I ───────────────────
    ['Liebherr LTM 1090',          'EOLA-01','Grúa',            'eol1','ok',      ''],
    ['Toyota Hilux 4x4 SRX',       'EOLB-02','Camioneta',       'eol1','ok',      ''],
    ['Genie GS-3232 Tijera',       'EOLC-03','Alzahombre',      'eol1','porvenc', '2026-08-11'],
    ['Mercedes Actros Pluma',      'EOLD-04','Camión Pluma',    'eol1','falta',   ''],
    ['Sennebogen 683 Horquilla',   'EOLE-05','Grúa Horquilla',  'eol1','ok',      ''],
    ['Caterpillar 140M',           'EOLF-06','Motoniveladora',  'eol1','venc',    ''],
  ];

  // Build personal
  personal = DEMO_PER.map((p,i)=>({
    id:'dp'+i, nombre:p[0], rut:p[1], cargo:p[2], contrato:p[3],
    tstatus:p[4], vg:p[5],
    esConductor:p[6], licencia_interna:p[7],
    emsipor_docs: p[6] ? mkEmsiporDocs(p[7]?p[7].emsipor:'pendiente') : null,
    color:cp[i%cp.length],
    docs:mkDocsLevel('personal',p[4],p[5],CONTRATO_PLAT[p[3]],p[3])
  }));

  // Build equipos
  equipos = DEMO_EQ.map((e,i)=>({
    id:'de'+i, nombre:e[0], rut:e[1], cargo:e[2], contrato:e[3],
    tstatus:e[4], vg:e[5],
    tipo:e[2], patente:e[1], marca:e[0].split(' ')[0], modelo:e[0].split(' ').slice(1).join(' '),
    color:ce[i%ce.length],
    docs:mkDocsLevel('equipo',e[4],e[5],CONTRATO_PLAT[e[3]],e[3])
  }));

  // Empresa docs por contrato — un doc por vencer, uno faltante (cada uno con la plataforma de su mandante)
  empresaState['lp1']  = mkDocs('empresa', planFull('empresa',[{i:6,v:14},{i:9,miss:true}],'lp1'), CONTRATO_PLAT['lp1'], 'lp1');
  empresaState['and1'] = mkDocs('empresa', planFull('empresa',[{i:1,v:20},{i:4,miss:true}],'and1'), CONTRATO_PLAT['and1'], 'and1');
  empresaState['ten1'] = mkDocs('empresa', planFull('empresa',[{i:2,v:25},{i:7,miss:true}],'ten1'), CONTRATO_PLAT['ten1'], 'ten1');
  empresaState['can2'] = mkDocs('empresa', planFull('empresa',[{i:0,v:16},{i:5,miss:true}],'can2'), CONTRATO_PLAT['can2'], 'can2');
  empresaState['cas1'] = mkDocs('empresa', planFull('empresa',[{i:3,v:22},{i:8,miss:true}],'cas1'), CONTRATO_PLAT['cas1'], 'cas1');
  empresaState['eol1'] = mkDocs('empresa', planFull('empresa',[{i:4,v:18},{i:0,miss:true}],'eol1'), CONTRATO_PLAT['eol1'], 'eol1');
}

/* =================== INIT LANDING =================== */
document.getElementById('s-faenas').textContent=FAENAS.length;
const sf2=document.getElementById('s-faenas2'); if(sf2) sf2.textContent=FAENAS.length;
const sf3=document.getElementById('s-faenas3'); if(sf3) sf3.textContent=FAENAS.length;
document.getElementById('landchips').innerHTML=FAENAS.map(f=>{
  const grpColor={AMSA:'#dbeafe',Lundin:'#fef3c7',Codelco:'#fee2e2'}[f.grp]||'#f1f5f9';
  const grpText={AMSA:'#1e3a8a',Lundin:'#78350f',Codelco:'#7f1d1d'}[f.grp]||'#1E293B';
  return `<span class="chip" style="background:${grpColor};color:${grpText};border:1px solid ${grpText}22">⛏️ ${f.n} <span class="reg">${f.reg.replace('Región de ','')}</span></span>`;
}).join('');

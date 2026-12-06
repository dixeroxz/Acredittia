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


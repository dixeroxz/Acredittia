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


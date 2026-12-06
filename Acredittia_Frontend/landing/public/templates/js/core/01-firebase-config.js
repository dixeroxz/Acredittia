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


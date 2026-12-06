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


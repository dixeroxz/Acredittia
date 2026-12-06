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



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


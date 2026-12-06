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


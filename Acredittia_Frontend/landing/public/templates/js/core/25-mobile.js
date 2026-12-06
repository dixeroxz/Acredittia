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



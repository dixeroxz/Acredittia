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

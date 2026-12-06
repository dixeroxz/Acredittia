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


function viewProyectos(){
  const all=[...personal.map(x=>({...x,cat:'personal'})),...equipos.map(x=>({...x,cat:'equipo'}))];
  let venc=0,porv=0,falta=0;
  all.forEach(s=>{const st=subjectStats(s);venc+=st.venc;porv+=st.porvenc;falta+=st.falta;});
  const critList=[];
  all.forEach(s=>{ s.docs.forEach(d=>{ const st=docStatus(d);
    if(st==='venc') critList.push({s,d,tipo:'venc'});
    else if(st==='porvenc') critList.push({s,d,tipo:'porvenc'}); }); });
  critList.sort((a,b)=> (a.d.vence?diasPara(a.d.vence):999)-(b.d.vence?diasPara(b.d.vence):999));
  let aiLines=critList.slice(0,4).map(x=>{
    const dd=diasPara(x.d.vence); const cont=getContrato(x.s.contrato);
    if(x.tipo==='venc') return `<div class="line crit"><span class="i">⛔</span><div><b>${x.s.nombre}</b> (${cont.nombre}) — ${x.d.t} <b>venció hace ${Math.abs(dd)} días</b>. Renueva y vuelve a cargar el documento.</div></div>`;
    return `<div class="line warn"><span class="i">⏰</span><div><b>${x.s.nombre}</b> (${cont.nombre}) — ${x.d.t} <b>vence en ${dd} días</b> (${fmt(x.d.vence)}). Gestiona la renovación con tiempo.</div></div>`;
  }).join('');
  if(falta>0) aiLines+=`<div class="line"><span class="i">📋</span><div>Hay <b>${falta} documentos obligatorios pendientes</b> de carga entre tus proyectos. Entra a cada uno para verlos.</div></div>`;
  if(!aiLines) aiLines=`<div class="line good"><span class="i">✅</span><div>Todos tus proyectos están al día. ¡Buen trabajo!</div></div>`;

  const cards=CONTRATOS.map(c=>{
    const p=getContrato(c.id); const ros=rosterContrato(c.id);
    let v=0,pv=0,fa=0,okSuj=0;
    ros.forEach(s=>{const st=subjectStats(s);v+=st.venc;pv+=st.porvenc;fa+=st.falta; if(st.venc===0&&st.porvenc===0&&st.falta===0)okSuj++;});
    const np=personal.filter(x=>x.contrato===c.id).length, ne=equipos.filter(x=>x.contrato===c.id).length;
    let badge,bcls;
    if(v>0){badge=`⛔ ${v} vencido${v>1?'s':''}`;bcls='a-venc';}
    else if(pv>0){badge=`⏰ ${pv} por vencer`;bcls='a-porvenc';}
    else if(fa>0){badge=`📋 ${fa} pendiente${fa>1?'s':''}`;bcls='a-falta';}
    else {badge='✓ Al día';bcls='a-ok';}
    return `<div class="proj" onclick="openProj('${c.id}')">
      <div class="ribbon" style="background:linear-gradient(135deg,${p.faenaObj.ph},#0F172A)"></div>
      <div class="pjbody">
        <div class="pjtop"><span class="pjcod">${c.cod}</span><span class="alert ${bcls}">${badge}</span></div>
        <h3>${c.nombre}</h3>
        <div class="pjfaena">⛰️ ${p.faenaObj.n} <span class="reg">· ${p.faenaObj.emp} · ${p.faenaObj.reg}</span></div>
        <div class="pjmeta"><span>👷 ${np} personal</span><span>🚛 ${ne} equipos</span></div>
      </div></div>`;
  }).join('');

  return `
  <div class="ai">
    <div class="aih"><div class="ab">IA</div><div><b>Asistente ACREDITTIA</b><small>Revisión automática de tus documentos · ${fmt(addDays(0))}</small></div></div>
    ${aiLines}
  </div>

  <div class="kpis">
    <div class="kpi"><b>${CONTRATOS.length}</b><span>Proyectos activos</span></div>
    <div class="kpi bad"><b>${venc}</b><span>Documentos vencidos</span></div>
    <div class="kpi warn"><b>${porv}</b><span>Por vencer (30 días)</span></div>
    <div class="kpi"><b>${falta}</b><span>Pendientes de carga</span></div>
  </div>

  ${mapaPanel()}

  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
    <h3 style="font-size:1.12rem">Mis proyectos de acreditación</h3>
    <button class="btn btn-primary" style="padding:9px 18px" onclick="goFaenas()">+ Acreditar en nueva faena</button>
  </div>
  <div class="projgrid">${cards}</div>
  <p class="hint">💡 Puedes tener varios contratos en una misma faena: se identifican por el <b>nombre del contrato</b>.</p>`;
}

/* ----- Faenas ----- */

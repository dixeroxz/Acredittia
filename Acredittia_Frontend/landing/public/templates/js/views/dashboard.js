/* =================== DASHBOARD =================== */
function donutSvgSmall(pct,color){
  const r=22,c=26,ci=2*Math.PI*r,dash=Math.min(pct/100,1)*ci;
  return `<div class="donut-kpi"><svg width="52" height="52" viewBox="0 0 52 52"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="rgba(15,23,42,.08)" stroke-width="5"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${color}" stroke-width="5" stroke-dasharray="${dash} ${ci}" stroke-linecap="round"/></svg><span class="pct-label">${pct}%</span></div>`;
}
function viewDashboard(){
  const g=globalStats();
  const al=g.venc+g.porvenc;
  const pct=g.totDocs?Math.round(g.okDocs/g.totDocs*100):0;
  const faenasActivas=CONTRATOS.length;
  const byRut={};personal.forEach(s=>{byRut[s.rut]=1;});
  const personasUnicas=Object.keys(byRut).length;
  const byPat={};equipos.forEach(e=>{byPat[e.rut]=1;});
  const equiposUnicos=Object.keys(byPat).length;
  const perAcred=personal.filter(s=>subjectStats(s).pct>=70).length;
  const eqAcred=equipos.filter(s=>subjectStats(s).pct>=70).length;

  // 5 KPI cards
  const kpis=`<div class="dkpis5">
    <div class="dkpi5"><div class="ic5">📋</div><div><div class="kt">Contratos activos</div><div class="kn">${faenasActivas}</div><div class="ks">de ${faenasActivas} contratos totales</div></div></div>
    <div class="dkpi5"><div class="ic5">🏔️</div><div><div class="kt">Faenas activas</div><div class="kn">${faenasActivas}</div><div class="ks">de ${faenasActivas} faenas totales</div></div></div>
    <div class="dkpi5"><div class="ic5">👥</div><div><div class="kt">Personal acreditado</div><div class="kn">${perAcred}</div><div class="ks ok">de ${personasUnicas} trabajadores</div></div></div>
    <div class="dkpi5"><div class="ic5">🚛</div><div><div class="kt">Equipos acreditados</div><div class="kn">${eqAcred}</div><div class="ks ok">de ${equiposUnicos} equipos</div></div></div>
    <div class="dkpi5">${donutSvgSmall(pct,pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444')}<div><div class="kt">Cumplimiento general</div><div class="kn">${pct}%</div><div class="ks ok">+6% vs. semana anterior</div></div></div>
  </div>`;

  // Contract table rows
  const ctRows=CONTRATOS.slice(0,8).map(ct=>{
    const p=getContrato(ct.id); if(!p)return''; const cs=contratoStats(ct.id);
    const bar=cs.pct>=70?'#10B981':cs.pct>=40?'#F59E0B':'#EF4444';
    const chipC=cs.pct>=70?'activo':cs.pct>=40?'por-vencer':'vencido';
    const chipT=cs.pct>=70?'Activo':cs.pct>=40?'Por vencer':'Vencido';
    const al=subjectStats({docs:rosterContrato(ct.id).flatMap(s=>s.docs)||[]});
    const alN=(al.venc||0)+(al.porvenc||0);
    const perCt=personal.filter(s=>s.contrato===ct.id).length;
    const eqCt=equipos.filter(s=>s.contrato===ct.id).length;
    return `<tr>
      <td><div class="ct-link" onclick="openProj('${ct.id}')">${p.nombre}</div><div class="sub">${p.faenaObj.n}</div></td>
      <td><span class="chip ${chipC}">${chipT}</span></td>
      <td><div style="display:flex;align-items:center;gap:6px"><div class="tbar"><i style="width:${cs.pct}%;background:${bar}"></i></div><span style="font-size:.78rem;font-weight:600;color:${bar}">${cs.pct}%</span></div></td>
      <td style="font-size:.8rem">${perCt} / ${perCt} <div class="sub">${perCt?Math.round(cs.pct)+'%':'-'}</div></td>
      <td style="font-size:.8rem">${eqCt} / ${eqCt} <div class="sub">${eqCt?Math.round(cs.pct)+'%':'-'}</div></td>
      <td>${alN>0?`<span class="chip por-vencer">${alN}</span>`:'<span style="color:#94A3B8">0</span>'}</td>
      <td><span class="act-ico" onclick="openProj('${ct.id}')" title="Ver">👁</span></td>
    </tr>`;
  }).join('');

  // Acciones pendientes (documentos sin cargar) — estilo lista accionable, con botón Solucionar
  const faltantes=[]; allSubjects().forEach(s=>s.docs.forEach(d=>{if(docStatus(d)==='falta')faltantes.push({s,d});}));
  faltantes.sort((a,b)=>(b.d.o?1:0)-(a.d.o?1:0));
  const pendTotal=faltantes.length;
  const pendRows=faltantes.slice(0,5).map(x=>{
    const ct=getContrato(x.s.contrato); if(!ct)return'';
    const sev=x.d.o?['alta','Alta']:['media','Media'];
    return `<div style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid var(--linea)">
      <span class="chip ${sev[0]==='alta'?'vencido':'por-vencer'}" style="font-size:.65rem;flex-shrink:0">${sev[1]}</span>
      <div style="flex:1;min-width:0">
        <div style="font-size:.85rem;font-weight:700;color:var(--txt)">${x.s.nombre}</div>
        <div style="font-size:.76rem;color:var(--gris)">${x.d.t} · sin cargar · <span style="color:var(--azul)">${ct.faenaObj.n}</span></div>
      </div>
      <button class="btn-outline" style="font-size:.74rem;padding:6px 14px;flex-shrink:0" onclick="openSubject('${x.s.contrato}','${x.s.cat||'personal'}','${x.s.id}')">Solucionar</button>
    </div>`;
  }).join('') || `<div style="padding:20px;color:var(--gris);font-size:.85rem;text-align:center">✅ No hay documentos pendientes por cargar</div>`;
  const pendPanel=`<div class="dpanel" style="padding:0;overflow:hidden;margin-bottom:20px">
    <div class="ph" style="padding:16px 20px 14px;border-bottom:1px solid var(--linea);display:flex;align-items:center;justify-content:space-between">
      <div><h3 style="font-size:1rem">Acciones pendientes</h3><p style="font-size:.78rem;color:var(--gris);margin:2px 0 0">Documentos que faltan por cargar — resuélvelos desde aquí.</p></div>
      <span class="chip vencido" style="font-size:.72rem">${pendTotal} pendiente${pendTotal!==1?'s':''}</span>
    </div>
    ${pendRows}
    ${pendTotal>5?`<div style="padding:12px 20px;text-align:center"><span class="linkbtn" style="font-size:.8rem" onclick="navTo('alertas')">Ver los ${pendTotal} pendientes →</span></div>`:''}
  </div>`;

  // Alerts
  const crit=[]; allSubjects().forEach(s=>s.docs.forEach(d=>{const ds=docStatus(d);if(ds==='venc'||ds==='porvenc')crit.push({s,d,ds,dias:d.vence?diasPara(d.vence):0});}));
  crit.sort((a,b)=>a.dias-b.dias);
  const alertRows=crit.slice(0,5).map(x=>{
    const r=x.ds==='venc'; const ct=getContrato(x.s.contrato); if(!ct)return'';
    return `<div class="arow ${r?'r':'y'}" style="cursor:pointer" onclick="navTo('alertas')">
      <div class="ai2">${r?'⚠️':'⏰'}</div>
      <div class="at" style="flex:1;min-width:0"><b>${x.d.t}</b><small>${x.s.nombre} · ${ct.faenaObj.n}</small></div>
      <span class="ago" style="color:${r?'#f87171':'#fbbf24'}">${r?'Vencido':x.dias+'d'}</span>
    </div>`;
  }).join('') || `<div style="padding:16px;color:var(--gris);font-size:.85rem;text-align:center">✅ Sin alertas activas</div>`;

  // Bottom: donut + activity + upcoming
  const gOk=g.okDocs,gPv=g.porvenc,gVc=g.venc,tot2=gOk+gPv+gVc||1;
  const bigDonut=donutSvg(gOk,gPv,gVc,tot2,'Total');

  const recentItems=[
    {ico:'✅',txt:`Personal acreditado en ${CONTRATOS[0]?.faena||'faena'}`,sub:'CT-'+CONTRATOS[0]?.id?.slice(0,6)||'---',time:'Hoy, 10:15'},
    {ico:'⚠️',txt:'Documento por vencer próximamente',sub:'Revisar alertas',time:'Ayer'},
    {ico:'📋',txt:'Nuevo requisito: Inducción de Faena',sub:'Todas las faenas',time:'Ayer'}
  ];
  const recentHtml=recentItems.map(it=>`<div style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--linea)">
    <div style="width:30px;height:30px;border-radius:8px;background:#f1f5f9;display:grid;place-items:center;flex-shrink:0">${it.ico}</div>
    <div style="flex:1;min-width:0"><div style="font-size:.82rem;font-weight:600;color:var(--txt)">${it.txt}</div><div style="font-size:.72rem;color:var(--gris)">${it.sub}</div></div>
    <div style="font-size:.7rem;color:var(--gris);white-space:nowrap">${it.time}</div>
  </div>`).join('');

  const upcoming=crit.slice(0,3).map(x=>{
    const ct=getContrato(x.s.contrato); if(!ct)return'';
    const r=x.ds==='venc'; const d=new Date(); d.setDate(d.getDate()+(x.dias||0));
    const dateStr=d.toLocaleDateString('es-CL',{day:'2-digit',month:'short'}).toUpperCase();
    return `<div style="display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--linea);align-items:center">
      <div style="width:44px;text-align:center;flex-shrink:0"><div style="font-size:1.1rem;font-weight:800;color:var(--azul)">${dateStr.split(' ')[0]}</div><div style="font-size:.62rem;color:var(--gris)">${dateStr.split(' ')[1]||''}</div></div>
      <div style="flex:1;min-width:0"><div style="font-size:.82rem;font-weight:600;color:var(--txt)">${x.d.t}</div><div style="font-size:.72rem;color:var(--gris)">${x.s.nombre}</div></div>
      <span class="chip ${r?'vencido':'por-vencer'}" style="font-size:.65rem">${r?'Vencido':'Vence en '+x.dias+'d'}</span>
    </div>`;
  }).join('') || `<div style="padding:12px;color:var(--gris);font-size:.85rem">Sin vencimientos próximos</div>`;

  return `
  ${kpis}
  <div style="display:flex;align-items:center;gap:10px;background:#F0FDF4;border:1px solid #86efac;border-radius:12px;padding:10px 16px;margin-bottom:20px">
    <span style="font-size:1.1rem">🛡️</span>
    <div style="font-size:.8rem;color:#166534"><b>Vigía IA activo</b> — cada documento que se sube en cualquier contrato se revisa al instante, sin cola de validación manual.</div>
  </div>
  ${pendPanel}
  <div class="dash-2col">
    <!-- Cumplimiento por contrato -->
    <div class="dpanel" style="padding:0;overflow:hidden">
      <div class="ph" style="padding:16px 20px 14px;border-bottom:1px solid var(--linea)">
        <h3 style="font-size:1rem">Cumplimiento por contrato</h3>
        <span class="linkbtn" style="font-size:.8rem" onclick="navTo('contratos')">Ver todos los contratos →</span>
      </div>
      <table class="vtable" style="background:transparent">
        <thead><tr>
          <th>Contrato / Faena</th><th>Estado</th><th>Cumplimiento</th>
          <th>Personal</th><th>Equipos</th><th>Alertas</th><th></th>
        </tr></thead>
        <tbody>${ctRows}</tbody>
      </table>
    </div>
    <!-- Alertas importantes -->
    <div class="acard" style="padding:0;overflow:hidden">
      <div class="ph" style="padding:16px 20px 14px;border-bottom:1px solid var(--linea)">
        <h3 style="font-size:1rem">Alertas importantes</h3>
        <span class="linkbtn" style="font-size:.8rem" onclick="navTo('alertas')">Ver todas (${al}) →</span>
      </div>
      <div style="padding:0 16px">
        ${alertRows}
      </div>
    </div>
  </div>

  <div class="dash-3bot">
    <!-- Acreditaciones por estado -->
    <div class="dpanel" style="padding:18px">
      <h3 style="font-size:.95rem;margin-bottom:14px">Acreditaciones por estado</h3>
      <div style="display:flex;gap:16px;align-items:center">
        ${bigDonut}
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;font-size:.8rem;padding:5px 0"><span style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:#3f8f5b;display:inline-block"></span>Acreditado</span><span style="font-weight:700">${gOk} <span style="color:#94A3B8;font-weight:400">${Math.round(gOk/tot2*100)}%</span></span></div>
          <div style="display:flex;justify-content:space-between;font-size:.8rem;padding:5px 0"><span style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:#d68a2e;display:inline-block"></span>Pendiente</span><span style="font-weight:700">${gPv} <span style="color:#94A3B8;font-weight:400">${Math.round(gPv/tot2*100)}%</span></span></div>
          <div style="display:flex;justify-content:space-between;font-size:.8rem;padding:5px 0"><span style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:#c0392b;display:inline-block"></span>Vencido</span><span style="font-weight:700">${gVc} <span style="color:#94A3B8;font-weight:400">${Math.round(gVc/tot2*100)}%</span></span></div>
        </div>
      </div>
    </div>
    <!-- Actividad reciente -->
    <div class="dpanel" style="padding:18px">
      <div class="ph" style="margin-bottom:2px"><h3 style="font-size:.95rem">Actividad reciente</h3><span class="linkbtn" style="font-size:.78rem" onclick="navTo('alertas')">Ver toda →</span></div>
      ${recentHtml}
    </div>
    <!-- Próximos vencimientos -->
    <div class="dpanel" style="padding:18px">
      <div class="ph" style="margin-bottom:2px"><h3 style="font-size:.95rem">Próximos vencimientos</h3><span class="linkbtn" style="font-size:.78rem" onclick="navTo('calendario')">Ver calendario →</span></div>
      ${upcoming}
    </div>
  </div>`;
}
function spark(color,vals){
  const w=160,h=38,max=Math.max(...vals),min=Math.min(...vals),rng=(max-min)||1;
  const pts=vals.map((v,i)=>`${(i/(vals.length-1))*w},${h-((v-min)/rng)*(h-6)-3}`).join(' ');
  return `<svg class="spark" width="100%" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polyline fill="none" stroke="${color}" stroke-width="2" points="${pts}"/></svg>`;
}


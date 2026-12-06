/* =================== ALERTAS TABLE =================== */
function viewAlertasTable(){
  const crit=[]; allSubjects().forEach(s=>s.docs.forEach(d=>{const ds=docStatus(d);
    if(ds==='venc'||ds==='porvenc'){const ct=getContrato(s.contrato); if(ct)crit.push({s,d,ds,ct,dias:d.vence?diasPara(d.vence):0});}
  }));
  crit.sort((a,b)=>a.dias-b.dias);
  const criticas=crit.filter(x=>x.ds==='venc');
  const advertencias=crit.filter(x=>x.ds==='porvenc');
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">🔴</div><div><div class="kt">Críticas</div><div class="kn" style="color:#f87171">${criticas.length}</div><div class="ks bad">requieren atención</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⚠️</div><div><div class="kt">Advertencias</div><div class="kn" style="color:#fbbf24">${advertencias.length}</div><div class="ks warn">requieren atención</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(61,98,245,.15)">ℹ️</div><div><div class="kt">Informativas</div><div class="kn">${Math.max(0,crit.length-criticas.length-advertencias.length)+3}</div><div class="ks">nuevas</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Resueltas (30 días)</div><div class="kn">${Math.max(crit.length*2,4)}</div><div class="ks ok">en los últimos 30 días</div></div></div>
  </div>`;
  const ALL_ROWS=[
    ...criticas.map(x=>({tipo:'Crítica',cls:'critica',icon:'⊗',tit:`Vencimiento: ${x.d.t}`,sub:`${x.s.nombre} — RUT ${x.s.rut}`,rel:x.s.nombre,faena:x.ct.faenaObj.n+' / '+x.ct.nombre,fecha:`Hace ${Math.abs(x.dias)} días`,est:'no-leida',estLbl:'No leída'})),
    ...advertencias.map(x=>({tipo:'Advertencia',cls:'advertencia',icon:'⚠',tit:`Certificado próximo a vencer: ${x.d.t}`,sub:`Vence en ${x.dias} días`,rel:x.s.nombre,faena:x.ct.faenaObj.n+' / '+x.ct.nombre,fecha:`Hace ${Math.floor(Math.random()*6)+1} horas`,est:'no-leida',estLbl:'No leída'})),
    {tipo:'Informativa',cls:'informativa',icon:'ℹ',tit:'Documento actualizado',sub:'Política de Seguridad y Salud — REQ-009',rel:'Todas las faenas',faena:'Todas las faenas',fecha:'Hace 1 día',est:'leida',estLbl:'Leída'},
    {tipo:'Informativa',cls:'informativa',icon:'ℹ',tit:'Reporte generado',sub:'Cumplimiento de requisitos — todas las faenas',rel:'Sistema',faena:'Todas las faenas',fecha:'Hace 1 día',est:'leida',estLbl:'Leída'},
  ];
  const makeRows=(arr)=>arr.map(r=>`<tr>
    <td><span class="chip ${r.cls}" style="font-size:.65rem;display:inline-flex;align-items:center;gap:4px">${r.icon} ${r.tipo}</span></td>
    <td><div style="font-size:.85rem;font-weight:600;color:var(--txt)">${r.tit}</div><div class="sub">${r.sub}</div></td>
    <td><span class="chip ${r.cls}" style="font-size:.65rem">${r.tipo}</span></td>
    <td style="font-size:.8rem;color:var(--gris)">Personal</td>
    <td><div style="display:flex;align-items:center;gap:8px"><div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#3D62F5,#6B8FFF);color:#fff;display:grid;place-items:center;font-size:.7rem;font-weight:700;flex-shrink:0">${(r.rel[0]||'?').toUpperCase()}</div><div><div style="font-size:.8rem;font-weight:600;color:var(--txt)">${r.rel}</div></div></div></td>
    <td style="font-size:.8rem;color:var(--gris)">${r.faena}</td>
    <td style="font-size:.78rem;color:var(--gris)">${r.fecha}</td>
    <td><span class="chip ${r.est==='leida'?'activo':'vencido'}" style="font-size:.65rem">${r.estLbl}</span></td>
    <td><span class="act-ico" title="Ver">👁</span>&nbsp;<span class="act-ico" title="Opciones">⋮</span></td>
  </tr>`).join('');
  return `
  <div class="view-head">
    <div><h2>Alertas</h2><p>Supervisa y gestiona las alertas críticas y preventivas que requieren atención.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Configurar notificaciones — próximamente')">⚙ Configurar notificaciones</button>
    </div>
  </div>
  ${kpis}
  <div class="atabs">
    <span class="atab active" onclick="setAlertTab(this,'all')">Todas</span>
    <span class="atab" onclick="setAlertTab(this,'critica')">Críticas <span style="background:#fee2e2;color:#b91c1c;border-radius:10px;padding:1px 6px;font-size:.7rem">${criticas.length}</span></span>
    <span class="atab" onclick="setAlertTab(this,'advertencia')">Advertencias</span>
    <span class="atab" onclick="setAlertTab(this,'informativa')">Informativas</span>
    <span class="atab" onclick="setAlertTab(this,'leida')">Resueltas</span>
  </div>
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar alerta por palabra clave..." oninput="filterTable(this.value,'al-tbl')">
    <select class="view-select"><option>Estado: Todas</option></select>
    <select class="view-select"><option>Tipo: Todos</option></select>
    <select class="view-select"><option>Ámbito: Todos</option></select>
    <select class="view-select"><option>Faena: Todas</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="al-tbl">
      <thead><tr><th>Prioridad</th><th>Alerta</th><th>Tipo</th><th>Ámbito</th><th>Relacionado con</th><th>Faena / Contrato</th><th>Fecha</th><th>Estado</th><th>Acciones</th></tr></thead>
      <tbody id="al-tbody">${makeRows(ALL_ROWS)}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${ALL_ROWS.length} de ${ALL_ROWS.length} alertas</span></div>
  </div>`;
}
function setAlertTab(el,tipo){
  document.querySelectorAll('.atab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  const tbody=document.getElementById('al-tbody');
  if(!tbody)return;
  tbody.querySelectorAll('tr').forEach(tr=>{
    if(tipo==='all'){tr.style.display='';}
    else{const txt=tr.querySelector('.chip')?.textContent?.toLowerCase()||''; tr.style.display=txt.includes(tipo)?'':'none';}
  });
}


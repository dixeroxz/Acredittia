/* =================== PERSONAL TABLE =================== */
function viewPersonalTable(){
  const byRut={};
  personal.forEach(s=>{(byRut[s.rut]=byRut[s.rut]||[]).push(s);});
  const ruts=Object.keys(byRut);
  const acred=ruts.filter(r=>byRut[r].every(s=>subjectStats(s).pct>=70)).length;
  const porVencer=ruts.filter(r=>byRut[r].some(s=>{const st=subjectStats(s);return st.porvenc>0&&st.venc===0;})).length;
  const venc=ruts.filter(r=>byRut[r].some(s=>subjectStats(s).venc>0)).length;
  const sinFaena=Math.max(0,ruts.length-acred-porVencer-venc);
  const kpis=`<div class="dkpis5">
    <div class="dkpi5"><div class="ic5">👥</div><div><div class="kt">Total personal</div><div class="kn">${ruts.length}</div><div class="ks">en tu empresa</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Acreditados</div><div class="kn">${acred}</div><div class="ks ok">${Math.round(acred/ruts.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⏳</div><div><div class="kt">Por vencer (próx. 30 días)</div><div class="kn">${porVencer}</div><div class="ks warn">${Math.round(porVencer/ruts.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">❌</div><div><div class="kt">Vencidos</div><div class="kn">${venc}</div><div class="ks bad">${Math.round(venc/ruts.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(148,163,184,.15)">📋</div><div><div class="kt">Sin asignación a faena</div><div class="kn">${sinFaena}</div><div class="ks">${Math.round(sinFaena/ruts.length*100)||0}% del total</div></div></div>
  </div>`;
  const rows=ruts.map(rut=>{
    const recs=byRut[rut]; const s0=recs[0];
    let ok=0,tot=0,venc=0,pv=0;
    recs.forEach(r=>{const st=subjectStats(r);ok+=st.ok;tot+=st.total;venc+=st.venc;pv+=st.porvenc;});
    const chip=venc>0?['vencido','Vencido']:pv>0?['por-vencer','Por vencer']:['activo','Acreditado'];
    const ini=s0.nombre.split(' ').slice(0,2).map(w=>w[0]).join('');
    const faenas=recs.map(r=>{const c=getContrato(r.contrato);return c?c.faenaObj.n:'';}).filter(Boolean);
    const docVenc=recs.flatMap(r=>r.docs).filter(d=>d.vence).sort((a,b)=>diasPara(a.vence)-diasPara(b.vence));
    const nextVenc=docVenc.length?`<div style="font-size:.75rem;font-weight:600;color:${venc>0?'#f87171':pv>0?'#fbbf24':'var(--txt)'}">${fmt(docVenc[0].vence)}</div><div class="sub">${venc>0?'hace '+Math.abs(diasPara(docVenc[0].vence))+' días':diasPara(docVenc[0].vence)+' días'}</div>`:'<span style="color:#94A3B8">—</span>';
    const certs=recs.flatMap(r=>r.docs).filter(d=>docStatus(d)==='ok').slice(0,2).map(d=>`<span class="cert-tag">${d.t.slice(0,14)}</span>`).join('');
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:10px">
        <div class="p-row-av" style="background:${s0.color}">${ini}</div>
        <div><div class="ct-link" onclick="openSubject('${s0.contrato}','personal','${s0.id}')">${s0.nombre}</div><div class="sub">${rut}</div></div>
      </div></td>
      <td style="font-size:.8rem;color:var(--gris)">${rut}</td>
      <td style="font-size:.8rem">${s0.cargo}</td>
      <td style="font-size:.8rem">${faenas.length} faena${faenas.length>1?'s':''}<div class="sub" style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${faenas.join(', ')}</div></td>
      <td><span class="chip ${chip[0]}">${chip[1]}</span></td>
      <td>${nextVenc}</td>
      <td>${certs||'<span style="color:#94A3B8;font-size:.78rem">—</span>'}</td>
      <td><span class="act-ico" onclick="openSubject('${s0.contrato}','personal','${s0.id}')" title="Ver">👁</span>&nbsp;<span class="act-ico" title="Opciones">⋮</span></td>
    </tr>`;
  }).join('');
  return `
  <div class="view-head">
    <div><h2>Personal</h2><p>Gestiona y supervisa a todo el personal acreditado de tu empresa en sus diferentes faenas.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="goFaenas()">+ Agregar personal</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar por nombre, RUT o cargo..." oninput="filterTable(this.value,'pers-tbl')">
    <select class="view-select"><option>Estado: Todos</option><option>Acreditado</option><option>Por vencer</option><option>Vencido</option></select>
    <select class="view-select"><option>Faena: Todas</option></select>
    <select class="view-select"><option>Cargo: Todos</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="pers-tbl">
      <thead><tr><th>Trabajador</th><th>RUT</th><th>Cargo</th><th>Faenas asignadas</th><th>Estado</th><th>Vencimiento próximo</th><th>Certificaciones principales</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${ruts.length} de ${ruts.length} trabajadores</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}


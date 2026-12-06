/* =================== EQUIPOS TABLE =================== */
function viewEquiposTable(){
  const byPat={};
  equipos.forEach(e=>{(byPat[e.rut]=byPat[e.rut]||[]).push(e);});
  const pats=Object.keys(byPat);
  const acred=pats.filter(p=>byPat[p].every(e=>subjectStats(e).pct>=70)).length;
  const porVencer=pats.filter(p=>byPat[p].some(e=>{const st=subjectStats(e);return st.porvenc>0&&st.venc===0;})).length;
  const venc=pats.filter(p=>byPat[p].some(e=>subjectStats(e).venc>0)).length;
  const sinFaena=Math.max(0,pats.length-acred-porVencer-venc);
  const kpis=`<div class="dkpis5">
    <div class="dkpi5"><div class="ic5">🚛</div><div><div class="kt">Total equipos / vehículos</div><div class="kn">${pats.length}</div><div class="ks">en tu empresa</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Acreditados</div><div class="kn">${acred}</div><div class="ks ok">${Math.round(acred/pats.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⏳</div><div><div class="kt">Por vencer (próx. 30 días)</div><div class="kn">${porVencer}</div><div class="ks warn">${Math.round(porVencer/pats.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">❌</div><div><div class="kt">Vencidos</div><div class="kn">${venc}</div><div class="ks bad">${Math.round(venc/pats.length*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(148,163,184,.15)">📋</div><div><div class="kt">Sin asignación a faena</div><div class="kn">${sinFaena}</div><div class="ks">${Math.round(sinFaena/pats.length*100)||0}% del total</div></div></div>
  </div>`;
  const TIPO_ICO={'Tracto-Camión':'🚛','Camión':'🚚','Camioneta':'🚙','Grúa':'🏗️','Retroexcavadora':'🚜','Bus':'🚌','Furgón':'🚐','Generador':'⚡','Remolque':'🚛','Otro':'🔧'};
  const rows=pats.map(pat=>{
    const recs=byPat[pat]; const e0=recs[0];
    let ok=0,tot=0,venc=0,pv=0;
    recs.forEach(r=>{const st=subjectStats(r);ok+=st.ok;tot+=st.total;venc+=st.venc;pv+=st.porvenc;});
    const chip=venc>0?['vencido','Vencido']:pv>0?['por-vencer','Por vencer']:['activo','Acreditado'];
    const faenas=recs.map(r=>{const c=getContrato(r.contrato);return c?c.faenaObj.n:'';}).filter(Boolean);
    const docVenc=recs.flatMap(r=>r.docs).filter(d=>d.vence).sort((a,b)=>diasPara(a.vence)-diasPara(b.vence));
    const nextVenc=docVenc.length?`<div style="font-size:.75rem;font-weight:600;color:${venc>0?'#f87171':pv>0?'#fbbf24':'var(--txt)'}">${fmt(docVenc[0].vence)}</div><div class="sub">${venc>0?'hace '+Math.abs(diasPara(docVenc[0].vence))+' días':'en '+diasPara(docVenc[0].vence)+' días'}</div>`:'<span style="color:#94A3B8">—</span>';
    const certs=recs.flatMap(r=>r.docs).filter(d=>docStatus(d)==='ok').slice(0,2).map(d=>`<span class="cert-tag">${d.t.slice(0,12)}</span>`).join('');
    const ico=TIPO_ICO[e0.tipo]||'🔧';
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:10px">
        <div style="width:36px;height:36px;border-radius:10px;background:#EEF2FF;display:grid;place-items:center;font-size:1.1rem;flex-shrink:0">${ico}</div>
        <div><div class="ct-link" onclick="openSubject('${e0.contrato}','equipo','${e0.id}')">${e0.nombre}</div><div class="sub">Código: ${e0.id.slice(0,6).toUpperCase()}</div></div>
      </div></td>
      <td style="font-size:.82rem;font-weight:600;color:var(--cyan-d)">${pat}</td>
      <td style="font-size:.8rem;color:var(--gris)">${e0.tipo||'—'}</td>
      <td style="font-size:.8rem">${e0.cargo||'—'}</td>
      <td style="font-size:.8rem">${faenas.length} faena${faenas.length>1?'s':''}<div class="sub" style="max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${faenas.join(', ')}</div></td>
      <td><span class="chip ${chip[0]}">${chip[1]}</span></td>
      <td>${nextVenc}</td>
      <td>${certs||'<span style="color:#94A3B8;font-size:.78rem">—</span>'}</td>
      <td><span class="act-ico" onclick="openSubject('${e0.contrato}','equipo','${e0.id}')" title="Ver">👁</span>&nbsp;<span class="act-ico" title="Opciones">⋮</span></td>
    </tr>`;
  }).join('');
  return `
  <div class="view-head">
    <div><h2>Equipos / Vehículos</h2><p>Administra todos los equipos y vehículos acreditados de tu empresa.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="goFaenas()">+ Agregar equipo / vehículo</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar por patente, código interno o tipo..." oninput="filterTable(this.value,'eq-tbl')">
    <select class="view-select"><option>Estado: Todos</option><option>Acreditado</option><option>Por vencer</option><option>Vencido</option></select>
    <select class="view-select"><option>Faena: Todas</option></select>
    <select class="view-select"><option>Tipo: Todos</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="eq-tbl">
      <thead><tr><th>Equipo / Vehículo</th><th>Patente / ID</th><th>Tipo</th><th>Modelo / Marca</th><th>Faenas asignadas</th><th>Estado</th><th>Vencimiento próximo</th><th>Certificaciones principales</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${pats.length} de ${pats.length} equipos</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}


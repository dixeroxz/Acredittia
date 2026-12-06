/* =================== CONTRATOS TABLE =================== */
function viewContratosTable(){
  const g=globalStats();
  const tot=CONTRATOS.length;
  const activos=CONTRATOS.filter(c=>contratoStats(c.id).pct>=70).length;
  const porVencer=CONTRATOS.filter(c=>{const p=contratoStats(c.id).pct;return p>=40&&p<70;}).length;
  const vencidos=CONTRATOS.filter(c=>contratoStats(c.id).pct<40).length;
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">📋</div><div><div class="kt">Total contratos</div><div class="kn">${tot}</div><div class="ks">de todos los contratos</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Contratos activos</div><div class="kn">${activos}</div><div class="ks ok">${Math.round(activos/tot*100)}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⏳</div><div><div class="kt">Por vencer (próx. 90 días)</div><div class="kn">${porVencer}</div><div class="ks warn">${Math.round(porVencer/tot*100)}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">❌</div><div><div class="kt">Vencidos</div><div class="kn">${vencidos}</div><div class="ks bad">${Math.round(vencidos/tot*100)}% del total</div></div></div>
  </div>`;
  const rows=CONTRATOS.map(ct=>{
    const p=getContrato(ct.id); if(!p)return''; const cs=contratoStats(ct.id);
    const bar=cs.pct>=70?'#10B981':cs.pct>=40?'#F59E0B':'#EF4444';
    const chipC=cs.pct>=70?'activo':cs.pct>=40?'por-vencer':'vencido';
    const chipT=cs.pct>=70?'Activo':cs.pct>=40?'Por vencer':'Vencido';
    const perCt=personal.filter(s=>s.contrato===ct.id).length;
    const eqCt=equipos.filter(s=>s.contrato===ct.id).length;
    const alCt=personal.filter(s=>s.contrato===ct.id).reduce((a,s)=>{const st=subjectStats(s);return a+st.venc+st.porvenc;},0);
    const f=p.faenaObj;
    return `<tr>
      <td><div class="ct-link" onclick="openProj('${ct.id}')" style="font-size:.88rem">• ${p.nombre}</div><div class="sub">${f.n}</div></td>
      <td style="color:var(--gris);font-size:.8rem">${f.n}</td>
      <td style="font-size:.8rem;color:var(--gris)">01-01-2024</td>
      <td style="font-size:.8rem;color:var(--gris)">31-12-2025</td>
      <td><span class="chip ${chipC}">${chipT}</span></td>
      <td><div style="display:flex;align-items:center;gap:6px"><div class="tbar"><i style="width:${cs.pct}%;background:${bar}"></i></div><span style="font-size:.78rem;font-weight:600;color:${bar}">${cs.pct}%</span></div></td>
      <td style="font-size:.8rem">${perCt} / ${perCt}<div class="sub">${cs.pct}%</div></td>
      <td style="font-size:.8rem">${eqCt} / ${eqCt}<div class="sub">${cs.pct}%</div></td>
      <td>${alCt>0?`<span class="chip por-vencer">${alCt}</span>`:`<span style="color:#94A3B8;font-size:.8rem">0</span>`}</td>
      <td><span class="act-ico" onclick="openProj('${ct.id}')" title="Ver">👁</span>&nbsp;<span class="act-ico" onclick="deleteContrato('${ct.id}')" title="Eliminar contrato" style="color:#ef4444">🗑</span></td>
    </tr>`;
  }).join('');
  return `
  <div class="view-head">
    <div><h2>Contratos</h2><p>Administra todos los contratos de tu empresa en sus diferentes faenas.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="openNewContratoModal()">+ Nuevo contrato</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar contrato, faena o estado..." oninput="filterTable(this.value,'ct-tbl')">
    <select class="view-select"><option>Estado: Todos</option><option>Activo</option><option>Por vencer</option><option>Vencido</option></select>
    <select class="view-select"><option>Faena: Todas</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="ct-tbl">
      <thead><tr><th>Contrato</th><th>Faena</th><th>Inicio</th><th>Término</th><th>Estado</th><th>Cumplimiento</th><th>Personal acreditado</th><th>Equipos acreditados</th><th>Alertas</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${CONTRATOS.length} de ${CONTRATOS.length} contratos</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}


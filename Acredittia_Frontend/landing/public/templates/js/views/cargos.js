/* =================== CARGOS =================== */
function cargoGroups(){
  const map={};
  personal.forEach(p=>{ (map[p.cargo]=map[p.cargo]||[]).push(p); });
  return Object.entries(map).map(([nombre,arr])=>{
    const isConductor=/conductor/i.test(nombre);
    const isSupervisor=/supervisor|prevencionista/i.test(nombre);
    const categoria= isConductor?'Conducción':isSupervisor?'Supervisión / Prevención':'Operación';
    const reqCount=REQ_PERSONAL.length+(isConductor?REQ_EMSIPOR.length:0);
    let ok=0,tot=0;
    arr.forEach(s=>{ const st=subjectStats(s); ok+=st.ok; tot+=st.total; });
    const pct=tot?Math.round(ok/tot*100):0;
    return {nombre,categoria,n:arr.length,reqCount,pct,isConductor};
  }).sort((a,b)=>b.n-a.n);
}
function viewCargos(){
  const cargos=cargoGroups();
  const totPer=cargos.reduce((a,c)=>a+c.n,0);
  const conductorCargos=cargos.filter(c=>c.isConductor).length;
  const avgPct=cargos.length?Math.round(cargos.reduce((a,c)=>a+c.pct,0)/cargos.length):0;
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">🪪</div><div><div class="kt">Cargos catalogados</div><div class="kn">${cargos.length}</div><div class="ks">en tu dotación</div></div></div>
    <div class="dkpi5"><div class="ic5">👥</div><div><div class="kt">Trabajadores asignados</div><div class="kn">${totPer}</div><div class="ks">en todos los cargos</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(91,33,182,.15)">🚗</div><div><div class="kt">Cargos con EMSIPOR</div><div class="kn">${conductorCargos}</div><div class="ks">requieren licencia interna de mina</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Cumplimiento promedio</div><div class="kn">${avgPct}%</div><div class="ks ok">por cargo</div></div></div>
  </div>`;
  const CAT_COLOR={'Conducción':'#ede9fe','Supervisión / Prevención':'#dbeafe','Operación':'#dcfce7'};
  const CAT_TXT={'Conducción':'#5b21b6','Supervisión / Prevención':'#1e40af','Operación':'#166534'};
  const rows=cargos.map(c=>{
    const bar=c.pct>=70?'#10B981':c.pct>=40?'#F59E0B':'#EF4444';
    const chipC=c.pct>=70?'activo':c.pct>=40?'por-vencer':'vencido';
    const chipT=c.pct>=70?'Al día':c.pct>=40?'Atención':'Crítico';
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:10px"><div style="width:32px;height:32px;border-radius:8px;background:${CAT_COLOR[c.categoria]};display:grid;place-items:center;font-size:.9rem;flex-shrink:0">🪪</div><div><div style="font-size:.85rem;font-weight:600;color:var(--txt)">${c.nombre}</div></div></div></td>
      <td><span class="chip" style="background:${CAT_COLOR[c.categoria]};color:${CAT_TXT[c.categoria]};font-size:.68rem">${c.categoria}</span></td>
      <td style="font-size:.85rem;font-weight:600">${c.n}</td>
      <td style="font-size:.8rem;color:var(--gris)">${c.reqCount} documentos${c.isConductor?' <span style="color:#5b21b6">(+EMSIPOR)</span>':''}</td>
      <td><div style="display:flex;align-items:center;gap:6px"><div class="tbar"><i style="width:${c.pct}%;background:${bar}"></i></div><span style="font-size:.78rem;font-weight:600;color:${bar}">${c.pct}%</span></div></td>
      <td><span class="chip ${chipC}">${chipT}</span></td>
      <td><span class="act-ico" title="Ver personal" onclick="navTo('personas')">👁</span>&nbsp;<span class="act-ico" title="Opciones" onclick="toast('Editar plantilla de cargo — próximamente')">⋮</span></td>
    </tr>`;
  }).join('');
  return `
  <div class="view-head">
    <div><h2>Cargos</h2><p>Catálogo de cargos operativos y los requisitos documentales que exige cada uno.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="toast('Nuevo cargo — próximamente')">+ Nuevo cargo</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar cargo..." oninput="filterTable(this.value,'cargo-tbl')">
    <select class="view-select"><option>Categoría: Todas</option><option>Conducción</option><option>Supervisión / Prevención</option><option>Operación</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="cargo-tbl">
      <thead><tr><th>Cargo</th><th>Categoría</th><th>Trabajadores</th><th>Requisitos aplicables</th><th>Cumplimiento</th><th>Estado</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${cargos.length} de ${cargos.length} cargos</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}


/* =================== MANDANTES =================== */
function mandanteGroups(){
  const map={};
  FAENAS.forEach(f=>{ (map[f.grp]=map[f.grp]||{grp:f.grp,emp:f.emp,ph:f.ph,faenas:[]}).faenas.push(f); });
  return Object.values(map);
}
function viewMandantes(){
  const groups=mandanteGroups();
  let totFaenas=0, totContratos=0, gOk=0, gTot=0, gPers=0;
  const rows=groups.map(g=>{
    let ok=0,pv=0,vc=0,personas=0,contratos=0,faenasConCont=0;
    g.faenas.forEach(f=>{ const st=faenaStats(f.id); ok+=st.ok;pv+=st.pv;vc+=st.vc;personas+=st.personas;contratos+=st.cs.length; if(st.cs.length)faenasConCont++; });
    const tot=ok+pv+vc; const pct=tot?Math.round(ok/tot*100):0;
    totFaenas+=g.faenas.length; totContratos+=contratos; gOk+=ok; gTot+=tot; gPers+=personas;
    const estC=contratos===0?'inactivo':pct>=70?'activo':pct>=40?'por-vencer':'vencido';
    const estT=contratos===0?'Sin contratos':pct>=70?'Al día':pct>=40?'Atención':'Crítico';
    const firstFid=g.faenas[0].id;
    const faenaChips=g.faenas.map(f=>`<span class="act-ico" style="width:auto;padding:0 8px;border-radius:20px;font-size:.72rem;font-weight:600" title="${f.n}" onclick="openFaena('${f.id}')">${f.n}</span>`).join(' ');
    return `<tr>
      <td onclick="openFaena('${firstFid}')" style="cursor:pointer"><div style="display:flex;align-items:center;gap:12px"><div style="background:linear-gradient(135deg,${g.ph},#0F172A);width:38px;height:38px;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:700;font-size:1rem;flex-shrink:0">${(g.emp[0]||'?').toUpperCase()}</div><div><div style="font-size:.85rem;font-weight:600;color:var(--txt)">${g.emp}</div><div class="sub">${g.grp}</div></div></div></td>
      <td style="display:flex;flex-wrap:wrap;gap:6px;max-width:320px">${faenaChips}</td>
      <td style="font-size:.85rem;font-weight:600;color:var(--azul)">${contratos}</td>
      <td style="font-size:.8rem">${personas}</td>
      <td style="font-size:.8rem"><b>${ok}</b> / ${tot} <span class="tbar"><i style="width:${pct}%;background:${pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444'}"></i></span> <span style="font-size:.78rem;font-weight:600;color:var(--gris)">${pct}%</span></td>
      <td><span class="chip ${estC}">${estT}</span></td>
      <td><span class="act-ico" title="Ver faenas" onclick="openFaena('${firstFid}')">👁</span>&nbsp;<span class="act-ico" title="Opciones" onclick="toast('Opciones de mandante — próximamente')">⋮</span></td>
    </tr>`;
  }).join('');
  const pctG=gTot?Math.round(gOk/gTot*100):0;
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">🏢</div><div><div class="kt">Mandantes</div><div class="kn">${groups.length}</div><div class="ks">empresas mandantes</div></div></div>
    <div class="dkpi5"><div class="ic5">🏔️</div><div><div class="kt">Faenas asociadas</div><div class="kn">${totFaenas}</div><div class="ks">en todos los mandantes</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(61,98,245,.15)">📋</div><div><div class="kt">Contratos vigentes</div><div class="kn">${totContratos}</div><div class="ks">activos hoy</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Cumplimiento promedio</div><div class="kn">${pctG}%</div><div class="ks ok">${gPers} personas/equipos</div></div></div>
  </div>`;
  return `
  <div class="view-head">
    <div><h2>Mandantes</h2><p>Empresas mandantes y grupos mineros que administran las faenas donde operas.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="goFaenas()">+ Nueva faena</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar mandante o grupo..." oninput="filterTable(this.value,'mand-tbl')">
    <select class="view-select"><option>Estado: Todos</option><option>Al día</option><option>Atención</option><option>Crítico</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="mand-tbl">
      <thead><tr><th>Mandante</th><th>Faenas</th><th>Contratos</th><th>Personal + equipos</th><th>Cumplimiento</th><th>Estado</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${groups.length} de ${groups.length} mandantes</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}


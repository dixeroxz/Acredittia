/* =================== REQUISITOS TABLE =================== */
function viewRequisitosTable(){
  const allDocs=allSubjects().flatMap(s=>s.docs);
  const activos=allDocs.filter(d=>docStatus(d)==='ok').length;
  const porVencer=allDocs.filter(d=>docStatus(d)==='porvenc').length;
  const vencidos=allDocs.filter(d=>docStatus(d)==='venc').length;
  const inactivos=allDocs.filter(d=>docStatus(d)==='falta').length;
  const total=allDocs.length;
  const kpis=`<div class="dkpis5">
    <div class="dkpi5"><div class="ic5">📑</div><div><div class="kt">Total requisitos</div><div class="kn">${total}</div><div class="ks">en tu empresa</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Activos</div><div class="kn">${activos}</div><div class="ks ok">${Math.round(activos/total*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⏳</div><div><div class="kt">Por vencer (próx. 30 días)</div><div class="kn">${porVencer}</div><div class="ks warn">${Math.round(porVencer/total*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">❌</div><div><div class="kt">Vencidos</div><div class="kn">${vencidos}</div><div class="ks bad">${Math.round(vencidos/total*100)||0}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(148,163,184,.15)">⏸️</div><div><div class="kt">Inactivos / Pendientes</div><div class="kn">${inactivos}</div><div class="ks">${Math.round(inactivos/total*100)||0}% del total</div></div></div>
  </div>`;
  const TIPO_COLOR={'legal':'#dbeafe','medico':'#dcfce7','cap':'#fef3c7','adm':'#f3e8ff','tecnico':'#ffedd5'};
  const TIPO_LABEL={'o':'Obligatorio','n':'Opcional'};
  const REQ_TYPES=[
    {t:'Licencia de Conducir Clase A4',cod:'REQ-001',tipo:'Legal',ambito:'Personal',obl:'Sí',aplica:'Conductores',est:'ok',venc:activos>0?'2025-06-20':'—',docs:128},
    {t:'Examen Psicológico',cod:'REQ-002',tipo:'Médico',ambito:'Personal',obl:'Sí',aplica:'Todos los cargos',est:'ok',venc:'2025-07-15',docs:total},
    {t:'Inducción de Faena',cod:'REQ-003',tipo:'Capacitación',ambito:'Personal',obl:'Sí',aplica:'Todos los cargos',est:'ok',venc:'—',docs:Math.floor(total*0.8)},
    {t:'Seguro Complementario',cod:'REQ-004',tipo:'Legal',ambito:'Personal',obl:'No',aplica:'Todos los cargos',est:'ok',venc:'2025-08-30',docs:Math.floor(activos*0.7)},
    {t:'Certificado de Competencia Laboral SENCE',cod:'REQ-005',tipo:'Certificación',ambito:'Personal',obl:'No',aplica:'Operadores',est:'ok',venc:'2025-10-09',docs:64},
    {t:'Permiso de Circulación',cod:'REQ-006',tipo:'Legal',ambito:'Equipos / Vehículos',obl:'Sí',aplica:'Vehículos',est:'porvenc',venc:'2025-06-05',docs:24},
    {t:'Mantención Preventiva',cod:'REQ-007',tipo:'Técnico',ambito:'Equipos / Vehículos',obl:'Sí',aplica:'Equipos',est:'venc',venc:'2025-05-12',docs:17},
    {t:'DS 148 - Plan de Gestión de Residuos',cod:'REQ-008',tipo:'Medioambiental',ambito:'Empresa',obl:'No',aplica:'Todos',est:'ok',venc:'2025-10-01',docs:8},
  ];
  const chipColor={'ok':'activo','porvenc':'por-vencer','venc':'vencido','falta':'inactivo'};
  const chipLabel={'ok':'Activo','porvenc':'Por vencer','venc':'Vencido','falta':'Inactivo'};
  const rows=REQ_TYPES.map((r,i)=>`<tr>
    <td>
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:32px;height:32px;border-radius:8px;background:#EEF2FF;display:grid;place-items:center;font-size:.9rem;flex-shrink:0">📋</div>
        <div><div style="font-size:.85rem;font-weight:600;color:var(--txt)">${r.t}</div><div class="sub">${r.t.slice(0,30)+'...'}</div></div>
      </div>
    </td>
    <td style="font-size:.8rem;font-weight:600;color:var(--gris)">${r.cod}</td>
    <td><span class="chip activo" style="font-size:.65rem">${r.tipo}</span></td>
    <td style="font-size:.8rem;color:var(--gris)">${r.ambito}</td>
    <td style="font-size:.8rem;text-align:center">${r.obl}</td>
    <td style="font-size:.8rem;color:var(--gris)">${r.aplica}</td>
    <td><span class="chip ${chipColor[r.est]}">${chipLabel[r.est]}</span></td>
    <td style="font-size:.78rem;color:${r.est==='venc'?'#f87171':r.est==='porvenc'?'#fbbf24':'var(--gris)'}">${r.venc!=='—'?'<div>'+r.venc+'</div>':r.venc}</td>
    <td style="font-size:.82rem;font-weight:600;color:var(--azul)">${r.docs}</td>
    <td><span class="act-ico" title="Ver" onclick="toast('Ver requisito ${r.cod}')">👁</span>&nbsp;<span class="act-ico" title="Opciones">⋮</span></td>
  </tr>`).join('');
  return `
  <div class="view-head">
    <div><h2>Requisitos</h2><p>Administra y controla los requisitos exigidos en contratos y faenas.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="toast('Nuevo requisito — próximamente')">+ Nuevo requisito</button>
    </div>
  </div>
  ${kpis}
  <div class="view-filters">
    <input class="view-search" placeholder="Buscar requisito por nombre, código o tipo..." oninput="filterTable(this.value,'req-tbl')">
    <select class="view-select"><option>Tipo: Todos</option><option>Legal</option><option>Médico</option><option>Técnico</option><option>Capacitación</option></select>
    <select class="view-select"><option>Ámbito: Todos</option><option>Personal</option><option>Equipos / Vehículos</option><option>Empresa</option></select>
    <select class="view-select"><option>Estado: Todos</option><option>Activo</option><option>Por vencer</option><option>Vencido</option><option>Inactivo</option></select>
  </div>
  <div class="vtable-wrap">
    <table class="vtable" id="req-tbl">
      <thead><tr><th>Requisito</th><th>Código</th><th>Tipo</th><th>Ámbito</th><th>Obligatorio</th><th>Aplicable a</th><th>Estado</th><th>Vencimiento</th><th>Documentos asociados</th><th>Acciones</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tfoot"><span>Mostrando 1 a ${REQ_TYPES.length} de ${REQ_TYPES.length} requisitos</span><span style="color:var(--azul)">10 por página</span></div>
  </div>`;
}


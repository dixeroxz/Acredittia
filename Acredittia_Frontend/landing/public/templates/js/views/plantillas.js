/* =================== PLANTILLAS DE REQUISITOS (vista) =================== */
function viewPlantillas(){
  const TEMPLATES=[
    {key:'empresa',cat:'🏢 Empresa',sub:'Por contrato',reqs:REQ_EMPRESA,color:'#dbeafe',tc:'#1e40af',plat:'SIGA'},
    {key:'personal',cat:'👤 Personal',sub:'Por trabajador',reqs:REQ_PERSONAL,color:'#dcfce7',tc:'#166534',plat:'SIGA'},
    {key:'equipo',cat:'🚛 Equipo / Vehículo',sub:'Por unidad',reqs:REQ_EQUIPO,color:'#fef3c7',tc:'#92400e',plat:'SIGA'},
    {key:'emsipor',cat:'🪪 EMSIPOR conductores',sub:'Licencia interna de mina',reqs:REQ_EMSIPOR,color:'#ede9fe',tc:'#5b21b6',plat:'EMSIPOR'},
  ];
  const totDocs=TEMPLATES.reduce((a,t)=>a+t.reqs.length,0);
  const totObl=TEMPLATES.reduce((a,t)=>a+t.reqs.filter(r=>r.o).length,0);
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">📐</div><div><div class="kt">Plantillas</div><div class="kn">${TEMPLATES.length}</div><div class="ks">activas — Los Pelambres</div></div></div>
    <div class="dkpi5"><div class="ic5">📑</div><div><div class="kt">Documentos totales</div><div class="kn">${totDocs}</div><div class="ks">entre las 4 plantillas</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">❗</div><div><div class="kt">Obligatorios</div><div class="kn">${totObl}</div><div class="ks bad">${Math.round(totObl/totDocs*100)}% del total</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(148,163,184,.15)">🧩</div><div><div class="kt">Opcionales</div><div class="kn">${totDocs-totObl}</div><div class="ks">${100-Math.round(totObl/totDocs*100)}% del total</div></div></div>
  </div>`;
  const cards=TEMPLATES.map(t=>{
    const items=t.reqs.map(r=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--linea)">
        <span style="font-size:.83rem;color:var(--txt)">${r.t}</span>
        <div style="display:flex;align-items:center;gap:6px">
          <span class="chip" style="background:#e0f2fe;color:#0369a1;font-size:.62rem">📡 ${t.plat}</span>
          <span class="chip ${r.o?'vencido':'inactivo'}" style="font-size:.65rem">${r.o?'Obligatorio':'Opcional'}</span>
        </div>
      </div>`).join('');
    return `<div class="wcard" style="margin-bottom:16px">
      <div class="ph" style="align-items:center">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="background:${t.color};color:${t.tc};font-size:.78rem;font-weight:700;padding:6px 14px;border-radius:8px">${t.cat}</span>
          <span style="font-size:.78rem;color:var(--gris)">${t.sub}</span>
          <span style="font-size:.72rem;color:#0369a1;background:#e0f2fe;padding:3px 9px;border-radius:8px;font-weight:600">📡 Plataforma ${t.plat}</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <span style="font-size:.8rem;color:var(--gris)">${t.reqs.length} documentos · ${t.reqs.filter(r=>r.o).length} obligatorios</span>
          <button class="btn-outline" style="padding:7px 12px;font-size:.76rem" onclick="toast('Editar plantilla — próximamente')">✎ Editar</button>
        </div>
      </div>
      <div style="padding:4px 4px 0">${items}</div>
    </div>`;
  }).join('');
  return `
  <div class="view-head">
    <div><h2>Plantillas de requisitos</h2><p>Documentos exigidos por Los Pelambres para empresa, personal, equipos y conductores (EMSIPOR).</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar — próximamente')">↓ Exportar</button>
      <button class="btn-primary" onclick="toast('Nueva plantilla — próximamente')">+ Nueva plantilla</button>
    </div>
  </div>
  ${kpis}
  ${cards}`;
}


/* =================== CALENDARIO =================== */
function viewCalendario(){
  const crit=[]; allSubjects().forEach(s=>s.docs.forEach(d=>{const ds=docStatus(d);if(ds==='venc'||ds==='porvenc'){const ct=getContrato(s.contrato);if(ct)crit.push({s,d,ds,ct,dias:d.vence?diasPara(d.vence):0});}}));
  const g=globalStats();
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">📅</div><div><div class="kt">Vencimientos próximos</div><div class="kn">${g.porvenc+g.venc}</div><div class="ks warn">en los próximos 30 días</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(239,68,68,.15)">⚠️</div><div><div class="kt">Eventos críticos</div><div class="kn">${g.venc}</div><div class="ks bad">requieren atención</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(61,98,245,.15)">📌</div><div><div class="kt">Eventos programados</div><div class="kn">${CONTRATOS.length*2}</div><div class="ks">este mes</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">✅</div><div><div class="kt">Eventos completados</div><div class="kn">${g.okDocs}</div><div class="ks ok">este mes</div></div></div>
  </div>`;
  // Build month calendar
  const now=new Date(); const year=now.getFullYear(); const month=now.getMonth();
  const firstDay=new Date(year,month,1).getDay(); // 0=Sun
  const daysInMonth=new Date(year,month+1,0).getDate();
  const meses=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const dias=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  // Map events to days
  const evByDay={};
  crit.forEach(x=>{
    if(!x.d.vence)return;
    const d=new Date(x.d.vence+'T12:00:00');
    if(d.getFullYear()===year&&d.getMonth()===month){
      const day=d.getDate();
      (evByDay[day]=evByDay[day]||[]).push({t:x.d.t.slice(0,16),cls:x.ds==='venc'?'ev-venc':'ev-cap'});
    }
  });
  // Add some sample events
  evByDay[5]=(evByDay[5]||[]).concat([{t:'Inducción de faena',cls:'ev-cap'}]);
  evByDay[14]=(evByDay[14]||[]).concat([{t:'Entrega EPP',cls:'ev-otro'}]);
  evByDay[20]=(evByDay[20]||[]).concat([{t:'Capacitación SSMA',cls:'ev-cap'}]);
  // Grid cells
  const blanks=Array(firstDay===0?6:firstDay-1).fill(null); // Mon-first
  let cells='';
  blanks.forEach(()=>{ cells+=`<div class="cal-day" style="background:#fafafa"></div>`; });
  for(let d=1;d<=daysInMonth;d++){
    const isToday=d===now.getDate();
    const evs=(evByDay[d]||[]).slice(0,3).map(e=>`<div class="cal-ev ${e.cls}">${e.t}</div>`).join('');
    const more=(evByDay[d]||[]).length>3?`<div style="font-size:.6rem;color:var(--gris)">+${(evByDay[d]).length-3} más</div>`:'';
    cells+=`<div class="cal-day${isToday?' today':''}"><div class="dn">${d}</div>${evs}${more}</div>`;
  }
  // Upcoming sidebar
  const upcoming=crit.slice(0,5).map(x=>{
    const r=x.ds==='venc';
    const d2=new Date(x.d.vence+'T12:00:00');
    const dia=d2.getDate(); const mes=meses[d2.getMonth()].slice(0,3).toUpperCase();
    return `<div style="display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--linea);align-items:flex-start">
      <div style="background:${r?'#fee2e2':'#fef3c7'};border-radius:10px;padding:8px 12px;text-align:center;flex-shrink:0;min-width:50px">
        <div style="font-size:1.3rem;font-weight:900;color:${r?'#b91c1c':'#92400e'}">${dia}</div>
        <div style="font-size:.6rem;font-weight:700;color:${r?'#b91c1c':'#92400e'}">${mes}</div>
      </div>
      <div style="flex:1"><div style="font-size:.82rem;font-weight:600;color:var(--txt)">${x.d.t}</div>
        <div style="font-size:.75rem;color:var(--gris)">${x.s.nombre}</div>
        <div style="font-size:.75rem;color:var(--gris)">${x.ct.faenaObj.n}</div>
        <span class="chip ${r?'vencido':'por-vencer'}" style="font-size:.65rem;margin-top:4px;display:inline-block">${r?'Vencido':'Vence en '+x.dias+'d'}</span>
      </div>
    </div>`;
  }).join('') || `<div style="color:var(--gris);font-size:.85rem;padding:12px">Sin eventos próximos</div>`;
  return `
  <div class="view-head">
    <div><h2>Calendario</h2><p>Visualiza y gestiona los vencimientos y eventos importantes de acreditaciones, requisitos y mantenciones.</p></div>
    <div class="view-head-actions">
      <button class="btn-outline" onclick="toast('Exportar calendario — próximamente')">↓ Exportar calendario</button>
      <button class="btn-primary" onclick="toast('Nuevo evento — próximamente')">+ Nuevo evento</button>
    </div>
  </div>
  ${kpis}
  <div style="display:grid;grid-template-columns:1fr 280px;gap:16px;align-items:start">
    <div>
      <div class="cal-grid">
        <div class="cal-head">
          <div style="display:flex;align-items:center;gap:10px">
            <button class="cal-head-btn">←</button>
            <button style="padding:6px 14px;border-radius:8px;border:1px solid var(--linea);background:#fff;font-weight:600;font-size:.88rem;color:var(--azul)">Hoy</button>
            <button class="cal-head-btn">→</button>
            <span style="font-size:1rem;font-weight:700;color:var(--azul);margin-left:8px">${meses[month]} ${year}</span>
          </div>
          <div style="display:flex;gap:4px">
            <button class="cal-head-btn" style="padding:6px 10px;width:auto">Mes</button>
            <button class="cal-head-btn" style="padding:6px 10px;width:auto">Semana</button>
            <button class="cal-head-btn" style="padding:6px 10px;width:auto">Día</button>
            <button class="cal-head-btn" style="padding:6px 10px;width:auto">Agenda</button>
          </div>
        </div>
        <div class="cal-weekdays">${dias.slice(1).concat(dias[0]).map(d=>`<div class="cal-weekday">${d}</div>`).join('')}</div>
        <div class="cal-days">${cells}</div>
      </div>
      <div style="display:flex;gap:16px;margin-top:12px;flex-wrap:wrap;font-size:.78rem;color:var(--gris);background:var(--dpanel);padding:10px 16px;border-radius:12px;border:1px solid var(--dline)">
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#fee2e2;margin-right:4px"></span>Vencimiento</span>
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#dbeafe;margin-right:4px"></span>Mantención</span>
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#fef3c7;margin-right:4px"></span>Capacitación</span>
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#e9d5ff;margin-right:4px"></span>Administrativo</span>
        <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#dcfce7;margin-right:4px"></span>Entrega / Otro</span>
      </div>
    </div>
    <div class="dpanel" style="padding:0;overflow:hidden">
      <div style="padding:16px 18px;border-bottom:1px solid var(--linea);display:flex;justify-content:space-between;align-items:center">
        <span style="font-weight:700;font-size:.95rem;color:var(--txt)">Próximos eventos</span>
        <span class="linkbtn" style="font-size:.78rem">Ver calendario completo →</span>
      </div>
      <div style="padding:0 16px">${upcoming}</div>
    </div>
  </div>`;
}


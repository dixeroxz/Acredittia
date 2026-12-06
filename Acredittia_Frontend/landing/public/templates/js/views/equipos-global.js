/* =================== EQUIPOS GLOBAL (agrupados por patente) =================== */
const TIPOS_EQUIPO = ['Tracto-Camión','Camión','Camión Pluma','Camión Aljibe','Cama Baja','Semirremolque','Rampla Plana','Camioneta','JEEP','Bus','MINIBUS','Furgón','Automóvil','Grúa','Grúa Horquilla','Retroexcavadora','Motoniveladora','Equipo de levante','Equipo de producción','Otro'];

function viewEquiposGlobal(){
  if(!equipos.length) return `
    <h2 class="pagetitle" style="margin-bottom:4px">Equipos acreditándose</h2>
    <p class="pagesub">Aún no hay equipos registrados. Agrégalos desde un proyecto.</p>
    <div class="empty" style="padding:60px 20px">🚛<br><br>Sin equipos registrados.<br><small>Entra a un proyecto → categoría Equipo → Agregar equipo.</small></div>`;

  // Agrupar por patente (rut) — un equipo puede estar en varias faenas
  const byPat={};
  equipos.forEach(s=>{ const key=s.rut||s.id; (byPat[key]=byPat[key]||[]).push(s); });
  const patentes=Object.keys(byPat);

  // Stats globales
  const totalUnicos = patentes.length;
  const totalAcred  = equipos.length;
  const conVenc     = patentes.filter(p=>byPat[p].some(r=>subjectStats(r).venc>0)).length;
  const alDia       = patentes.filter(p=>byPat[p].every(r=>{ const st=subjectStats(r); return st.venc===0&&st.porvenc===0&&st.falta===0; })).length;

  // Renderizar una tarjeta de equipo
  function equipoCard(pat){
    const recs=byPat[pat]; const s0=recs[0];
    let ok=0,tot=0,venc=0,pv=0,fa=0;
    recs.forEach(r=>{ const st=subjectStats(r); ok+=st.ok; tot+=st.total; venc+=st.venc; pv+=st.porvenc; fa+=st.falta; });
    const pct=tot?Math.round(ok/tot*100):0;
    const al= venc>0?['a-venc',`⛔ ${venc} vencido${venc>1?'s':''}`]:
              pv>0?['a-porvenc',`⏰ ${pv} por vencer`]:
              fa>0?['a-falta',`📋 ${fa} pendiente${fa>1?'s':''}`]:['a-ok','✓ Al día'];
    const bar= venc>0?'var(--rojo)':pv>0?'var(--naranja)':fa>0?'var(--cyan)':'var(--verde)';
    const faenas=recs.map(r=>{ const ct=getContrato(r.contrato); return ct?ct.faenaObj.n:'—'; });
    const multi=recs.length>1?`<span class="multi">📍 ${recs.length} faenas</span>`:'';
    const sub=recs.length>1?faenas.join(' · '):(faenas[0]||'—');
    const marca = s0.marca ? `${s0.marca}${s0.modelo?' '+s0.modelo:''}` : s0.nombre;
    const anio  = s0.anio  ? ` · ${s0.anio}` : '';
    return `<div class="pcard" onclick="openSubject('${s0.contrato}','equipo','${s0.id}')">
      <div class="pic" style="background:${s0.color};font-size:1.3rem">🚛</div>
      <div class="pinfo">
        <h4>${pat}${multi}</h4>
        <small>${marca}${anio}</small>
        <small style="display:block;color:var(--gris);margin-top:2px">${sub}</small>
        <div class="bar" style="margin-top:8px"><i style="width:${pct}%;background:${bar}"></i></div>
      </div>
      <div class="right"><span class="alert ${al[0]}">${al[1]}</span><small style="color:var(--gris)">${ok}/${tot} al día</small></div>
    </div>`;
  }

  // Agrupar patentes por tipo de vehículo
  const byTipo={};
  patentes.forEach(pat=>{
    const s0=byPat[pat][0];
    const tipo = s0.tipo || s0.cargo || 'Otro';
    (byTipo[tipo]=byTipo[tipo]||[]).push(pat);
  });

  // Ordenar tipos según TIPOS_EQUIPO, luego los que no están en la lista
  const tiposOrdenados=[...TIPOS_EQUIPO.filter(t=>byTipo[t]), ...Object.keys(byTipo).filter(t=>!TIPOS_EQUIPO.includes(t))];

  // Renderizar por tipo
  const sections = tiposOrdenados.map(tipo=>{
    const pats = byTipo[tipo];
    const count = pats.length;
    const vencTipo = pats.filter(p=>byPat[p].some(r=>subjectStats(r).venc>0)).length;
    const badge = vencTipo>0 ? `<span class="alert a-venc" style="font-size:.7rem">⛔ ${vencTipo} con vencidos</span>` : '';
    return `
      <div style="margin-bottom:28px">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--linea)">
          <span style="font-size:1.1rem">${tipoIcon(tipo)}</span>
          <h3 style="font-size:1rem;font-weight:700;color:var(--azul)">${tipo}</h3>
          <span style="font-size:.78rem;color:var(--gris);background:var(--bg);padding:2px 10px;border-radius:12px;font-weight:600">${count} equipo${count>1?'s':''}</span>
          ${badge}
        </div>
        <div class="roster">${pats.map(equipoCard).join('')}</div>
      </div>`;
  }).join('');

  return `
  <h2 class="pagetitle" style="margin-bottom:4px">Equipos acreditándose</h2>
  <p class="pagesub">${totalUnicos} equipos únicos · ${totalAcred} acreditaciones · ${alDia} al día · ${conVenc} con vencimientos</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin-bottom:28px">
    <div class="kpi"><b>${totalUnicos}</b><span>Equipos únicos</span></div>
    <div class="kpi"><b>${totalAcred}</b><span>Acreditaciones activas</span></div>
    <div class="kpi ok"><b>${alDia}</b><span>Al día en todo</span></div>
    <div class="kpi bad"><b>${conVenc}</b><span>Con vencimientos</span></div>
  </div>
  ${sections}`;
}

function tipoIcon(tipo){
  const m={'Tracto-Camión':'🚛','Camión':'🚚','Camión Pluma':'🏗️','Camión Aljibe':'🚰','Cama Baja':'🚜','Semirremolque':'🚛','Rampla Plana':'🚛','Camioneta':'🚙','JEEP':'🚙','Bus':'🚌','MINIBUS':'🚐','Furgón':'🚐','Automóvil':'🚗','Grúa':'🏗️','Grúa Horquilla':'🏗️','Retroexcavadora':'🚜','Motoniveladora':'🚜'};
  return m[tipo]||'🔧';
}


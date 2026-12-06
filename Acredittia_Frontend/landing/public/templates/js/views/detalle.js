function viewDetalle(){
  const p=nav.proj,f=p.faenaObj,cat=nav.cat; const s=nav.subject; const c=CATS[cat];
  const st=subjectStats(s);
  // ¿esta persona/equipo está acreditándose en más de una faena?
  const recs=personaRecords(cat,s.rut);
  let switchHtml='';
  if(recs.length>1){
    const chips=recs.map(r=>{ const rc=getContrato(r.contrato); const rst=subjectStats(r); const active=r.id===s.id;
      const dot= rst.venc>0?'var(--rojo)':rst.porvenc>0?'var(--naranja)':rst.falta>0?'var(--cyan)':'var(--verde)';
      return `<div class="fchip ${active?'on':''}" onclick="openSubject('${r.contrato}','${cat}','${r.id}')">
        <span class="fd" style="background:${dot}"></span><b>${rc.faenaObj.n}</b><small>${rc.nombre} · ${rst.ok}/${rst.total}</small></div>`;
    }).join('');
    switchHtml=`<div class="fswitch"><div class="fsl">📍 Acreditándose en ${recs.length} faenas — los documentos se cargan por faena:</div><div class="fchips">${chips}</div></div>`;
  }
  let lines='';
  s.docs.forEach((d,i)=>{ const ds=docStatus(d);
    if(ds==='venc') lines+=`<div class="line crit"><span class="i">⛔</span><div><b>${d.t}</b> venció el ${fmt(d.vence)}. Renueva el documento y vuelve a cargarlo.</div></div>`;
    else if(ds==='porvenc') lines+=`<div class="line warn"><span class="i">⏰</span><div><b>${d.t}</b> vence en ${diasPara(d.vence)} días (${fmt(d.vence)}). Programa la renovación.</div></div>`;
  });
  const faltanObl=s.docs.filter(d=>docStatus(d)==='falta'&&d.o);
  if(faltanObl.length) lines+=`<div class="line"><span class="i">📋</span><div>Faltan <b>${faltanObl.length} documentos obligatorios</b>: ${faltanObl.map(d=>d.t).join(', ')}. Súbelos para completar la acreditación.</div></div>`;
  if(!lines) lines=`<div class="line good"><span class="i">✅</span><div>Este ${cat==='personal'?'trabajador':'equipo'} está completamente al día. No requiere acción.</div></div>`;

  const ini = cat==='personal'? s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('') : '🚛';
  let docsHtml=s.docs.map((d,i)=>docRow(s,d,i,cat)).join('');

  // ── Sección EMSIPOR / Licencia Interna Mina (solo conductores en faena LP) ──
  let emsiporHtml='';
  if(cat==='personal' && s.esConductor && s.licencia_interna){
    const li=s.licencia_interna;
    const liEstClr=li.estado==='vigente'?'#15803d':li.estado==='por_vencer'?'#92400e':'#991b1b';
    const liEstBg=li.estado==='vigente'?'#dcfce7':li.estado==='por_vencer'?'#fef3c7':'#fee2e2';
    const liEstTxt=li.estado==='vigente'?'Vigente':li.estado==='por_vencer'?'Por vencer':'Pendiente';
    const liNumHtml=li.num?`<span style="font-family:monospace;font-size:.82rem;color:var(--azul)">${li.num}</span>`:`<span style="color:#991b1b;font-size:.82rem">Sin LIM asignada</span>`;
    const liVenceHtml=li.vence?`<div style="font-size:.75rem;color:var(--gris)">Vence: <b>${li.vence}</b></div>`:'';
    const emsiDocs=s.emsipor_docs||[];
    const emsiOk=emsiDocs.filter(d=>d.estado==='ok').length;
    const emsiPct=emsiDocs.length?Math.round(emsiOk/emsiDocs.length*100):0;
    const emsiRows=emsiDocs.map((d,i)=>{
      const ds=d.estado; const loaded=ds==='ok';
      return `<div class="doc ${loaded?'okdoc':ds}" style="margin-bottom:8px">
        <div class="chk" onclick="toast('EMSIPOR actualizado — demo')">${loaded?'✓':''}</div>
        <div class="body"><h4>${d.t}<span class="${d.o?'obl':'opc'}">${d.o?'Obligatorio':'Opcional'}</span>${platTag(d.plat||'EMSIPOR')}</h4>
          <div class="venceinfo" style="color:${loaded?'var(--verde)':'#8f5223'}">${loaded?'✓ Cargado':'📋 Pendiente de carga'}</div>
          <div class="acts"><label class="upbtn">📎 Subir documento<input type="file" style="display:none" onchange="toast('Documento EMSIPOR cargado')"></label>
          <button class="exbtn" onclick="openExample('${d.ej}')">📄 Ver ejemplo</button></div>
        </div></div>`;
    }).join('');
    emsiporHtml=`
  <div style="background:#dbeafe;border:1.5px solid #93c5fd;border-radius:14px;padding:18px 20px;margin:18px 0">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:8px">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:40px;height:40px;background:#1e3a8a;border-radius:10px;display:grid;place-items:center;font-size:.75rem;font-weight:900;color:#fff">EM</div>
        <div><div style="font-size:.9rem;font-weight:700;color:#1e3a8a">EMSIPOR · Licencia Interna Mina</div>
          <div style="font-size:.73rem;color:#1e40af">Requerido para conductores en Minera Los Pelambres</div></div>
      </div>
      <span style="background:${liEstBg};color:${liEstClr};font-size:.72rem;font-weight:700;padding:4px 10px;border-radius:8px">${liEstTxt}</span>
    </div>
    <div style="display:flex;gap:18px;margin-bottom:14px;flex-wrap:wrap">
      <div><div style="font-size:.7rem;color:#1e40af;font-weight:600">Nº LIM</div>${liNumHtml}${liVenceHtml}</div>
      <div><div style="font-size:.7rem;color:#1e40af;font-weight:600">Proceso EMSIPOR</div>
        <div style="display:flex;align-items:center;gap:6px;margin-top:2px">
          <div style="width:100px;height:6px;background:#bfdbfe;border-radius:3px"><div style="width:${emsiPct}%;height:100%;background:#1e3a8a;border-radius:3px"></div></div>
          <span style="font-size:.78rem;font-weight:700;color:#1e3a8a">${emsiOk}/${emsiDocs.length} docs</span>
        </div>
      </div>
    </div>
    <details style="cursor:pointer">
      <summary style="font-size:.8rem;font-weight:600;color:#1e3a8a;list-style:none;display:flex;align-items:center;gap:6px">
        <span>▶</span> Ver documentos EMSIPOR (${emsiDocs.length} requeridos)
      </summary>
      <div style="margin-top:12px">${emsiRows}</div>
    </details>
  </div>`;
  } else if(cat==='personal' && s.esConductor){
    emsiporHtml=`<div style="background:#fee2e2;border:1.5px solid #fca5a5;border-radius:14px;padding:14px 18px;margin:18px 0">
      <div style="font-size:.85rem;font-weight:700;color:#991b1b">⛔ EMSIPOR requerido — datos no cargados</div>
      <div style="font-size:.75rem;color:#7f1d1d;margin-top:4px">Este conductor debe completar el proceso EMSIPOR para obtener su Licencia Interna Mina y poder operar vehículos dentro de Minera Los Pelambres.</div>
      <button class="btn-primary" style="margin-top:10px;font-size:.78rem" onclick="toast('Iniciar proceso EMSIPOR — demo')">Iniciar proceso EMSIPOR</button>
    </div>`;
  }

  return `<button class="backbtn" onclick="openCat('${p.id}','${cat}')">← Volver a ${c.label.toLowerCase()}</button>
  <div class="dethead"><div class="pic" style="background:${s.color}">${ini}</div>
    <div class="info"><h2>${s.nombre}</h2><small>${s.rut} · ${s.cargo}${s.esConductor?' · <span style="color:#1e3a8a;font-weight:700">🚗 Conductor</span>':''}</small>
      <div style="margin-top:6px;font-size:.84rem"><span class="fbadge">📍 ${f.n}</span> <span style="color:var(--gris)">· ${p.nombre}</span></div></div>
    <div class="prog"><b>${st.pct}%</b><br><small style="color:var(--gris)">${st.ok} de ${st.total} al día</small></div></div>

  ${switchHtml}

  <div class="ai">
    <div class="aih"><div class="ab">IA</div><div><b>Diagnóstico de acreditación · ${f.n}</b><small>Documentos exigidos por el estándar de esta faena</small></div></div>
    ${lines}
  </div>

  ${emsiporHtml}

  <h3 style="font-size:1.05rem;margin-bottom:12px">Documentos requeridos en ${f.n}</h3>
  ${docsHtml}`;
}
function platTag(plat){ return plat?`<span class="plat">📡 ${plat}</span>`:''; }
function docRow(s,d,i,cat){
  const ds=docStatus(d);
  let venceTxt='';
  if(ds==='venc') venceTxt=`<div class="venceinfo" style="color:var(--rojo);font-weight:600">⛔ DOCUMENTO VENCIDO · ${fmt(d.vence)} (hace ${Math.abs(diasPara(d.vence))} días)</div>`;
  else if(ds==='porvenc') venceTxt=`<div class="venceinfo" style="color:var(--naranja-d);font-weight:600">⏰ DOCUMENTO VA A VENCER · ${fmt(d.vence)} (en ${diasPara(d.vence)} días)</div>`;
  else if(ds==='ok'&&d.vence) venceTxt=`<div class="venceinfo" style="color:var(--verde)">✓ Vigente hasta ${fmt(d.vence)}</div>`;
  else if(ds==='ok') venceTxt=`<div class="venceinfo" style="color:var(--verde)">✓ Cargado</div>`;
  else venceTxt=`<div class="venceinfo" style="color:#8f5223">📋 Pendiente de carga</div>`;
  const files=(d.files||[]).map((fn,fx)=>`<span class="file-chip">📄 ${fn} <span class="x" onclick="event.stopPropagation();rmFile('${cat}','${s.id}',${i},${fx})">×</span></span>`).join('');
  return `<div class="doc ${ds==='ok'?'okdoc':ds}">
    <div class="chk" onclick="toggleDoc('${cat}','${s.id}',${i})">${ds!=='falta'?'✓':''}</div>
    <div class="body"><h4>${d.t}${d.o?'<span class="obl">Obligatorio</span>':'<span class="opc">Opcional</span>'}${platTag(d.plat||'SIGA')}</h4>
      ${venceTxt}
      <div class="acts">
        <label class="upbtn">📎 Subir documento<input type="file" style="display:none" onchange="upFile('${cat}','${s.id}',${i},this)"></label>
        <button class="exbtn" onclick="openExample('${d.ej}')">📄 Ver ejemplo</button>
        ${files}
      </div>
    </div></div>`;
}

/* ----- Empresa (checklist contrato) ----- */

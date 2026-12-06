function viewEmpresa(){
  const p=nav.proj,f=p.faenaObj; const docs=getEmpresaDocs(p.id);
  let lines='';
  docs.forEach((d,i)=>{const ds=docStatus(d);
    if(ds==='venc') lines+=`<div class="line crit"><span class="i">⛔</span><div><b>${d.t}</b> venció el ${fmt(d.vence)}.</div></div>`;
    else if(ds==='porvenc') lines+=`<div class="line warn"><span class="i">⏰</span><div><b>${d.t}</b> vence en ${diasPara(d.vence)} días.</div></div>`;});
  const faltan=docs.filter(d=>docStatus(d)==='falta'&&d.o);
  if(faltan.length) lines+=`<div class="line"><span class="i">📋</span><div>Faltan <b>${faltan.length} documentos obligatorios</b>: ${faltan.map(d=>d.t).join(', ')}.</div></div>`;
  if(!lines) lines=`<div class="line good"><span class="i">✅</span><div>La documentación de tu empresa está al día.</div></div>`;
  const okN=docs.filter(d=>docStatus(d)==='ok').length;
  const pct=Math.round(okN/docs.length*100);
  let rows=docs.map((d,i)=>docRowEmpresa(p.id,d,i)).join('');
  return `<button class="backbtn" onclick="openProj('${p.id}')">← Volver al contrato</button>
  <div class="dethead"><div class="pic" style="background:${CATS.empresa.color}">🏢</div>
    <div class="info"><h2>Acreditación de Empresa · ${p.nombre}</h2><small>Tiex SpA · ${f.n} · ${f.emp}</small></div>
    <div class="prog"><b>${pct}%</b><br><small style="color:var(--gris)">${okN} de ${docs.length} al día</small></div></div>
  <div class="ai"><div class="aih"><div class="ab">IA</div><div><b>Diagnóstico de acreditación</b><small>Revisado por IA contra el estándar de ${f.n}</small></div></div>${lines}</div>
  <h3 style="font-size:1.05rem;margin-bottom:12px">Documentos requeridos</h3>${rows}`;
}
function docRowEmpresa(fid,d,i){
  const ds=docStatus(d); let venceTxt='';
  if(ds==='venc') venceTxt=`<div class="venceinfo" style="color:var(--rojo);font-weight:600">⛔ DOCUMENTO VENCIDO · ${fmt(d.vence)}</div>`;
  else if(ds==='porvenc') venceTxt=`<div class="venceinfo" style="color:var(--naranja-d);font-weight:600">⏰ DOCUMENTO VA A VENCER · ${fmt(d.vence)} (en ${diasPara(d.vence)} días)</div>`;
  else if(ds==='ok') venceTxt=`<div class="venceinfo" style="color:var(--verde)">✓ ${d.vence?'Vigente hasta '+fmt(d.vence):'Cargado'}</div>`;
  else venceTxt=`<div class="venceinfo" style="color:#8f5223">📋 Pendiente de carga</div>`;
  const files=(d.files||[]).map((fn,fx)=>`<span class="file-chip">📄 ${fn} <span class="x" onclick="event.stopPropagation();rmFileEmp('${fid}',${i},${fx})">×</span></span>`).join('');
  return `<div class="doc ${ds==='ok'?'okdoc':ds}">
    <div class="chk" onclick="toggleDocEmp('${fid}',${i})">${ds!=='falta'?'✓':''}</div>
    <div class="body"><h4>${d.t}${d.o?'<span class="obl">Obligatorio</span>':'<span class="opc">Opcional</span>'}${platTag(d.plat||'SIGA')}</h4>${venceTxt}
    <div class="acts"><label class="upbtn">📎 Subir documento<input type="file" style="display:none" onchange="upFileEmp('${fid}',${i},this)"></label>
    <button class="exbtn" onclick="openExample('${d.ej}')">📄 Ver ejemplo</button>${files}</div></div></div>`;
}


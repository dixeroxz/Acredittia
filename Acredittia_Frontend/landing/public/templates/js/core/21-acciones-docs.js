/* =================== ACCIONES DOCS =================== */
function reRender(){ const y=window.scrollY; render(); window.scrollTo(0,y); }
/* ================================================================
   ANÁLISIS IA UNIVERSAL — se dispara al subir cualquier documento
   ================================================================ */
function showIADocModal(filename, docName, context){
  const ctxLabel={empresa:'Documentos de Empresa',personal:'Documentos de Personal',equipo:'Documentos de Equipos / Vehículos',contrato:'Contrato'}[context]||context;
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box" style="max-width:560px;width:95vw">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
      <div style="width:40px;height:40px;background:#dbeafe;border-radius:12px;display:grid;place-items:center;font-size:1.2rem;flex-shrink:0">🤖</div>
      <div>
        <div style="font-size:.98rem;font-weight:700;color:#1E293B">Análisis IA — ${docName}</div>
        <div style="font-size:.74rem;color:#64748b">${filename} · ${ctxLabel}</div>
      </div>
    </div>
    <div id="ia-doc-result">
      <div style="display:flex;align-items:center;gap:12px;padding:16px;background:#eff6ff;border-radius:10px;border:1px solid #bfdbfe">
        <div style="width:22px;height:22px;border:2.5px solid #3D62F5;border-top-color:transparent;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0"></div>
        <div><div style="font-size:.85rem;font-weight:600;color:#1d4ed8">IA analizando documento…</div>
        <div style="font-size:.74rem;color:#3d62f5;margin-top:2px">Verificando legibilidad, campos requeridos y estándar de faena Los Pelambres</div></div>
      </div>
    </div>
    <div style="margin-top:16px;display:flex;justify-content:flex-end">
      <button id="ia-doc-ok-btn" class="btn-primary" style="color:#fff;opacity:.35;cursor:default" disabled onclick="closeModal()">Aceptar</button>
    </div>
  </div></div>`;
  $('#modalroot').innerHTML=html;

  setTimeout(()=>{
    const resultDiv=document.getElementById('ia-doc-result');
    const okBtn=document.getElementById('ia-doc-ok-btn');
    if(!resultDiv) return;

    /* seleccionar alertas aleatorias */
    const pool=[...IA_ALERTAS];
    for(let k=pool.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[pool[k],pool[j]]=[pool[j],pool[k]];}
    const sinProblemas=Math.random()<0.40;
    let alertas, hasError;
    if(sinProblemas){
      alertas=[{nivel:'info',msg:'Documento reconocido correctamente. Todos los campos validados por IA.'},
               {nivel:'info',msg:'Resolución adecuada y sin alteraciones detectadas.'}];
      hasError=false;
    } else {
      const nErr=Math.floor(Math.random()*2);
      const nWarn=Math.floor(Math.random()*2)+1;
      alertas=[...pool.filter(a=>a.nivel==='error').slice(0,nErr),...pool.filter(a=>a.nivel==='warn').slice(0,nWarn)];
      if(!alertas.length) alertas=[pool.find(a=>a.nivel==='warn')];
      hasError=alertas.some(a=>a.nivel==='error');
    }

    const hdrBg=hasError?'#fff5f5':sinProblemas?'#f0fdf4':'#fffbeb';
    const hdrBorder=hasError?'#fca5a5':sinProblemas?'#86efac':'#fde68a';
    const hdrIcon=hasError?'⚠️':sinProblemas?'✅':'🟡';
    const hdrTitle=hasError?'Se detectaron problemas que requieren atención':sinProblemas?'Documento validado correctamente':'Cargado con observaciones menores';
    const hdrColor=hasError?'#b91c1c':sinProblemas?'#15803d':'#92400e';

    const alertRows=alertas.map(a=>`<div style="display:flex;align-items:flex-start;gap:8px;padding:9px 14px;border-bottom:1px solid #f1f5f9;background:${a.nivel==='error'?'#fff5f5':a.nivel==='warn'?'#fffbeb':'#f0fdf4'}">
      <span style="font-size:.9rem;margin-top:1px">${a.nivel==='error'?'🔴':a.nivel==='warn'?'⚠️':'✅'}</span>
      <div style="font-size:.8rem;color:${a.nivel==='error'?'#b91c1c':a.nivel==='warn'?'#92400e':'#15803d'}">${a.msg}</div>
    </div>`).join('');

    resultDiv.innerHTML=`<div style="background:${hdrBg};border:1.5px solid ${hdrBorder};border-radius:10px;overflow:hidden">
      <div style="display:flex;align-items:center;gap:10px;padding:11px 14px;border-bottom:1px solid ${hdrBorder}">
        <div style="width:28px;height:28px;background:${hdrBorder};border-radius:8px;display:grid;place-items:center;font-size:.9rem">${hdrIcon}</div>
        <div style="font-size:.85rem;font-weight:700;color:${hdrColor}">${hdrTitle}</div>
        <span style="margin-left:auto;font-size:.7rem;color:${hdrColor};font-weight:700">${alertas.length} hallazgo(s)</span>
      </div>
      ${alertRows}
    </div>
    ${hasError?`<div style="font-size:.75rem;color:#b91c1c;margin-top:8px;padding:0 2px">⚠ Se recomienda corregir antes de enviar a la plataforma. El documento fue igualmente guardado.</div>`:''}`;

    if(okBtn){okBtn.disabled=false;okBtn.style.opacity='1';okBtn.style.cursor='pointer';}
  }, 1850);
}

function toggleDoc(cat,id,i){ const s=find(cat,id); const d=s.docs[i];
  if(docStatus(d)==='falta'){ d.estado='ok'; if(!d.files.length)d.files=['documento.pdf']; }
  else { d.estado='falta'; d.files=[]; }
  syncSubject(); fsaveSubject(cat,s); persistState(); reRender(); toast('Documento actualizado'); }
function upFile(cat,id,i,inp){ if(!inp.files.length)return; const s=find(cat,id); const docName=s.docs[i].t; const fname=inp.files[0].name; s.docs[i].estado='ok'; s.docs[i].files=[fname]; syncSubject(); fsaveSubject(cat,s); persistState(); reRender(); showIADocModal(fname, docName, cat); }
function rmFile(cat,id,i,fx){ const s=find(cat,id); s.docs[i].files.splice(fx,1); if(!s.docs[i].files.length)s.docs[i].estado='falta'; syncSubject(); fsaveSubject(cat,s); persistState(); reRender(); }
function toggleDocEmp(fid,i){ const d=getEmpresaDocs(fid)[i]; if(docStatus(d)==='falta'){d.estado='ok';if(!d.files.length)d.files=['documento.pdf'];} else {d.estado='falta';d.files=[];} persistState(); reRender(); toast('Documento actualizado'); }
function upFileEmp(fid,i,inp){ if(!inp.files.length)return; const d=getEmpresaDocs(fid)[i]; const docName=d.t; const fname=inp.files[0].name; d.estado='ok'; d.files=[fname]; persistState(); reRender(); showIADocModal(fname, docName, 'empresa'); }
function rmFileEmp(fid,i,fx){ const d=getEmpresaDocs(fid)[i]; d.files.splice(fx,1); if(!d.files.length)d.estado='falta'; persistState(); reRender(); }
// keep nav.subject reference fresh
function syncSubject(){ if(nav.subject){ nav.subject = find(nav.cat,nav.subject.id)||nav.subject; } }


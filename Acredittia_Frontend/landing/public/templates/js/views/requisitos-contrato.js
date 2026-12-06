/* =================== REQUISITOS POR CONTRATO (ligados a plataforma / arranque / otro) =================== */
// Todo requisito de un contrato queda ligado a: una plataforma real del contrato, la Carpeta de
// Arranque, o "Otro" (manual, sin vínculo específico). Se reutiliza el mismo store PLATFORM_REQS
// (cid::vinculoKey) que ya usan las tarjetas de plataforma, así ambas vistas quedan sincronizadas.
function vinculosDeContrato(cid,fid){
  const plats=platformsOf(cid,fid).map(p=>({key:p.key, nom:p.nom, tipo:'plataforma', color:p.color||'#e0f2fe', tc:'#1E293B'}));
  return [...plats,
    {key:'arranque', nom:'Carpeta de Arranque', tipo:'arranque', color:'#fef3c7', tc:'#92400e'},
    {key:'otro', nom:'Otro', tipo:'otro', color:'#f1f5f9', tc:'#475569'}];
}
function vinculoKeyForPlat(cid,fid,platNom){
  const v=vinculosDeContrato(cid,fid).find(x=>x.nom===platNom);
  return v?v.key:'otro';
}
// Requisitos "base" que ACREDITTIA ya trae mapeados para la faena (plantillas REQ_*),
// agrupados bajo el vínculo de la plataforma principal del contrato.
function baseReqsFor(cid,fid){
  const kPrincipal=vinculoKeyForPlat(cid,fid,contratoPlat(cid));
  const out={};
  const push=(k,amb,arr)=>{ if(!out[k]) out[k]={personal:[],equipo:[],empresa:[]}; out[k][amb].push(...arr); };
  push(kPrincipal,'personal',reqTemplate('personal',cid));
  push(kPrincipal,'equipo',reqTemplate('equipo',cid));
  push(kPrincipal,'empresa',reqTemplate('empresa',cid));
  const emsiVinc=vinculosDeContrato(cid,fid).find(v=>v.nom==='EMSIPOR');
  if(emsiVinc) push(emsiVinc.key,'personal',REQ_EMSIPOR);
  return out;
}
function projTabRequisitosContrato(p){
  const cid=p.id, fid=p.faenaObj.id;
  const vinculos=vinculosDeContrato(cid,fid);
  const base=baseReqsFor(cid,fid);
  const cargos=[...new Set(personal.filter(s=>s.contrato===cid).map(s=>s.cargo).filter(Boolean))];
  let totalBase=0, totalCustom=0;
  vinculos.forEach(v=>{
    const b=base[v.key]||{personal:[],equipo:[],empresa:[]};
    totalBase+=b.personal.length+b.equipo.length+b.empresa.length;
    const c=platformReqs(cid,v.key);
    totalCustom+=c.personal.length+c.equipo.length+c.empresa.length;
  });
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">📡</div><div><div class="kt">Vínculos disponibles</div><div class="kn">${vinculos.length}</div><div class="ks">plataformas + arranque + otro</div></div></div>
    <div class="dkpi5"><div class="ic5">📚</div><div><div class="kt">Requisitos base ACREDITTIA</div><div class="kn">${totalBase}</div><div class="ks">ya mapeados para esta faena</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(91,33,182,.15)">✏️</div><div><div class="kt">Requisitos personalizados</div><div class="kn">${totalCustom}</div><div class="ks">agregados por ti</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">🪪</div><div><div class="kt">Cargos en este contrato</div><div class="kn">${cargos.length}</div><div class="ks">puedes exigir por cargo</div></div></div>
  </div>`;
  const rowsFor=(arr,ambito,cid,vkey,isBase)=>arr.map(r=>`
    <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--linea)">
      <div>
        <span style="font-size:.83rem;color:var(--txt)">${r.t}</span>
        ${r.cargo?`<span class="chip" style="background:#ede9fe;color:#5b21b6;font-size:.6rem;margin-left:6px">🪪 ${r.cargo}</span>`:(ambito==='personal'?`<span class="chip" style="background:#f1f5f9;color:#64748b;font-size:.6rem;margin-left:6px">Todos los cargos</span>`:'')}
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <span class="chip ${r.o?'vencido':'inactivo'}" style="font-size:.62rem">${r.o?'Obligatorio':'Opcional'}</span>
        ${isBase?`<span class="chip" style="background:#dbeafe;color:#1e40af;font-size:.6rem">Base ACREDITTIA</span>`:`<span class="act-ico" style="width:24px;height:24px;font-size:.7rem" title="Eliminar" onclick="removeContratoReq('${cid}','${vkey}','${ambito}','${r.id}')">✕</span>`}
      </div>
    </div>`).join('');
  const cards=vinculos.map(v=>{
    const b=base[v.key]||{personal:[],equipo:[],empresa:[]};
    const c=platformReqs(cid,v.key);
    const empresaRows=rowsFor(b.empresa,'empresa',cid,v.key,true)+rowsFor(c.empresa,'empresa',cid,v.key,false);
    const personalRows=rowsFor(b.personal,'personal',cid,v.key,true)+rowsFor(c.personal,'personal',cid,v.key,false);
    const equipoRows=rowsFor(b.equipo,'equipo',cid,v.key,true)+rowsFor(c.equipo,'equipo',cid,v.key,false);
    const tot=b.personal.length+b.equipo.length+b.empresa.length+c.personal.length+c.equipo.length+c.empresa.length;
    const arranqueBox = v.tipo!=='arranque' ? '' : `
      <div id="arranque-upload-${cid}" style="border:2px dashed #f59e0b;border-radius:12px;padding:16px;text-align:center;background:#fffbeb;margin:10px 0 16px;cursor:pointer" onclick="document.getElementById('arranque-file-${cid}').click()">
        <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:4px;flex-wrap:wrap">
          <span style="font-size:1.15rem">📤</span>
          <span style="font-size:.85rem;font-weight:700;color:#92400e">Subir Excel o documento de Carpeta de Arranque</span>
          <span style="font-size:.65rem;background:#fde68a;color:#78350f;padding:2px 7px;border-radius:6px;font-weight:700">IA AUTOMÁTICO</span>
        </div>
        <div style="font-size:.78rem;color:#92400e">Sube el checklist de arranque (.xlsx, .csv, .pdf) y ACREDITTIA detecta y deja definidos los requisitos por ti, en Empresa, Personal y Equipos.</div>
        <input type="file" accept=".xlsx,.xls,.csv,.pdf,.doc,.docx" style="display:none" id="arranque-file-${cid}" onchange="arranqueUploadHandle('${cid}',this)">
      </div>`;
    return `<div class="wcard" style="margin-bottom:16px">
      <div class="ph">
        <span style="background:${v.color};color:${v.tc};font-size:.78rem;font-weight:700;padding:6px 14px;border-radius:8px">${v.nom}</span>
        <span style="font-size:.78rem;color:var(--gris)">${tot} requisito${tot===1?'':'s'}</span>
      </div>
      ${arranqueBox}
      <div style="font-size:.75rem;font-weight:700;color:var(--azul);margin:8px 0 2px;display:flex;justify-content:space-between;align-items:center">🏢 Empresa <button class="btn-outline" style="padding:5px 10px;font-size:.7rem" onclick="openAddContratoReq('${cid}','${v.key}','empresa')">+ Agregar</button></div>
      ${empresaRows||'<div style="font-size:.78rem;color:var(--gris);padding:6px 0">Sin requisitos.</div>'}
      <div style="font-size:.75rem;font-weight:700;color:var(--azul);margin:10px 0 2px;display:flex;justify-content:space-between;align-items:center">👤 Personal <button class="btn-outline" style="padding:5px 10px;font-size:.7rem" onclick="openAddContratoReq('${cid}','${v.key}','personal')">+ Agregar</button></div>
      ${personalRows||'<div style="font-size:.78rem;color:var(--gris);padding:6px 0">Sin requisitos.</div>'}
      <div style="font-size:.75rem;font-weight:700;color:var(--azul);margin:10px 0 2px;display:flex;justify-content:space-between;align-items:center">🚛 Equipos <button class="btn-outline" style="padding:5px 10px;font-size:.7rem" onclick="openAddContratoReq('${cid}','${v.key}','equipo')">+ Agregar</button></div>
      ${equipoRows||'<div style="font-size:.78rem;color:var(--gris);padding:6px 0">Sin requisitos.</div>'}
    </div>`;
  }).join('');
  return `<div class="view-head" style="margin-bottom:16px">
    <div><h2 style="font-size:1.2rem;margin:0 0 4px">Requisitos del contrato</h2><p style="margin:0">Cada requisito queda ligado a una plataforma, a la Carpeta de Arranque, o marcado como Otro — y puede exigirse a todos los cargos o solo a uno.</p></div>
  </div>
  ${kpis}
  ${cards}`;
}
function openAddContratoReq(cid,vkey,ambito){
  const p=getContrato(cid);
  const v=vinculosDeContrato(cid,p.faenaObj.id).find(x=>x.key===vkey);
  const cargos=[...new Set(personal.filter(s=>s.contrato===cid).map(s=>s.cargo).filter(Boolean))];
  const cargoField= ambito==='personal' ? `<label>Cargo</label><select id="m-creq-cargo"><option value="">Todos los cargos</option>${cargos.map(c=>`<option value="${c}">${c}</option>`).join('')}</select>` : '';
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box">
    <h3>Agregar requisito</h3><div class="sub">Vínculo: <b>${v?v.nom:vkey}</b> — ${ambito==='personal'?'Personal':ambito==='empresa'?'Empresa':'Equipos'} · Contrato <b>${p.nombre}</b></div>
    <label>Nombre del requisito *</label><input id="m-creq-nombre" placeholder="Ej: Certificado de inducción">
    ${cargoField}
    <label>Exigencia</label><select id="m-creq-o"><option value="1">Obligatorio</option><option value="0">Opcional</option></select>
    <div class="row"><button class="cancelbtn" onclick="closeModal()">Cancelar</button>
    <button class="btn-orange" style="color:#fff" onclick="confirmAddContratoReq('${cid}','${vkey}','${ambito}')">Agregar →</button></div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}
function confirmAddContratoReq(cid,vkey,ambito){
  const t=$('#m-creq-nombre').value.trim();
  if(!t){ toast('Ingresa el nombre del requisito'); return; }
  const o=$('#m-creq-o').value==='1';
  const cargoEl=$('#m-creq-cargo');
  const cargo=cargoEl?cargoEl.value:'';
  const reqs=platformReqs(cid,vkey);
  reqs[ambito].push({id:'cr'+Date.now(), t, o, cargo});
  persistState();
  closeModal();
  toast('✓ Requisito agregado');
  reRender();
}
function removeContratoReq(cid,vkey,ambito,id){
  const reqs=platformReqs(cid,vkey);
  reqs[ambito]=reqs[ambito].filter(r=>r.id!==id);
  persistState();
  reRender();
}

function openAddPlataforma(cid){
  const p=getContrato(cid);
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box">
    <h3>Agregar plataforma</h3><div class="sub">Se asociará al contrato <b>${p.nombre}</b> (${p.faenaObj.n}). Luego podrás agregar los requisitos que esa plataforma exige, tanto para personal como para equipos.</div>
    <label>Nombre de la plataforma *</label><input id="m-plat-nombre" placeholder="Ej: SICEP, Portal Contratistas...">
    <label>Descripción</label><input id="m-plat-desc" placeholder="Ej: Sistema de control de acceso de la faena">
    <label>URL (opcional)</label><input id="m-plat-url" placeholder="https://...">
    <div class="row"><button class="cancelbtn" onclick="closeModal()">Cancelar</button>
    <button class="btn-orange" style="color:#fff" onclick="confirmAddPlataforma('${cid}')">Crear plataforma →</button></div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}
function confirmAddPlataforma(cid){
  const nombre=$('#m-plat-nombre').value.trim();
  if(!nombre){ toast('Ingresa el nombre de la plataforma'); return; }
  const desc=$('#m-plat-desc').value.trim()||'Plataforma agregada manualmente';
  const url=$('#m-plat-url').value.trim()||'#';
  const key='custom_'+Date.now();
  const colors=['#e0f2fe','#fff7ed','#f3e8ff','#dcfce7','#fee2e2'];
  const pl={key,nom:nombre,desc,url,color:colors[Math.floor(Math.random()*colors.length)],est:'activa',estC:'#15803d',estBg:'#dcfce7',nota:'Agregada manualmente',custom:true};
  if(!CUSTOM_PLATFORMS[cid]) CUSTOM_PLATFORMS[cid]=[];
  CUSTOM_PLATFORMS[cid].push(pl);
  persistState();
  toast('✓ Plataforma "'+nombre+'" creada');
  openPlataformaDetail(cid,key);
}
function openPlataformaDetail(cid,key){
  const p=getContrato(cid);
  const all=platformsOf(cid,p.faenaObj.id);
  const pl=all.find(x=>x.key===key); if(!pl){ toast('Plataforma no encontrada'); return; }
  const reqs=platformReqs(cid,key);
  const renderList=(arr,cat)=> arr.length? arr.map(r=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--linea)">
      <span style="font-size:.83rem;color:var(--txt)">${r.t}</span>
      <div style="display:flex;align-items:center;gap:8px">
        <span class="chip ${r.o?'vencido':'inactivo'}" style="font-size:.62rem">${r.o?'Obligatorio':'Opcional'}</span>
        <span class="act-ico" style="width:24px;height:24px;font-size:.7rem" title="Eliminar" onclick="removePlatformReq('${cid}','${key}','${cat}','${r.id}')">✕</span>
      </div>
    </div>`).join('') : `<div style="font-size:.78rem;color:var(--gris);padding:8px 0">Sin requisitos agregados aún.</div>`;
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box" style="max-width:560px">
    <h3>${pl.nom}</h3><div class="sub">${pl.desc}${pl.custom?' · <span style="color:#5b21b6">Plataforma personalizada</span>':''} — Contrato <b>${p.nombre}</b> (${p.faenaObj.n})</div>

    <div style="margin:16px 0 6px;font-size:.8rem;font-weight:700;color:var(--azul)">👤 Requisitos — Personal</div>
    <div>${renderList(reqs.personal,'personal')}</div>
    <div style="display:flex;gap:8px;margin-top:10px">
      <input id="m-preq-personal" placeholder="Ej: Certificado de inducción" style="flex:1">
      <select id="m-preq-personal-o" style="width:auto"><option value="1">Obligatorio</option><option value="0">Opcional</option></select>
      <button class="btn-outline" style="font-size:.78rem" onclick="addPlatformReq('${cid}','${key}','personal')">+ Agregar</button>
    </div>

    <div style="margin:20px 0 6px;font-size:.8rem;font-weight:700;color:var(--azul)">🚛 Requisitos — Equipos</div>
    <div>${renderList(reqs.equipo,'equipo')}</div>
    <div style="display:flex;gap:8px;margin-top:10px">
      <input id="m-preq-equipo" placeholder="Ej: Certificado GPS" style="flex:1">
      <select id="m-preq-equipo-o" style="width:auto"><option value="1">Obligatorio</option><option value="0">Opcional</option></select>
      <button class="btn-outline" style="font-size:.78rem" onclick="addPlatformReq('${cid}','${key}','equipo')">+ Agregar</button>
    </div>

    <div style="text-align:center;margin-top:14px"><span class="linkbtn" style="font-size:.76rem" onclick="closeModal();setProjTab('requisitosc')">Ver todos los requisitos del contrato →</span></div>
    <div class="row" style="margin-top:14px"><button class="cancelbtn" onclick="closeModal()">Cerrar</button></div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}
function addPlatformReq(cid,key,cat){
  const inp=$('#m-preq-'+cat); const osel=$('#m-preq-'+cat+'-o');
  const t=inp.value.trim(); if(!t){ toast('Ingresa el nombre del requisito'); return; }
  const o=osel.value==='1';
  const reqs=platformReqs(cid,key);
  reqs[cat].push({id:'pr'+Date.now(),t,o});
  persistState();
  toast('✓ Requisito agregado a '+cat);
  openPlataformaDetail(cid,key);
}
function removePlatformReq(cid,key,cat,id){
  const reqs=platformReqs(cid,key);
  reqs[cat]=reqs[cat].filter(r=>r.id!==id);
  persistState();
  openPlataformaDetail(cid,key);
}
function persistState(){
  if(currentCompanyId==='demo') saveDemoState();
  else if(currentCompanyId && currentCompanyId!=='tiex') saveCompanyData();
}


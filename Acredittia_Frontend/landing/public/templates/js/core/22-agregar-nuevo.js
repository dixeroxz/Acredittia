/* =================== AGREGAR NUEVO =================== */
function openAdd(cat,cid){
  const tpl=reqTemplate(cat,cid); const p=getContrato(cid);
  const nombre = cat==='personal'?'trabajador':'equipo';
  const campos = cat==='personal'
    ? `<label>Nombre completo</label><input id="m-nombre" placeholder="Ej: Roberto Díaz Soto">
       <label>RUT</label><input id="m-rut" placeholder="12.345.678-9">
       <label>Cargo</label><input id="m-cargo" placeholder="Ej: Operador de equipo">`
    : `<label>Patente *</label><input id="m-patente" placeholder="Ej: ABCD-12" style="text-transform:uppercase">
       <label>Marca *</label><input id="m-marca" placeholder="Ej: Volvo, Mercedes-Benz, Randon">
       <label>Modelo</label><input id="m-modelo" placeholder="Ej: FH 460, Actros 2653">
       <label>Año</label><input id="m-anio" placeholder="Ej: 2022" type="number" min="1990" max="2030">
       <label>Tipo de vehículo *</label>
       <select id="m-tipo"><option value="">— Seleccione uno —</option><option>Furgón</option><option>Bus</option><option>MINIBUS</option><option>Automóvil</option><option>Camioneta</option><option>JEEP</option><option>Camión</option><option>Camión Pluma</option><option>Camión Aljibe</option><option>Tracto-Camión</option><option>Cama Baja</option><option>Semirremolque</option><option>Rampla Plana</option><option>Grúa</option><option>Grúa Horquilla</option><option>Retroexcavadora</option><option>Motoniveladora</option><option>Equipo de levante</option><option>Equipo de producción</option><option>Otro</option></select>`;
  const lista=tpl.map(r=>`<li>${r.t} ${r.o?'<b style="color:#b91c1c">(obligatorio)</b>':'<span style="color:#b6a791">(opcional)</span>'}</li>`).join('');
  const docLabel = cat==='personal'?'la Cédula de Identidad':'el Padrón o Permiso de Circulación';
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box">
    <h3>Agregar ${nombre}</h3><div class="sub">Se sumará al contrato <b>${p.nombre}</b> (${p.faenaObj.n}). ACREDITTIA generará automáticamente todos los requisitos del estándar.</div>

    <div id="sofia-upload-box" style="border:2px dashed #93c5fd;border-radius:12px;padding:16px;text-align:center;background:#f0f7ff;margin-bottom:18px;cursor:pointer" onclick="document.getElementById('sofia-file-input').click()">
      <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:4px">
        <span style="font-size:1.2rem">✨</span>
        <span style="font-size:.85rem;font-weight:700;color:#1e40af">Crear con Sofía IA</span>
        <span style="font-size:.65rem;background:#dbeafe;color:#1e3a8a;padding:2px 7px;border-radius:6px">AUTOMÁTICO</span>
      </div>
      <div style="font-size:.78rem;color:#64748b">Sube ${docLabel} y Sofía completa el formulario por ti — sin escribir nada a mano.</div>
      <input type="file" accept="image/*,.pdf" style="display:none" id="sofia-file-input" onchange="sofiaExtract('${cat}',this)">
    </div>
    <div style="text-align:center;font-size:.72rem;color:#94a3b8;margin:-10px 0 16px">— o completa el formulario manualmente —</div>

    ${campos}
    <div class="reqpreview"><div class="ph">📋 Requisitos que se crearán (${tpl.length})</div><ul>${lista}</ul></div>
    <div class="row"><button class="cancelbtn" onclick="closeModal()">Cancelar</button>
    <button class="btn-orange" style="color:#fff" onclick="confirmAdd('${cat}','${cid}')">Crear y ver requisitos →</button></div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}

function sofiaExtract(cat,inp){
  if(!inp.files.length) return;
  const box=document.getElementById('sofia-upload-box');
  if(box){
    box.innerHTML=`<div style="display:flex;align-items:center;justify-content:center;gap:10px;padding:6px 0">
      <div style="width:20px;height:20px;border:2.5px solid #3D62F5;border-top-color:transparent;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0"></div>
      <div style="font-size:.83rem;font-weight:600;color:#1d4ed8">Sofía leyendo el documento…</div>
    </div>`;
    box.style.cursor='default'; box.removeAttribute('onclick');
  }
  setTimeout(()=>{
    let fields;
    if(cat==='personal'){
      const NOMBRES=['Roberto Díaz Soto','Manuel Andrés Pizarro','Katherine Soledad Reyes','Cristopher Ignacio Vega','Marcela Alejandra Toro'];
      const CARGOS=['Conductor','Operador de equipo','Mecánico','Supervisor de terreno','Prevencionista de riesgos'];
      const nombre=NOMBRES[Math.floor(Math.random()*NOMBRES.length)];
      const rut=`${Math.floor(Math.random()*9+1)}.${Math.floor(Math.random()*900+100)}.${Math.floor(Math.random()*900+100)}-${Math.floor(Math.random()*9)}`;
      const cargo=CARGOS[Math.floor(Math.random()*CARGOS.length)];
      if($('#m-nombre'))$('#m-nombre').value=nombre;
      if($('#m-rut'))$('#m-rut').value=rut;
      if($('#m-cargo'))$('#m-cargo').value=cargo;
      fields=[['Nombre',nombre],['RUT',rut],['Cargo sugerido',cargo]];
    } else {
      const MARCAS=[['Volvo','FH 460'],['Mercedes-Benz','Actros 2653'],['Scania','R 450'],['Komatsu','FG25']];
      const [marca,modelo]=MARCAS[Math.floor(Math.random()*MARCAS.length)];
      const patente=`${['B','C','D','H','J'][Math.floor(Math.random()*5)]}${['B','C','D','H','J'][Math.floor(Math.random()*5)]}${['X','Y','Z'][Math.floor(Math.random()*3)]}${Math.floor(Math.random()*90+10)}`;
      const anio=2018+Math.floor(Math.random()*7);
      if($('#m-patente'))$('#m-patente').value=patente;
      if($('#m-marca'))$('#m-marca').value=marca;
      if($('#m-modelo'))$('#m-modelo').value=modelo;
      if($('#m-anio'))$('#m-anio').value=anio;
      fields=[['Patente',patente],['Marca / Modelo',marca+' '+modelo],['Año',anio]];
    }
    if(box){
      box.innerHTML=`<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
        <div style="width:26px;height:26px;background:#16a34a;border-radius:8px;display:grid;place-items:center;color:#fff;font-size:.7rem;font-weight:900">✓</div>
        <div style="font-size:.83rem;font-weight:700;color:#166534">Sofía extrajo los datos automáticamente</div>
        <span style="margin-left:auto;font-size:.68rem;color:#16a34a;font-weight:700">96% confianza</span>
      </div>
      ${fields.map(([k,v])=>`<div style="display:flex;gap:8px;font-size:.78rem;margin-bottom:3px;text-align:left"><span style="color:#64748b;min-width:110px">${k}:</span><span style="font-weight:600;color:#1E293B">${v}</span></div>`).join('')}
      <div style="margin-top:6px;font-size:.72rem;color:#166534;text-align:left">✓ Campos completados abajo. Revísalos y crea cuando quieras — no necesitas validar nada más.</div>`;
      box.style.background='#f0fdf4'; box.style.borderColor='#86efac'; box.style.borderStyle='solid';
    }
    toast('✨ Sofía completó el formulario automáticamente');
  },1500);
}
// Sube un Excel/archivo con el checklist de la Carpeta de Arranque y simula la detección IA de
// sus requisitos, dejándolos definidos automáticamente en el vínculo 'arranque' del contrato
// (empresa, personal y equipos), sin que el equipo tenga que tipearlos uno por uno.
function arranqueUploadHandle(cid,inp){
  if(!inp.files.length) return;
  const fname=inp.files[0].name;
  const box=document.getElementById('arranque-upload-'+cid);
  if(box){
    box.innerHTML=`<div style="display:flex;align-items:center;justify-content:center;gap:10px;padding:6px 0">
      <div style="width:20px;height:20px;border:2.5px solid #d97706;border-top-color:transparent;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0"></div>
      <div style="font-size:.83rem;font-weight:600;color:#92400e">Leyendo "${fname}" y detectando requisitos…</div>
    </div>`;
    box.style.cursor='default'; box.removeAttribute('onclick');
  }
  setTimeout(()=>{
    const reqs=platformReqs(cid,'arranque');
    let added=0;
    ['empresa','personal','equipo'].forEach(amb=>{
      ARRANQUE_DETECTED[amb].forEach(item=>{
        const yaExiste=reqs[amb].some(r=>r.t===item.t);
        if(!yaExiste){ reqs[amb].push({id:'ar'+Date.now()+Math.random().toString(36).slice(2,6),t:item.t,o:item.o}); added++; }
      });
    });
    persistState();
    if(box){
      box.innerHTML=`<div style="display:flex;align-items:center;gap:8px;justify-content:center">
        <div style="width:26px;height:26px;background:#16a34a;border-radius:8px;display:grid;place-items:center;color:#fff;font-size:.7rem;font-weight:900">✓</div>
        <div style="font-size:.83rem;font-weight:700;color:#166534">${added?added+' requisitos detectados y agregados':'No se detectaron requisitos nuevos'} desde "${fname}"</div>
      </div>`;
      box.style.background='#f0fdf4'; box.style.borderColor='#86efac';
    }
    toast(added?`✓ ${added} requisitos de Carpeta de Arranque detectados`:'No se detectaron requisitos nuevos en el archivo');
    setTimeout(reRender,650);
  },1500);
}
function confirmAdd(cat,cid){
  let nombre, rut, cargo, extra={};
  if(cat==='personal'){
    nombre=$('#m-nombre').value.trim(); rut=$('#m-rut').value.trim(); cargo=$('#m-cargo').value.trim();
    if(!nombre){ toast('Ingresa el nombre del trabajador'); return; }
  } else {
    const patente=($('#m-patente').value||'').trim().toUpperCase();
    const marca=($('#m-marca').value||'').trim();
    const modelo=($('#m-modelo').value||'').trim();
    const anio=($('#m-anio').value||'').trim();
    const tipo=($('#m-tipo').value||'').trim();
    if(!patente){ toast('Ingresa la patente del equipo'); return; }
    if(!tipo){ toast('Selecciona el tipo de vehículo'); return; }
    nombre=[marca,modelo].filter(Boolean).join(' ') || patente;
    rut=patente;
    cargo=tipo;
    extra={marca,modelo,anio,tipo,patente};
  }
  const arr=cat==='personal'?personal:equipos;
  const id=cat[0]+'n'+Date.now();
  const colors=cat==='personal'?['#2448E0','#3D62F5','#1a3db8','#4F75FF']:['#1E3A8A','#2448E0','#163278','#3D62F5'];
  const nuevo={id,nombre,rut:rut||'—',cargo:cargo||'—',contrato:cid,color:colors[arr.length%colors.length],docs:mkDocs(cat,null,contratoPlat(cid),cid),...extra};
  arr.push(nuevo); persistState(); fsaveSubject(cat,nuevo);
  closeModal();
  toast(`${cat==='personal'?'Trabajador':'Equipo'} agregado con ${nuevo.docs.length} requisitos`);
  openSubject(cid,cat,id);
}

/* nuevo contrato — flujo con mockup IA */
function openNewContratoModal(){
  // Group faenas by empresa for <optgroup>
  const groups={};
  FAENAS.forEach(f=>{ if(!groups[f.grp]) groups[f.grp]=[]; groups[f.grp].push(f); });
  const grpOrder=['AMSA','Lundin','Codelco'];
  const faenasOpts=grpOrder.map(g=>groups[g]
    ?`<optgroup label="${g === 'AMSA' ? 'Antofagasta Minerals (AMSA)' : g === 'Lundin' ? 'Lundin Mining' : 'Codelco'}">`+
      groups[g].map(f=>`<option value="${f.id}"${f.id==='flp'?' selected':''}>${f.n}</option>`).join('')+
     `</optgroup>`:''
  ).join('');
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box" style="max-width:680px;width:95vw">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:4px">
      <div style="width:36px;height:36px;background:#dbeafe;border-radius:10px;display:grid;place-items:center;font-size:1.1rem">📋</div>
      <h3 style="margin:0;font-size:1.05rem">Crear nuevo contrato</h3>
    </div>
    <div class="sub" style="margin-bottom:18px">Define el contrato y selecciona la faena. ACREDITTIA cargará automáticamente los requisitos del estándar del mandante.</div>

    <!-- Sección 1: datos básicos -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px">
      <div><label>Nombre del contrato *</label><input id="m-cnombre" placeholder="Ej: Transporte y Operaciones MLP"></div>
      <div><label>Código / N° contrato</label><input id="m-ccod" placeholder="Ej: TIEX-MLP-TOP-2026"></div>
    </div>
    <label>Faena (mandante) *</label>
    <select id="m-cfaena" onchange="ncPreviewFaena()" style="margin-bottom:18px">${faenasOpts}</select>

    <!-- Subir contrato para análisis IA -->
    <div style="border:2px dashed #bfdbfe;border-radius:12px;padding:18px;text-align:center;background:#f0f7ff;margin-bottom:16px;cursor:pointer" onclick="ncSimulateIA()">
      <div style="font-size:1.4rem;margin-bottom:6px">🤖</div>
      <div style="font-size:.85rem;font-weight:700;color:#1e40af;margin-bottom:4px">Subir contrato para análisis IA <span style="font-size:.7rem;background:#dbeafe;color:#1e3a8a;padding:2px 7px;border-radius:6px;margin-left:6px">BETA</span></div>
      <div style="font-size:.75rem;color:#64748b">Sube el PDF o Word del contrato y la IA detectará automáticamente la faena, empresa mandante y tipo de servicio.</div>
      <div style="margin-top:10px"><span style="background:#1e40af;color:#fff;font-size:.75rem;font-weight:600;padding:6px 16px;border-radius:8px">📎 Seleccionar archivo</span></div>
      <input type="file" accept=".pdf,.doc,.docx" style="display:none" id="nc-file-input">
    </div>

    <!-- Panel IA análisis (oculto hasta simular) -->
    <div id="nc-ia-panel" style="display:none;background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;padding:14px;margin-bottom:16px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
        <div style="width:28px;height:28px;background:#16a34a;border-radius:8px;display:grid;place-items:center;color:#fff;font-size:.75rem;font-weight:900">IA</div>
        <div style="font-size:.85rem;font-weight:700;color:#166534">Análisis completado — datos detectados</div>
        <span style="margin-left:auto;font-size:.7rem;color:#16a34a">✓ 98% confianza</span>
      </div>
      ${[['Mandante','Minera Los Pelambres (Antofagasta Minerals)'],['Faena','Los Pelambres — IV Región'],['Tipo de servicio','Transporte de carga y operaciones mineras'],['Empresa contratista','Tiex SpA'],['Fecha inicio','01/01/2026'],['Fecha término','31/12/2027']].map(([k,v])=>`<div style="display:flex;gap:8px;font-size:.78rem;margin-bottom:4px"><span style="color:#64748b;min-width:130px">${k}:</span><span style="font-weight:600;color:#1E293B">${v}</span></div>`).join('')}
      <div style="margin-top:8px;font-size:.73rem;color:#166534">✓ Los datos han sido pre-llenados en el formulario. Puedes editarlos antes de crear.</div>
    </div>

    <!-- Preview requisitos de la faena -->
    <div id="nc-req-preview" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:18px">
      <div style="font-size:.82rem;font-weight:700;color:#1E293B;margin-bottom:10px">📋 Requisitos que se crearán para esta faena</div>
      <div id="nc-req-content"></div>
    </div>

    <div class="row">
      <button class="cancelbtn" onclick="closeModal()">Cancelar</button>
      <button class="btn-orange" style="color:#fff" onclick="confirmContratoNew()">Crear contrato →</button>
    </div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
  ncPreviewFaena();
}

function ncSimulateIA(){
  const uploadArea=document.querySelector('#modalroot [onclick="ncSimulateIA()"]');
  if(uploadArea){
    uploadArea.innerHTML=`<div style="display:flex;align-items:center;justify-content:center;gap:10px;padding:6px 0">
      <div style="width:20px;height:20px;border:2.5px solid #3D62F5;border-top-color:transparent;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0"></div>
      <div style="font-size:.83rem;font-weight:600;color:#1d4ed8">IA leyendo contrato…</div>
    </div>`;
    uploadArea.style.cursor='default';
    uploadArea.removeAttribute('onclick');
  }
  setTimeout(()=>{
    const panel=$('#nc-ia-panel'); if(!panel) return;
    /* pre-llenar campos */
    const fn=$('#m-cnombre'); const fc=$('#m-ccod'); const ff=$('#m-cfaena');
    if(fn&&!fn.value) fn.value='Transporte y Operaciones MLP';
    if(fc&&!fc.value) fc.value='TIEX-MLP-TOP-2026';
    if(ff){ ff.value='flp'; ncPreviewFaena(); }
    /* mostrar panel con observaciones del contrato */
    const contAlerts=[
      {nivel:'info', msg:'Mandante identificado: Minera Los Pelambres (Antofagasta Minerals).'},
      {nivel:'info', msg:'Empresa contratista identificada: Tiex SpA — RUT 76.543.210-9.'},
      {nivel:'info', msg:'Tipo de servicio: Transporte de carga y operaciones. Faena: Los Pelambres IV Región.'},
      {nivel:'warn', msg:'Fecha de término no encontrada en el documento. Se usará 31/12/2027 por defecto — verificar.'},
      {nivel:'warn', msg:'No se detectó cláusula de renovación automática. Se asumirá contrato sin renovación.'},
    ];
    const alertRows=contAlerts.map(a=>`<div style="display:flex;align-items:flex-start;gap:8px;padding:7px 12px;border-bottom:1px solid #d1fae5;background:${a.nivel==='warn'?'#fffbeb':'#f0fdf4'}">
      <span style="font-size:.85rem;margin-top:1px">${a.nivel==='warn'?'⚠️':'✅'}</span>
      <div style="font-size:.78rem;color:${a.nivel==='warn'?'#92400e':'#15803d'}">${a.msg}</div>
    </div>`).join('');
    panel.innerHTML=`<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
      <div style="width:28px;height:28px;background:#16a34a;border-radius:8px;display:grid;place-items:center;color:#fff;font-size:.75rem;font-weight:900">IA</div>
      <div style="font-size:.85rem;font-weight:700;color:#166534">Análisis completado — contrato leído</div>
      <span style="margin-left:auto;font-size:.7rem;color:#16a34a;font-weight:700">97% confianza</span>
    </div>
    <div style="border-radius:8px;overflow:hidden;border:1px solid #86efac;margin-bottom:10px">${alertRows}</div>
    <div style="font-size:.73rem;color:#166534">✓ Datos pre-llenados en el formulario. Puedes editarlos antes de crear el contrato.</div>`;
    panel.style.display='block';
    if(uploadArea) uploadArea.style.display='none';
  }, 2000);
}

function ncPreviewFaena(){
  const fid=$('#m-cfaena')?.value; if(!fid)return;
  const f=getFaena(fid);
  const cont=$('#nc-req-content'); if(!cont)return;
  const items=[
    {cat:'🏢 Empresa',reqs:REQ_EMPRESA,color:'#dbeafe',tc:'#1e40af'},
    {cat:'👤 Personal (c/u)',reqs:REQ_PERSONAL,color:'#dcfce7',tc:'#166534'},
    {cat:'🚛 Equipo (c/u)',reqs:REQ_EQUIPO,color:'#fef3c7',tc:'#92400e'},
    {cat:'🪪 EMSIPOR conductores',reqs:REQ_EMSIPOR,color:'#ede9fe',tc:'#5b21b6'},
  ];
  cont.innerHTML=`<div style="font-size:.75rem;color:#64748b;margin-bottom:8px">Faena seleccionada: <b style="color:#1E293B">${f.n} — ${f.emp}</b></div>`+
  items.map(it=>`<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
    <span style="background:${it.color};color:${it.tc};font-size:.7rem;font-weight:700;padding:2px 8px;border-radius:6px;min-width:160px">${it.cat}</span>
    <span style="font-size:.75rem;color:#1E293B">${it.reqs.length} documentos</span>
    <span style="font-size:.7rem;color:#64748b">(${it.reqs.filter(r=>r.o).length} obligatorios · ${it.reqs.filter(r=>!r.o).length} opcionales)</span>
  </div>`).join('');
}

function confirmContratoNew(){
  const nombre=$('#m-cnombre').value.trim();
  const cod=$('#m-ccod').value.trim();
  const fid=$('#m-cfaena').value;
  if(!nombre){ toast('Ingresa el nombre del contrato'); return; }
  if(!fid){ toast('Selecciona la faena'); return; }
  const id='c'+Date.now();
  const nCont={id,nombre,cod:cod||'S/N',faena:fid};
  CONTRATOS.push(nCont); fsaveContrato(nCont);
  empresaState[id]=mkDocs('empresa',null,contratoPlat(id),id);
  persistState();
  closeModal(); toast('✓ Contrato creado con todos los requisitos de '+getFaena(fid).n);
  openProj(id);
}

/* nuevo contrato en una faena (legacy — redirige al nuevo modal) */
function openNewContrato(fid){
  openNewContratoModal();
  // pre-select the faena after modal renders
  setTimeout(()=>{ const sel=$('#m-cfaena'); if(sel){sel.value=fid;ncPreviewFaena();} },50);
}
function confirmContrato(fid){
  confirmContratoNew();
}
function closeModal(){ $('#modalroot').innerHTML=''; }


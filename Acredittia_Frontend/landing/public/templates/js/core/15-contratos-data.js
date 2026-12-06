/* =================== CONTRATOS / PROYECTOS =================== */
// Un proyecto de acreditación = un CONTRATO dentro de una FAENA.
// Puede haber 2 (o más) contratos en la misma faena → se distinguen por NOMBRE DE CONTRATO.
// === Contratos reales de TIEX (transporte minero) ===
let CONTRATOS=[
  {id:'c0', nombre:'MLP Operaciones', cod:'TIEX-MLP-OP-2025', faena:'flp'},
  {id:'c1', nombre:'MLP 4100', cod:'TIEX-MLP-4100-2025', faena:'flp'},
  {id:'c2', nombre:'MLP PAO', cod:'TIEX-MLP-PAO-2025', faena:'flp'},
  {id:'c3', nombre:'Candelaria', cod:'TIEX-CAN-2025', faena:'fcan'},
  {id:'c4', nombre:'Centinela', cod:'TIEX-CEN-2025', faena:'fcen'},
  {id:'c5', nombre:'El Teniente', cod:'TIEX-TEN-2025', faena:'ften'},
];
function getContrato(id){ const c=CONTRATOS.find(x=>x.id===id); if(!c)return null; return {...c, faenaObj:getFaena(c.faena)}; }
function contratosDeFaena(fid){ return CONTRATOS.filter(c=>c.faena===fid); }

function deleteContrato(id){
  const ct=getContrato(id);
  if(!ct) return;
  const perCount=personal.filter(s=>s.contrato===id).length;
  const eqCount=equipos.filter(s=>s.contrato===id).length;
  const warn=perCount>0||eqCount>0
    ?`<div style="background:#fef3c7;border:1px solid #fcd34d;border-radius:10px;padding:12px;margin:14px 0;font-size:.8rem;color:#92400e">
        <strong>⚠️ Este contrato tiene datos asociados:</strong><br>
        ${perCount>0?`• ${perCount} trabajador(es) en el roster<br>`:''}
        ${eqCount>0?`• ${eqCount} equipo(s)/vehículo(s) en el roster<br>`:''}
        Al eliminar el contrato se eliminarán también estos registros.
      </div>`
    :'<div style="font-size:.82rem;color:#64748b;margin:14px 0">Este contrato no tiene personal ni equipos asociados.</div>';
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box" style="max-width:480px;width:95vw">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:4px">
      <div style="width:36px;height:36px;background:#fee2e2;border-radius:10px;display:grid;place-items:center;font-size:1.1rem">🗑</div>
      <h3 style="margin:0;font-size:1.05rem;color:#dc2626">Eliminar contrato</h3>
    </div>
    <div style="font-size:.85rem;color:#64748b;margin-bottom:4px">¿Estás seguro de que deseas eliminar el contrato <strong style="color:#1E293B">${ct.nombre}</strong>?</div>
    ${warn}
    <div class="row" style="margin-top:16px">
      <button class="cancelbtn" onclick="closeModal()">Cancelar</button>
      <button style="background:#dc2626;color:#fff;border:none;padding:8px 20px;border-radius:10px;font-weight:700;font-size:.88rem;cursor:pointer" onclick="confirmDeleteContrato('${id}')">Sí, eliminar contrato</button>
    </div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}

function confirmDeleteContrato(id){
  // Remove from memory
  const removedPersonal=personal.filter(s=>s.contrato===id);
  const removedEquipos=equipos.filter(s=>s.contrato===id);
  CONTRATOS=CONTRATOS.filter(c=>c.id!==id);
  personal=personal.filter(s=>s.contrato!==id);
  equipos=equipos.filter(s=>s.contrato!==id);
  delete empresaState[id];
  delete CUSTOM_PLATFORMS[id];
  Object.keys(PLATFORM_REQS).forEach(k=>{ if(k.startsWith(id+'::')) delete PLATFORM_REQS[k]; });
  // Persist deletions
  persistState();
  if(db && currentCompanyId && currentCompanyId!=='demo'){
    const cid=currentCompanyId;
    db.collection('companies').doc(cid).collection('contratos').doc(id).delete().catch(e=>console.warn(e));
    removedPersonal.forEach(s=>db.collection('companies').doc(cid).collection('workers').doc(s.id).delete().catch(e=>{}));
    removedEquipos.forEach(s=>db.collection('companies').doc(cid).collection('equipos').doc(s.id).delete().catch(e=>{}));
  }
  closeModal();
  toast('Contrato eliminado correctamente.');
  if(nav.proj&&nav.proj.id===id){ nav={screen:'contratos'}; }
  render();
}

/* coordenadas aprox. por región para el mapa de Chile (viewBox 0 0 240 680) */
const REGCOORD={
  'Arica y Parinacota':{x:150,y:34},'Tarapacá':{x:150,y:80},'Antofagasta':{x:146,y:150},
  'Atacama':{x:140,y:225},'Coquimbo':{x:132,y:295},'Valparaíso':{x:120,y:352},
  'Metropolitana':{x:128,y:378},"O'Higgins":{x:124,y:408},'Maule':{x:120,y:442},
  'Ñuble':{x:118,y:472},'Biobío':{x:112,y:500},'La Araucanía':{x:110,y:535},
  'Los Ríos':{x:106,y:565},'Los Lagos':{x:104,y:595},'Aysén':{x:96,y:625},'Magallanes':{x:90,y:655}
};


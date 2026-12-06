/* =================== PLATAFORMAS POR CONTRATO (requisitos custom) =================== */
let CUSTOM_PLATFORMS={}; // {contratoId: [{key,nom,desc,url,color,est,estC,estBg,nota,custom:true}]}
let PLATFORM_REQS={};    // {`${contratoId}::${platKey}`: {personal:[{id,t,o}], equipo:[{id,t,o}]}}
let PLATFORM_USERS={};   // {`${contratoId}::${platKey}`: [{id,nombre,usuario,pass}]} — credenciales de acceso a cada plataforma
function platformUserKey(cid,key){ return cid+'::'+key; }
function platformUsers(cid,key){
  const k=platformUserKey(cid,key);
  if(!PLATFORM_USERS[k]) PLATFORM_USERS[k]=[];
  return PLATFORM_USERS[k];
}
function openPlataformaUsuarios(cid,key){
  const p=getContrato(cid);
  const all=platformsOf(cid,p.faenaObj.id);
  const pl=all.find(x=>x.key===key); if(!pl){ toast('Plataforma no encontrada'); return; }
  const users=platformUsers(cid,key);
  const rows=users.length?users.map(u=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--linea)">
      <div><div style="font-size:.83rem;font-weight:600;color:var(--txt)">${u.nombre||'—'}</div><div style="font-size:.74rem;color:var(--gris)">👤 ${u.usuario} &nbsp;·&nbsp; 🔑 <span style="font-family:monospace">${u.pass}</span></div></div>
      <span class="act-ico" style="width:24px;height:24px;font-size:.7rem" title="Eliminar" onclick="removePlatformUser('${cid}','${key}','${u.id}')">✕</span>
    </div>`).join(''):`<div style="font-size:.78rem;color:var(--gris);padding:8px 0">Sin usuarios registrados aún.</div>`;
  const html=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box" style="max-width:520px">
    <h3>${pl.nom} — Usuarios</h3><div class="sub">Credenciales de acceso a ${pl.nom} para el contrato <b>${p.nombre}</b> (${p.faenaObj.n}).</div>
    <div>${rows}</div>
    <label>Nombre</label><input id="m-puser-nombre" placeholder="Ej: Carolina Pérez">
    <div style="display:flex;gap:8px">
      <div style="flex:1"><label>Usuario</label><input id="m-puser-usuario" placeholder="c.perez"></div>
      <div style="flex:1"><label>Contraseña</label><input id="m-puser-pass" placeholder="••••••••"></div>
    </div>
    <div class="row"><button class="cancelbtn" onclick="closeModal()">Cerrar</button>
    <button class="btn-orange" style="color:#fff" onclick="addPlatformUser('${cid}','${key}')">+ Agregar usuario</button></div>
  </div></div>`;
  $('#modalroot').innerHTML=html;
}
function addPlatformUser(cid,key){
  const nombre=$('#m-puser-nombre').value.trim();
  const usuario=$('#m-puser-usuario').value.trim();
  const pass=$('#m-puser-pass').value.trim();
  if(!usuario||!pass){ toast('Ingresa usuario y contraseña'); return; }
  const users=platformUsers(cid,key);
  users.push({id:'pu'+Date.now(), nombre:nombre||usuario, usuario, pass});
  persistState();
  toast('✓ Usuario agregado');
  openPlataformaUsuarios(cid,key);
}
function removePlatformUser(cid,key,id){
  const users=platformUsers(cid,key);
  const idx=users.findIndex(u=>u.id===id);
  if(idx>-1) users.splice(idx,1);
  persistState();
  openPlataformaUsuarios(cid,key);
}
function platformsOf(cid,fid){
  // Si el contrato ya tiene plataformas propias asignadas, esas son las únicas que se muestran
  // (reemplazan el listado genérico de la faena). Si no tiene ninguna, se usa el listado base.
  const custom=CUSTOM_PLATFORMS[cid]||[];
  if(custom.length) return custom;
  return (FAENA_PLATFORMS[fid]||FAENA_PLATFORMS['flp']).map(pl=>({...pl,key:pl.key||pl.nom}));
}
function platformReqKey(cid,key){ return cid+'::'+key; }
function platformReqs(cid,key){
  const k=platformReqKey(cid,key);
  if(!PLATFORM_REQS[k]) PLATFORM_REQS[k]={personal:[],equipo:[],empresa:[]};
  if(!PLATFORM_REQS[k].empresa) PLATFORM_REQS[k].empresa=[];
  return PLATFORM_REQS[k];
}
// Plataforma "principal" de un contrato: la primera plataforma custom asignada,
// si no hay ninguna cae al primer sistema activo de la faena, y si no hay nada usa SIGA.
function contratoPlat(cid){
  const custom=CUSTOM_PLATFORMS[cid];
  if(custom && custom.length) return custom[0].nom;
  const ct=CONTRATOS.find(c=>c.id===cid);
  if(ct){
    const base=FAENA_PLATFORMS[ct.faena];
    if(base){ const act=base.find(p=>p.est==='activa'); if(act) return act.nom; }
  }
  return 'SIGA';
}


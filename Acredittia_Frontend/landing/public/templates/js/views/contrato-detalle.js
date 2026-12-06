/* === CONTRACT DETAIL (viewCats) === */
function ctNumero(id){ return 'CT-'+id.slice(0,8).toUpperCase(); }

// Logos reales de las plataformas — se matchean por nombre (contiene) contra el archivo de logo
// correspondiente. Si el logo no carga (o la plataforma no tiene uno cargado, ej. custom o
// específica de una sola faena como INTELICONTROL/SISMIN), platImgErr() cae al badge de texto.
const PLATFORM_LOGOS=[
  {m:'SIGA',           f:'assets/platforms/plat_siga.png'},
  {m:'DIRECTIC',       f:'assets/platforms/plat_directic.png'},
  {m:'SGES',           f:'assets/platforms/plat_sges.png'},
  {m:'ACADEMIA',       f:'assets/platforms/plat_academia.png'},
  {m:'EMSIPOR',        f:'assets/platforms/plat_emsipor.png'},
  {m:'WEBCONTROL',     f:'assets/platforms/plat_webcontrol.png'},
  {m:'METACONTRATAS',  f:'assets/platforms/plat_metacontratas.png'},
  {m:'META CONTRATAS', f:'assets/platforms/plat_metacontratas.png'},
  {m:'SUCAL',          f:'assets/platforms/plat_sucal.png'},
];
function logoForPlatform(nom){
  const up=(nom||'').toUpperCase();
  const hit=PLATFORM_LOGOS.find(x=>up.includes(x.m));
  return hit?hit.f:null;
}
function platImgErr(img){
  const box=img.parentElement;
  box.outerHTML=`<div style="width:52px;height:32px;background:${img.dataset.color};border-radius:6px;display:flex;align-items:center;justify-content:center;padding:4px;font-size:.65rem;font-weight:900;color:#1E293B;text-align:center;line-height:1.1">${img.dataset.short}</div>`;
}
function platformCards(p){
  const roster=rosterContrato(p.id);
  const conductores=roster.filter(s=>s.esConductor);
  const fid=p.faenaObj.id;
  const theme=mandanteTheme(p.faenaObj);
  const base=platformsOf(p.id,fid);
  // Enrich with live user counts
  const PLATFORMS=base.map(pl=>({
    ...pl,
    users: pl.nom==='EMSIPOR'||pl.nom.includes('LIM') ? conductores.length
          : pl.est==='sin acceso' ? 0
          : pl.est==='solicitada' ? Math.ceil(roster.length*0.4)||3
          : roster.length,
  }));
  const estDot={activa:'#22c55e',solicitada:'#f59e0b','sin acceso':'#ef4444'};
  return `<div style="background:#fff;border:1px solid var(--linea);border-top:3px solid ${theme.ph};border-radius:16px;padding:18px 22px;margin-bottom:22px">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <div>
        <span style="font-size:.88rem;font-weight:700;color:${theme.tx}">Plataformas — ${p.faenaObj.emp}</span>
        <div style="font-size:.75rem;color:var(--gris);margin-top:2px">Plataformas requeridas para acreditar en <strong>${p.faenaObj.n}</strong>, con sus propios requisitos por plataforma.</div>
      </div>
      <button class="btn-primary" style="font-size:.75rem;background:${theme.ph}" onclick="openAddPlataforma('${p.id}')">+ Agregar plataforma</button>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:0;border:1px solid var(--linea);border-radius:12px;overflow:hidden">
      ${PLATFORMS.map((pl,i)=>{ const us=platformUsers(p.id,pl.key); const logo=logoForPlatform(pl.nom);
      const badge = logo
        ? `<div style="width:64px;height:34px;background:#fff;border:1px solid var(--linea);border-radius:6px;display:flex;align-items:center;justify-content:center;padding:3px 5px"><img src="${logo}" alt="${pl.nom}" data-color="${pl.color}" data-short="${pl.nom.split(' ')[0]}" style="max-width:100%;max-height:100%;object-fit:contain" onerror="platImgErr(this)"></div>`
        : `<div style="width:52px;height:32px;background:${pl.color};border-radius:6px;display:flex;align-items:center;justify-content:center;padding:4px;font-size:.65rem;font-weight:900;color:#1E293B;text-align:center;line-height:1.1">${pl.nom.split(' ')[0]}</div>`;
      return `<div style="flex:1;min-width:180px;padding:14px 16px;border-right:${i<PLATFORMS.length-1?'1px solid var(--linea)':'none'};background:#fff">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          ${badge}
          <span style="display:flex;align-items:center;gap:4px;font-size:.68rem;font-weight:700;color:${pl.estC};background:${pl.estBg};padding:2px 7px;border-radius:8px"><span style="width:6px;height:6px;background:${estDot[pl.est]};border-radius:50%;display:inline-block"></span>${pl.est.charAt(0).toUpperCase()+pl.est.slice(1)}</span>
        </div>
        <div style="font-size:.8rem;font-weight:700;color:var(--txt)">${pl.nom}${pl.custom?' <span style="color:#5b21b6;font-size:.65rem">(custom)</span>':''}</div>
        <div style="font-size:.68rem;color:var(--gris);margin-top:1px">${pl.desc}</div>
        ${pl.url&&pl.url!=='#'?`<a href="${pl.url}" target="_blank" rel="noopener" style="font-size:.67rem;color:#3D62F5;text-decoration:none;margin-top:2px;display:block;opacity:.8" title="Abrir ${pl.nom}">${pl.url.replace('https://','')}</a>`:''}
        <div style="font-size:.72rem;color:var(--gris);margin-top:6px">Usuarios activos</div>
        <div style="font-size:1.15rem;font-weight:800;color:var(--azul)">${pl.users}</div>
        <div style="font-size:.68rem;color:${pl.estC};margin-top:4px">${pl.nota}</div>
        <div style="font-size:.68rem;color:${us.length?'var(--cyan-d)':'var(--gris)'};margin-top:4px">${us.length?us.length+' cuenta'+(us.length===1?'':'s')+' registrada'+(us.length===1?'':'s'):'Sin cuentas registradas'}</div>
        <div style="margin-top:8px"><span class="linkbtn" style="font-size:.72rem" onclick="openPlataformaUsuarios('${p.id}','${pl.key}')">Gestionar usuarios →</span></div>
      </div>`;}).join('')}
    </div>
  </div>`;
}


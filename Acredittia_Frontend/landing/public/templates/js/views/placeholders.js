/* =================== PLACEHOLDERS =================== */
function viewDocumentos(){ return placeholder('🗎','Documentos','Repositorio central de documentos y biblioteca de ejemplos modelo por requisito. (Demo)'); }
function viewConfig(){ return placeholder('⚙️','Configuración','Datos de tu empresa, usuarios, integraciones y notificaciones. (Próximamente)'); }
function placeholder(ic,t,d){ return `<div class="dpanel" style="text-align:center;padding:60px 24px;max-width:560px;margin:30px auto"><div style="font-size:3rem">${ic}</div><h3 style="margin:12px 0 8px;color:var(--txt)">${t}</h3><p style="color:var(--gris)">${d}</p></div>`; }
/* helper to filter table rows */
function filterTable(q,id){ q=q.toLowerCase(); const t=document.getElementById(id); if(!t)return; t.querySelectorAll('tbody tr').forEach(tr=>tr.style.display=tr.textContent.toLowerCase().includes(q)?'':'none'); }

/* ----- Mapa de Chile con proyectos ----- */
function mapaPanel(){
  const byFaena={};
  CONTRATOS.forEach(c=>{(byFaena[c.faena]=byFaena[c.faena]||[]).push(c);});
  const regionGroups={};
  Object.keys(byFaena).forEach(fid=>{const rk=getFaena(fid).reg.replace('Región de ','');(regionGroups[rk]=regionGroups[rk]||[]).push(fid);});
  const COL={venc:'#c0392b',porvenc:'#d68a2e',falta:'#b06a30',ok:'#3f8f5b'};
  const pins=Object.keys(byFaena).map(fid=>{
    const f=getFaena(fid); const rk=f.reg.replace('Región de ','');
    const co=REGCOORD[rk]||{x:120,y:340};
    const grp=regionGroups[rk]; const idx=grp.indexOf(fid);
    const x=co.x+(idx-(grp.length-1)/2)*24;
    let v=0,pv=0,fa=0; byFaena[fid].forEach(c=>rosterContrato(c.id).forEach(s=>{const st=subjectStats(s);v+=st.venc;pv+=st.porvenc;fa+=st.falta;}));
    const lvl=v>0?'venc':pv>0?'porvenc':fa>0?'falta':'ok';
    return {fid,f,x,y:co.y,n:byFaena[fid].length,lvl,col:COL[lvl]};
  }).sort((a,b)=>a.y-b.y);
  const D="M150 20 C168 60 158 110 162 160 C166 215 150 250 152 300 C154 345 138 365 134 400 C130 440 124 470 118 505 C112 540 108 565 100 595 C94 618 92 640 84 662 L74 660 C80 632 82 605 88 578 C94 545 100 515 106 482 C112 448 120 418 124 385 C128 350 140 330 138 298 C136 250 150 215 144 162 C140 112 148 62 138 22 Z";
  const pinSvg=pins.map(p=>{ const r=8+p.n*1.6;
    return `<g class="pin ${p.lvl}" onclick="openFaena('${p.fid}')"><title>${p.f.n} · ${p.n} proyecto${p.n>1?'s':''}</title>
      <circle class="halo" cx="${p.x}" cy="${p.y}" r="${r}" fill="${p.col}" opacity=".5" style="transform-origin:${p.x}px ${p.y}px"/>
      <circle class="dot" cx="${p.x}" cy="${p.y}" r="${r}" fill="${p.col}"/>
      <text class="ct" x="${p.x}" y="${p.y+3.3}">${p.n}</text></g>`;
  }).join('');
  const list=pins.map(p=>`<div class="ritem" onclick="openFaena('${p.fid}')">
    <span class="rd" style="background:${p.col}"></span>
    <div class="rinfo"><b>${p.f.n}</b><small>${p.f.reg.replace('Región de ','')} · ${p.f.emp}</small></div>
    <span class="rcount">${p.n} proyecto${p.n>1?'s':''}</span></div>`).join('');
  return `<div class="mappanel">
    <div class="mh"><span class="tag">⚡ IA · Cobertura nacional</span></div>
    <h3>Tus proyectos a lo largo de Chile</h3>
    <p class="msub">ACREDITTIA consolida todas las faenas donde Tiex SpA tiene contratos activos y monitorea el estado de cada acreditación. Haz clic en una región para abrirla.</p>
    <div class="mapgrid">
      <div class="mapsvg"><svg viewBox="0 0 240 680" xmlns="http://www.w3.org/2000/svg">
        <path class="land" d="${D}"/>${pinSvg}
      </svg></div>
      <div class="reglist">${list}</div>
    </div></div>`;
}

/* ----- Proyectos (home) ----- */

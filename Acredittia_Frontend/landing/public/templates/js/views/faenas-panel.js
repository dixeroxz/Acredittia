/* =================== FAENAS (panel) =================== */
function faenasConContratos(){ const ids=[...new Set(CONTRATOS.map(c=>c.faena))]; return ids.map(getFaena); }
function faenaStats(fid){
  const cs=CONTRATOS.filter(c=>c.faena===fid);
  let ok=0,pv=0,vc=0,fa=0,personas=0;
  cs.forEach(c=>{ const dc=contratoDocCounts(c.id); ok+=dc.ok;pv+=dc.pv;vc+=dc.vc;fa+=dc.fa; personas+=rosterContrato(c.id).length; });
  const tot=ok+pv+vc; const pct=tot?Math.round(ok/tot*100):0;
  const estado= tot===0?['Inactiva','inact']: pct>=70?['Activa','vigente']:['En evaluación','porvenc'];
  return {cs,ok,pv,vc,fa,tot,pct,personas,estado};
}
function donutSvg(ok,pv,vc,centerTop,centerBot){
  const tot=ok+pv+vc||1; const r=52,C=2*Math.PI*r; let off=0;
  const arcs=[['#3f8f5b',ok],['#d68a2e',pv],['#c0392b',vc]].map(([col,v])=>{const len=v/tot*C;const el=`<circle cx="85" cy="85" r="${r}" fill="none" stroke="${col}" stroke-width="18" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 85 85)"/>`;off+=len;return el;}).join('');
  return `<div class="donut"><svg width="170" height="170" viewBox="0 0 170 170"><circle cx="85" cy="85" r="52" fill="none" stroke="#eee5da" stroke-width="18"/>${arcs}</svg><div class="ctr"><div><b>${centerTop}</b><small>${centerBot}</small></div></div></div>`;
}
function viewFaenasPanel(){
  const fls=faenasConContratos();
  let gOk=0,gPv=0,gVc=0,gPers=0;
  const rows=fls.map(f=>{ const st=faenaStats(f.id);
    gOk+=st.ok;gPv+=st.pv;gVc+=st.vc;gPers+=st.personas;
    const cs=st.cs; const proy= cs.length>1?`${cs.length} contratos`:cs[0].nombre;
    const firstC=cs[0].id;
    return `<tr style="cursor:pointer" onclick="openProj('${firstC}')">
      <td><div class="pj"><div class="pic" style="background:linear-gradient(135deg,${f.ph},#0F172A);width:38px;height:38px;border-radius:10px"><svg width="20" height="18" viewBox="0 0 100 92"><path d="M50 6 L92 80 L66 80 L50 42 L34 80 L8 80 Z" fill="#f2cda0"/></svg></div><div><b>${f.n}</b><small>${f.reg.replace('Región de ','')}</small></div></div></td>
      <td>${proy}</td><td>${f.reg.replace('Región de ','')}</td><td>${st.personas}</td>
      <td><b>${st.ok}</b> / ${st.tot} <span class="pbar"><i style="width:${st.pct}%"></i></span> <small style="color:var(--gris)">${st.pct}%</small></td>
      <td><span class="estado ${st.estado[1]==='inact'?'':st.estado[1]}" style="${st.estado[1]==='inact'?'background:#ece4d9;color:#8a7d6d':''}">${st.estado[0]}</span></td>
      <td><b style="color:${st.pv>0?'var(--naranja-d)':'var(--gris)'}">${st.pv}</b></td>
      <td class="dots">⋯</td></tr>`;
  }).join('');

  // vencimientos próximos
  const venc=[]; allSubjects().forEach(s=>s.docs.forEach(d=>{if(docStatus(d)==='porvenc')venc.push({s,d,dias:diasPara(d.vence)});}));
  venc.sort((a,b)=>a.dias-b.dias);
  const vlist=venc.slice(0,4).map(v=>{const c=getContrato(v.s.contrato);const dd=parseD(v.d.vence);const day=dd.getDate();const mon=dd.toLocaleDateString('es-CL',{month:'short'}).toUpperCase().replace('.','');
    return `<div class="venc-it" onclick="openSubject('${v.s.contrato}','${v.s.cat}','${v.s.id}')"><div class="vdate"><b>${day}</b><small>${mon}</small></div><div class="vinfo"><b>${c.faenaObj.n}</b><small>${v.d.t} · ${v.s.nombre}</small></div><span class="vchev">›</span></div>`;
  }).join('') || `<p style="color:var(--gris);font-size:.88rem">Sin vencimientos próximos.</p>`;

  // faenas por ubicación
  const byReg={}; fls.forEach(f=>{const rk=f.reg.replace('Región de ','');byReg[rk]=(byReg[rk]||0)+1;});
  const reglist=Object.entries(byReg).sort((a,b)=>b[1]-a[1]).map(([r,n])=>`<div class="ubi-it"><span class="ubi-d"></span><span style="flex:1">${r}</span><span class="ubi-n">${n}</span></div>`).join('');

  const por7=venc.filter(v=>v.dias<=7).length;
  const kpis=`<div class="ptkpis" style="grid-template-columns:repeat(4,1fr)">
    <div class="ptk"><div class="top"><div class="ic">🏔️</div><div class="lbl">Faenas activas</div></div><div class="big">${fls.length}</div><div class="sub link" onclick="navTo('proyectos')">Ver todas →</div></div>
    <div class="ptk"><div class="top"><div class="ic">👥</div><div class="lbl">Personas + equipos</div></div><div class="big">${personal.length+equipos.length}</div><div class="sub up" style="color:var(--verde)">en acreditación</div></div>
    <div class="ptk"><div class="top"><div class="ic">🛡️</div><div class="lbl">Documentos vigentes</div></div><div class="big">${gOk}</div><div class="sub">${Math.round(gOk/(gOk+gPv+gVc)*100)}% del total</div></div>
    <div class="ptk amber"><div class="top"><div class="ic">📅</div><div class="lbl">Próximos por vencer (7 días)</div></div><div class="big">${por7}</div><div class="sub link" onclick="navTo('alertas')">Ver vencimientos →</div></div>
  </div>`;

  return `<div class="ppg">
    <div style="display:flex;justify-content:flex-end;gap:10px;margin-bottom:14px">
      <button class="btn-edit" onclick="toast('Exportar — demo')">⤓ Exportar</button>
      <button class="btn btn-orange" style="color:#fff;padding:11px 18px" onclick="goFaenas()">+ Nueva faena</button>
    </div>
    ${kpis}
    <div class="wcard" style="margin-top:8px">
      <div class="toolrow"><input class="sinp" placeholder="🔍 Buscar faena..." oninput="filterFaenaTable(this.value)"><select class="sel"><option>Estado: Todos</option></select><select class="sel"><option>Proyecto: Todos</option></select><select class="sel"><option>Ubicación: Todas</option></select></div>
      <table class="ptable" id="ftable"><thead><tr><th>Faena</th><th>Proyecto</th><th>Ubicación</th><th>Personas</th><th>Acreditaciones</th><th>Estado</th><th>Próx. por vencer</th><th></th></tr></thead><tbody>${rows}</tbody></table>
    </div>
    <div class="fbottom">
      <div class="wcard"><div class="ph"><h3>Acreditaciones por estado</h3></div>
        <div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap">${donutSvg(gOk,gPv,gVc,gOk+gPv+gVc,'Total')}
          <div class="leg" style="flex:1;min-width:160px">
            <div class="lr"><span class="d" style="background:#3f8f5b"></span>Vigentes <span class="v">${gOk} (${Math.round(gOk/(gOk+gPv+gVc)*100)}%)</span></div>
            <div class="lr"><span class="d" style="background:#d68a2e"></span>Por vencer <span class="v">${gPv} (${Math.round(gPv/(gOk+gPv+gVc)*100)}%)</span></div>
            <div class="lr"><span class="d" style="background:#c0392b"></span>Vencidas <span class="v">${gVc} (${Math.round(gVc/(gOk+gPv+gVc)*100)}%)</span></div>
          </div></div></div>
      <div class="wcard"><div class="ph"><h3>Vencimientos próximos (7 días)</h3><span class="linkbtn" onclick="navTo('alertas')">Ver calendario →</span></div>${vlist}</div>
      <div class="wcard"><div class="ph"><h3>Faenas por ubicación</h3></div><div class="ubilist">${reglist}</div></div>
    </div>
  </div>`;
}
function filterFaenaTable(q){ q=q.toLowerCase(); const t=document.getElementById('ftable'); if(!t)return; t.querySelectorAll('tbody tr').forEach(tr=>tr.style.display=tr.textContent.toLowerCase().includes(q)?'':'none'); }


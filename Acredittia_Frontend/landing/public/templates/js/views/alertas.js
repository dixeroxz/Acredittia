/* =================== ALERTAS (global) =================== */
function tipoDoc(d){ const e=d.ej; if(['examen','altura','psico'].includes(e))return['Examen','examen']; if(e==='induccion')return['Inducción','induccion']; if(e==='curso')return['Cursos','cursos']; if(e==='odi'||e==='epp')return['Evaluación','eval']; return['Documento','doc']; }
function buildAlerts(){
  const items=[];
  allSubjects().forEach(s=>s.docs.forEach((d,i)=>{const ds=docStatus(d); if(ds==='venc'||ds==='porvenc'){
    const c=getContrato(s.contrato);
    items.push({id:s.id+'-'+i, s, d, i, ds, c, dias:d.vence?diasPara(d.vence):0, tipo:tipoDoc(d)});
  }}));
  items.sort((a,b)=>a.dias-b.dias);
  return items;
}
let alertSel=null;
function setAlert(id){ alertSel=id; const y=window.scrollY; render(); window.scrollTo(0,y); }

function viewAlertas(){
  const items=buildAlerts();
  const g=globalStats();
  const por7=items.filter(x=>x.ds==='porvenc'&&x.dias<=7).length;
  const venc=items.filter(x=>x.ds==='venc').length;
  const kpis=`<div class="ptkpis" style="grid-template-columns:repeat(4,1fr)">
    <div class="ptk red"><div class="top"><div class="ic" style="background:#fbe0dc">⚠️</div><div class="lbl">Alertas activas</div></div><div class="big">${items.length}</div><div class="sub" style="color:var(--rojo)">Requieren atención</div></div>
    <div class="ptk amber"><div class="top"><div class="ic" style="background:#fbeed2">⏰</div><div class="lbl">Por vencer (próx. 7 días)</div></div><div class="big">${por7}</div><div class="sub" style="color:var(--naranja-d)">Requieren atención</div></div>
    <div class="ptk red"><div class="top"><div class="ic" style="background:#fbeed2">⚠️</div><div class="lbl">Vencidas</div></div><div class="big">${venc}</div><div class="sub" style="color:var(--rojo)">Acción inmediata</div></div>
    <div class="ptk"><div class="top"><div class="ic" style="background:#dcefe2">✓</div><div class="lbl">Resueltas (30 días)</div></div><div class="big" style="color:var(--verde)">24</div><div class="sub">Sin incidencias</div></div>
  </div>`;

  if(!items.length) return `<div class="ppg">${kpis}<div class="wcard" style="text-align:center;padding:50px">✅ No hay alertas activas. Todo al día.</div></div>`;

  const sel = items.find(x=>x.id===alertSel) || items[0];
  const rows=items.map(x=>{ const r=x.ds==='venc'; const active=x.id===sel.id;
    const venceTxt = r?`<b style="color:var(--rojo)">Vencido</b><br><small>Hace ${Math.abs(x.dias)} días</small>`:`<b style="color:var(--naranja-d)">${x.dias} días</b><br><small>${fmt(x.d.vence)}</small>`;
    return `<tr class="${active?'arow-on':''}" onclick="setAlert('${x.id}')" style="cursor:pointer">
      <td><div style="display:flex;gap:11px;align-items:flex-start"><span class="aico ${r?'r':'y'}">${r?'⚠️':'⏰'}</span><div><b>${x.d.t}${r?' vencido':' por vencer'}</b><small style="display:block;color:var(--gris)">${x.s.nombre} · ${x.s.rut||''}</small></div></div></td>
      <td><span class="tbadge ${x.tipo[1]}">${x.tipo[0]}</span></td>
      <td><span style="display:inline-flex;gap:6px;align-items:center"><span class="mini-ic">⛰️</span>${x.c.faenaObj.n}</span></td>
      <td>1 persona</td>
      <td>${venceTxt}</td>
      <td><span class="estado ${r?'vencida':'porvenc'}" style="${r?'':'background:#dcefe2;color:#2f7d4f'}">Activa</span></td>
      <td class="dots">⋮</td></tr>`;
  }).join('');

  return `<div class="ppg">
    ${kpis}
    <div class="pcols" style="grid-template-columns:1fr 340px;margin-top:8px">
      <div class="wcard" style="padding:18px">
        <div class="toolrow"><input class="sinp" placeholder="🔍 Buscar alerta, persona o documento..." oninput="filterAlerts(this.value)"><select class="sel"><option>Estado: Activas</option></select><select class="sel"><option>Proyecto: Todos</option></select><select class="sel"><option>Tipo: Todos</option></select></div>
        <div style="overflow-x:auto;-webkit-overflow-scrolling:touch"><table class="ptable" id="atable"><thead><tr><th>Alerta</th><th>Tipo</th><th>Proyecto</th><th>Afecta a</th><th>Vencimiento</th><th>Estado</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
        <div class="tablefoot" style="text-align:left;color:var(--gris);font-size:.82rem">Mostrando ${items.length} alertas activas</div>
      </div>
      ${alertDetail(sel)}
    </div>
  </div>`;
}
function filterAlerts(q){ q=q.toLowerCase(); const t=document.getElementById('atable'); if(!t)return; t.querySelectorAll('tbody tr').forEach(tr=>tr.style.display=tr.textContent.toLowerCase().includes(q)?'':'none'); }
function alertDetail(x){
  const r=x.ds==='venc';
  const ini=x.s.cat==='personal'? x.s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('') : '🚛';
  const vtxt= r?`<span style="color:var(--rojo)">${fmt(x.d.vence)} (Hace ${Math.abs(x.dias)} días)</span>`:`<span style="color:var(--naranja-d)">${fmt(x.d.vence)} (En ${x.dias} días)</span>`;
  return `<div>
    <div class="wcard adet">
      <div class="adh"><span class="estado ${r?'vencida':'porvenc'}" style="${r?'':'background:#dcefe2;color:#2f7d4f'}">ACTIVA</span><span class="adx" onclick="setAlert('')">✕</span></div>
      <h3 style="margin:10px 0 6px">${x.d.t}${r?' vencido':' por vencer'}</h3>
      <p style="color:var(--gris);font-size:.9rem;margin-bottom:16px">El documento "${x.d.t}" de una o más personas ${r?'ha vencido':'está por vencer'}.</p>
      <div class="adf"><span>🗂️ Proyecto</span><b>${x.c.faenaObj.n}</b></div>
      <div class="adf"><span>🏷️ Tipo de alerta</span><b>${x.tipo[0]}</b></div>
      <div class="adf"><span>📅 Fecha de vencimiento</span><b>${vtxt}</b></div>
      <div class="adf"><span>👤 Afecta a</span><b>1 persona</b></div>
    </div>
    <div class="wcard" style="margin-top:16px">
      <div class="ph"><h3 style="font-size:1.02rem">Personas afectadas (1)</h3></div>
      <div style="display:flex;gap:11px;align-items:flex-start">
        <div class="pic" style="background:${x.s.color};width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-size:.8rem">${ini}</div>
        <div style="flex:1"><b>${x.s.nombre}</b><div style="color:var(--gris);font-size:.8rem">${x.s.rut} · ${x.s.cargo}<br>${empOf(x.s)}</div></div>
        <div style="text-align:right;font-size:.78rem"><b style="color:${r?'var(--rojo)':'var(--naranja-d)'}">${r?'Vencido':x.dias+' días'}</b><br><small style="color:var(--gris)">${fmt(x.d.vence)}</small></div>
      </div>
    </div>
    <div class="wcard" style="margin-top:16px">
      <h3 style="font-size:1.02rem;margin-bottom:10px">Acciones recomendadas</h3>
      <div class="recbox">Renovar ${x.d.t} para continuar cumpliendo con los requisitos del proyecto.</div>
      <button class="btn btn-orange" style="color:#fff;width:100%;padding:12px;margin-top:12px" onclick="openSubject('${x.s.contrato}','${x.s.cat}','${x.s.id}')">⬆ Acreditar documento</button>
      <button class="btn-edit" style="width:100%;margin-top:9px" onclick="toast('Recordatorio enviado ✓')">Enviar recordatorio</button>
    </div>
    <div class="wcard" style="margin-top:16px">
      <h3 style="font-size:1.02rem;margin-bottom:10px">Historial de la alerta</h3>
      <div class="hist"><span class="hd"></span><div><b style="font-weight:600">Alerta generada</b><div style="color:var(--gris);font-size:.8rem">${fmt(addDays(r?x.dias:x.dias-3))} · ACREDITTIA IA</div></div></div>
    </div>
  </div>`;
}


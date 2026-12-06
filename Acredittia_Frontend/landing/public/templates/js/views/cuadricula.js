/* =================== VISTA CUADRÍCULA (estilo Excel) — Personal y Equipos =================== */
// Alterna entre la vista Lista (tabla resumen) y la vista Cuadrícula: filas = personas/equipos,
// columnas = cada requisito del contrato, con el estado y la fecha de vigencia en cada celda.
let viewMode={personal:'lista',equipo:'lista'};
function setViewMode(cat,mode){ viewMode[cat]=mode; const y=window.scrollY; render(); window.scrollTo(0,y); }
function viewToggleHtml(cat){
  const vm=viewMode[cat];
  const btn=(mode,ic,lbl)=>`<button onclick="setViewMode('${cat}','${mode}')" style="padding:7px 13px;border:none;border-radius:8px;font-size:.76rem;font-weight:700;cursor:pointer;background:${vm===mode?'#fff':'transparent'};color:${vm===mode?'#1E293B':'#64748B'};box-shadow:${vm===mode?'0 1px 3px rgba(0,0,0,.12)':'none'};white-space:nowrap">${ic} ${lbl}</button>`;
  return `<div style="display:flex;gap:2px;background:#F1F5F9;padding:3px;border-radius:10px;flex-shrink:0">${btn('lista','📋','Lista')}${btn('cuadricula','🔲','Cuadrícula')}</div>`;
}
// Columnas de la cuadrícula = unión de todos los requisitos presentes en los docs del roster,
// en orden de aparición (así se ven primero los del cargo/plataforma principal).
function cuadriculaCols(list){
  const seen=new Map();
  list.forEach(s=>s.docs.forEach(d=>{ if(!seen.has(d.t)) seen.set(d.t,d.o); }));
  return [...seen.entries()].map(([t,o])=>({t,o}));
}
function cuadriculaCell(s,col){
  const d=s.docs.find(x=>x.t===col.t);
  if(!d) return `<td style="color:#cbd5e1;font-size:.72rem;background:#fbfbfb">—</td>`;
  const st=docStatus(d);
  const ICONS={ok:'✅',porvenc:'⏰',venc:'⛔',falta:'✕'};
  const COLORS={ok:'#166534',porvenc:'#92400e',venc:'#b91c1c',falta:'#94a3b8'};
  const BG={ok:'#f0fdf4',porvenc:'#fef9c3',venc:'#fef2f2',falta:'#fafafa'};
  const fecha=d.vence?`<div style="font-size:.6rem;color:${COLORS[st]};margin-top:1px;white-space:nowrap">${d.vence}</div>`:'';
  return `<td style="background:${BG[st]};cursor:default" title="${col.t} — ${st==='ok'?'Al día':st==='porvenc'?'Por vencer':st==='venc'?'Vencido':'Falta'}"><span style="font-size:.84rem;color:${COLORS[st]}">${ICONS[st]}</span>${fecha}</td>`;
}
function cuadriculaRows(list,cols,cat,cid){
  return list.map(s=>{
    const nameCell = cat==='personal'
      ? `<td><div style="display:flex;align-items:center;gap:8px"><div style="width:26px;height:26px;border-radius:50%;background:${s.color};display:grid;place-items:center;font-size:.62rem;font-weight:700;color:#fff;flex-shrink:0">${s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('')}</div><div><span class="ct-link" style="font-size:.78rem" onclick="openSubject('${cid}','${cat}','${s.id}')">${s.nombre}</span><div class="sub" style="font-size:.66rem">${s.cargo||''}</div></div></div></td>`
      : `<td><span class="ct-link" style="font-size:.78rem" onclick="openSubject('${cid}','${cat}','${s.id}')">${s.nombre||s.rut}</span><div class="sub" style="font-size:.66rem">${s.rut||''}</div></td>`;
    return `<tr>${nameCell}${cols.map(c=>cuadriculaCell(s,c)).join('')}</tr>`;
  }).join('');
}
function cuadriculaView(list,cat,p){
  if(!list.length) return `<div style="padding:36px 20px;text-align:center;color:var(--gris);font-size:.85rem;background:#fff;border:1px solid var(--dline);border-radius:14px">Sin ${cat==='personal'?'personal':'equipos'} registrados en este contrato.</div>`;
  const cols=cuadriculaCols(list);
  const headCells=cols.map(c=>`<th style="width:98px;max-width:98px;white-space:normal;overflow-wrap:break-word;line-height:1.2;font-size:.62rem;font-weight:700;color:#334155;text-align:center;vertical-align:bottom;padding:8px 6px" title="${c.t}${c.o?' (obligatorio)':' (opcional)'}">${c.t}${c.o?' <span style="color:#b91c1c">*</span>':''}</th>`).join('');
  return `<div class="cuad-wrap">
    <table class="cuad-table">
      <thead><tr><th style="min-width:190px">${cat==='personal'?'Trabajador':'Equipo / Vehículo'}</th>${headCells}</tr></thead>
      <tbody>${cuadriculaRows(list,cols,cat,p.id)}</tbody>
    </table>
  </div>
  <div style="font-size:.7rem;color:var(--gris);margin-top:10px">✅ Al día &nbsp; ⏰ Por vencer &nbsp; ⛔ Vencido &nbsp; ✕ Falta &nbsp; — No aplica &nbsp;·&nbsp; <span style="color:#b91c1c">*</span> obligatorio &nbsp;·&nbsp; ${cols.length} requisitos · ${list.length} ${cat==='personal'?'personas':'equipos'}</div>`;
}


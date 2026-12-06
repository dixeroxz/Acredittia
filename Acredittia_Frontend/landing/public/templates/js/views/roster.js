function viewRoster(){
  const p=nav.proj,f=p.faenaObj,cat=nav.cat,c=CATS[cat];
  const list=rosterFor(cat,p.id);
  const nombre = cat==='personal'?'trabajador':'equipo';
  let cards = list.map(s=>{
    const st=subjectStats(s); const al=subjectAlert(s);
    const barColor= st.venc>0?'var(--rojo)':st.porvenc>0?'var(--naranja)':st.falta>0?'var(--cyan)':'var(--verde)';
    const ini = cat==='personal'? s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('') : '🚛';
    return `<div class="pcard" onclick="openSubject('${p.id}','${cat}','${s.id}')">
      <div class="pic" style="background:${s.color}">${ini}</div>
      <div class="pinfo"><h4>${s.nombre}</h4><small>${s.rut+' · '+s.cargo}</small>
        <div class="bar"><i style="width:${st.pct}%;background:${barColor}"></i></div></div>
      <div class="right"><span class="alert ${al.cls}">${al.txt}</span><small style="color:var(--gris)">${st.ok}/${st.total} al día</small></div>
    </div>`;
  }).join('');
  if(!list.length) cards=`<div class="empty">Aún no hay ${nombre}s. Agrega el primero.</div>`;
  return `<button class="backbtn" onclick="openProj('${p.id}')">← Volver al contrato</button>
  <div class="toolbar">
    <div style="flex:1"><h1 class="pagetitle">${c.icon} ${c.label}</h1>
    <p class="pagesub" style="margin:0">${p.nombre} · ${f.n} · ${list.length} ${nombre}${list.length!==1?'s':''} en proceso</p></div>
    <button class="btn btn-orange" onclick="openAdd('${cat}','${p.id}')">+ Agregar ${nombre}</button>
  </div>
  <div class="roster">${cards}</div>`;
}
function find(cat,id){ const arr=cat==='personal'?personal:equipos; return arr.find(x=>x.id===id); }
// todas las acreditaciones (registros) de una misma persona/equipo por RUT/patente
function personaRecords(cat,rut){ const arr=cat==='personal'?personal:equipos; return arr.filter(x=>x.rut===rut); }

/* ----- Detalle de un sujeto (checklist documentos) ----- */

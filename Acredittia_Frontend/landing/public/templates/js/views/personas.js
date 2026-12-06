/* =================== PERSONAS (global, agrupadas por RUT) =================== */
function viewPersonas(){
  // agrupar por rut: una persona puede estar en varias faenas
  const byRut={};
  personal.forEach(s=>{(byRut[s.rut]=byRut[s.rut]||[]).push(s);});
  const ruts=Object.keys(byRut);
  let rows=ruts.map(rut=>{
    const recs=byRut[rut]; const s0=recs[0];
    // agregado entre todas las faenas de la persona
    let ok=0,tot=0,venc=0,pv=0,fa=0;
    recs.forEach(r=>{const st=subjectStats(r);ok+=st.ok;tot+=st.total;venc+=st.venc;pv+=st.porvenc;fa+=st.falta;});
    const pct=tot?Math.round(ok/tot*100):0;
    const al= venc>0?['a-venc',`⛔ ${venc} vencido${venc>1?'s':''}`]:pv>0?['a-porvenc',`⏰ ${pv} por vencer`]:fa>0?['a-falta',`📋 ${fa} pendiente${fa>1?'s':''}`]:['a-ok','✓ Al día'];
    const bar= venc>0?'var(--rojo)':pv>0?'var(--naranja)':fa>0?'var(--cyan)':'var(--verde)';
    const ini=s0.nombre.split(' ').slice(0,2).map(w=>w[0]).join('');
    const faenas=recs.map(r=>getContrato(r.contrato).faenaObj.n);
    const multi=recs.length>1?`<span class="multi">📍 ${recs.length} faenas</span>`:'';
    const sub= recs.length>1? faenas.join(' · ') : `${s0.cargo} · ${faenas[0]}`;
    return `<div class="pcard" onclick="openSubject('${s0.contrato}','personal','${s0.id}')">
      <div class="pic" style="background:${s0.color}">${ini}</div>
      <div class="pinfo"><h4>${s0.nombre}${multi}</h4><small>${rut} · ${sub}</small>
        <div class="bar"><i style="width:${pct}%;background:${bar}"></i></div></div>
      <div class="right"><span class="alert ${al[0]}">${al[1]}</span><small style="color:var(--gris)">${ok}/${tot} al día</small></div></div>`;
  }).join('');
  return `<h2 class="pagetitle" style="margin-bottom:4px">Personas acreditándose</h2><p class="pagesub">${ruts.length} personas · ${personal.length} acreditaciones en todos tus proyectos</p><div class="roster">${rows}</div>`;
}



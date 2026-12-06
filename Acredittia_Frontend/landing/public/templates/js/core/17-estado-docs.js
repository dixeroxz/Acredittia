/* =================== ESTADO DOC / ALERTAS =================== */
function docStatus(d){
  if(d.estado!=='ok') return 'falta';
  if(d.vence==null) return 'ok';
  const dd=diasPara(d.vence);
  if(dd<0) return 'venc';
  if(dd<=30) return 'porvenc';
  return 'ok';
}
function subjectStats(s){
  let total=s.docs.length, ok=0, falta=0, venc=0, porvenc=0;
  s.docs.forEach(d=>{ const st=docStatus(d);
    if(st==='ok')ok++; else if(st==='falta'){falta++; if(d.o)/*obligatorio faltante*/;}
    else if(st==='venc')venc++; else if(st==='porvenc')porvenc++; });
  const cumplidos=ok+venc+porvenc; // existe documento
  const pct=Math.round((ok)/total*100);
  return {total,ok,falta,venc,porvenc,pct,cumplidos};
}
function subjectAlert(s){
  const st=subjectStats(s);
  if(st.venc>0) return {cls:'a-venc',txt:`⛔ ${st.venc} vencido${st.venc>1?'s':''}`};
  if(st.porvenc>0) return {cls:'a-porvenc',txt:`⏰ ${st.porvenc} por vencer`};
  if(st.falta>0) return {cls:'a-falta',txt:`📋 ${st.falta} pendiente${st.falta>1?'s':''}`};
  return {cls:'a-ok',txt:'✓ Al día'};
}


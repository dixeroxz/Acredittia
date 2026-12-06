/* =================== ESTADÍSTICAS GLOBALES =================== */
function allSubjects(){ return [...personal.map(x=>({...x,cat:'personal'})),...equipos.map(x=>({...x,cat:'equipo'}))]; }
function globalStats(){
  let venc=0,porvenc=0,falta=0,okDocs=0,totDocs=0;
  allSubjects().forEach(s=>{ const st=subjectStats(s); venc+=st.venc;porvenc+=st.porvenc;falta+=st.falta;okDocs+=st.ok;totDocs+=st.total; });
  CONTRATOS.forEach(c=>{ getEmpresaDocs(c.id).forEach(d=>{ totDocs++; const ds=docStatus(d); if(ds==='ok')okDocs++; else if(ds==='venc')venc++; else if(ds==='porvenc')porvenc++; else falta++; }); });
  return {venc,porvenc,falta,okDocs,totDocs};
}
function contratoStats(cid){
  let ok=0,tot=0,personas=personal.filter(p=>p.contrato===cid).length;
  rosterContrato(cid).forEach(s=>{const st=subjectStats(s);ok+=st.ok;tot+=st.total;});
  getEmpresaDocs(cid).forEach(d=>{tot++;if(docStatus(d)==='ok')ok++;});
  const pct=tot?Math.round(ok/tot*100):0;
  return {ok,tot,pct,personas};
}


/* =================== EMPRESA (estado a nivel contrato) =================== */
const empresaState={}; // faenaId -> docs[]
function getEmpresaDocs(fid){
  if(!empresaState[fid]) empresaState[fid]=mkDocs('empresa', planFull('empresa',[{i:2,v:18},{i:5,miss:true}],fid), undefined, fid);
  return empresaState[fid];
}


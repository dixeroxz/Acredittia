/* =================== ROSTERS (datos ficticios) =================== */
// estado documento de un sujeto: {t,o,ej, estado:'ok'|'falta', vence:'YYYY-MM-DD'|null, files:[]}
function mkDocs(cat, plan, plat, cid){
  // plan: array paralelo a template con [estado, diasVence]; si falta => estado 'falta'
  // plat: nombre de la plataforma del mandante que exige estos documentos (default SIGA)
  // cid: contrato — si tiene requisitos propios (CONTRATO_REQ_OVERRIDE), se usan esos en vez de los genéricos
  const tpl=reqTemplate(cat,cid); plat=plat||'SIGA';
  return tpl.map((r,i)=>{
    const p=plan&&plan[i];
    if(!p) return {...r,plat,estado:'falta',vence:null,files:[]};
    return {...r,plat,estado:'ok',vence: p[1]!=null? addDays(p[1]) : null, files:['documento.pdf']};
  });
}
// genera plan "casi completo" con algunos vencimientos
function planFull(cat,overrides,cid){
  const tpl=reqTemplate(cat,cid);
  const base=tpl.map((r,i)=> r.o||Math.random()>.4 ? ['ok', [180,365,90,120,300][i%5]] : null);
  if(overrides) overrides.forEach(o=>{ base[o.i]= o.miss? null : ['ok', o.v]; });
  return base;
}

let personal=[]; let equipos=[];
/* === Datos reales de TIEX [nombre, rut/patente, cargo/tipo, contrato, nivel, vigencia] === */
const TIEX_PER=[["Castro Juan","016.458.275-2","Conductor Nacional","c0","falta",""],["Esquivel Cristian","017.117.262-4","Conductor Nacional","c0","falta",""],["Vicencio Humberto","015.066.367-9","Conductor Nacional","c0","falta",""],["Ruiz Jose","010.909.894-9","Conductor Nacional","c1","ok","2026-02-28"],["Aguilar Ismael","013.455.041-4","Conductor Nacional","c1","ok","2026-02-28"],["Pozo Ricardo","013.911.892-8","Conductor Nacional","c0","falta",""],["Muñoz Javier","018.151.535-K","Conductor Nacional","c0","falta",""],["Sandoval Luis","016.198.434-5","Conductor Nacional","c0","falta",""],["Roco Alfredo","011.784.946-5","Conductor Nacional","c1","ok","2026-02-28"],["Vilches Leonardo","016.204.857-0","Conductor Nacional","c0","falta",""],["Cruz Carlos","009.879.731-9","Conductor Nacional","c1","ok","2026-02-28"],["Albarenga Jeremias","19.658.591-5","Operador de Modulo","c0","falta",""],["Zambrano Felipe","18.900.111-2","Conductor","c1","ok","2026-02-28"],["Mondiglio Luis","018.762.718-4","Supervisor-Operador","c1","ok","2026-02-28"],["Borquez Luis","013.497.865-1","Conductor Nacional","c1","ok","2026-02-28"],["Bahamondes Richard","17.555.222-3","Conductor","c1","falta","2026-03-03"],["Lucero Carolina","18.333.444-5","Conductor","c1","ok",""],["Gonzalez Edicto","010.648.595-K","Conductor Nacional","c0","ok",""],["Flores Luis","007.148.715-6","Conductor Nacional","c0","ok",""],["Guevara Juan","015.119.022-7","Conductor Nacional","c0","ok",""],["Carrizo Luis","013.174.945-7","Conductor Nacional","c0","ok",""],["Silva Roberto","011.364.047-2","Operador de Modulo","c0","ok",""],["Cortes Victor","013.180.956-5","Supervisor-Escolta","c0","ok",""],["Alarcon Jose","008.660.877-4","Conductor Nacional","c3","falta",""],["Vasquez Sergio","012.405.735-3","Conductor Nacional","c3","falta",""],["Vicencio Humberto","015.066.367-9","Conductor Nacional","c3","falta",""],["Reyes Antonio","011.600.499-2","Conductor Nacional","c3","falta",""],["Castro Renato","010.477.599-3","Conductor Nacional","c3","falta",""],["Galvez Pablo","016.091.705-9","Conductor Nacional","c3","falta",""],["Madariaga Eduardo","006.881.454-5","Conductor Nacional","c3","falta",""],["Pastenes Julio","009.307.682-6","Conductor Nacional","c3","falta",""],["Palma Eliecer","013.603.481-2","Conductor Nacional","c3","falta",""],["Palma Eliecer","013.603.481-2","Conductor Nacional","c0","venc",""],["Alarcon Jose","008.660.877-4","Conductor Nacional","c2","ok",""],["Fredes Felipe","018.397.594-3","Supervisor","c4","ok",""],["Rivera Juan","016.046.229-9","Supervisor","c4","falta",""],["Cueto Cristian","013.183.595-7","Conductor Nacional","c4","ok",""],["Sepulveda Eduardo","016.218.419-9","Conductor Nacional","c4","ok",""],["Abaca Felipe","017.954.954-9","Conductor Nacional","c4","ok",""],["Rivera Jose","011.137.905-K","Supervisor","c4","ok",""],["Loyola Hector","016.577.435-3","Conductor Nacional","c4","ok",""],["Morales Nicolas","010.961.493-9","Conductor Nacional","c4","ok",""],["Arias Fredy","013.453.121-5","Supervisor","c4","ok",""],["Sepulveda Diego","017.748.601-9","Conductor Nacional","c4","ok",""],["Muñoz Raul","016.873.091-8","Conductor Nacional","c4","ok",""],["Reyes Antonio","011.600.499-2","Conductor Nacional","c4","ok",""],["Godoy Victor","016.539.832-7","Conductor Nacional","c4","ok",""],["Aguilar Ismael","013.455.041-4","Conductor Nacional","c5","ok",""],["Castro Renato","010.477.599-3","Conductor Nacional","c5","ok",""],["Esquivel Cristian","017.117.262-4","Conductor Nacional","c5","ok",""],["Reyes Antonio","011.600.499-2","Conductor Nacional","c5","ok",""],["Vasquez Sergio","012.405.735-3","Conductor Nacional","c5","ok",""],["Galvez Pablo","016.091.705-9","Conductor Nacional","c5","ok",""],["Pastenes Julio","009.307.682-6","Conductor Nacional","c5","ok",""],["Reyes Antonio","011.600.499-2","Conductor Nacional","c2","ok","2026-03-20"],["Valenzuela Eduardo","014.161.456-8","Conductor Nacional","c0","ok",""],["Alfaro Cristian","015.462.758-8","Conductor","c0","falta",""],["Norca Gutierrez","20.111.222-3","Prevencionista","c2","ok",""],["Reyes Cristian","012.956.158-0","Supervisor-Escolta","c2","ok",""],["Rivera Juan","016.046.229-9","Supervisor","c5","falta","2026-03-20"],["Arancibia Jorge","17.222.333-4","Supervisor","c5","falta","2026-03-20"],["Castro Tomas","016.244.326-7","Supervisor-Operador","c5","falta","2026-03-20"],["Cueto Cristian","013.183.595-7","Conductor Nacional","c5","falta","2026-03-20"]];
const TIEX_EQ=[["Volvo FH","LXDY88","Tracto-Camión","c1","baja",""],["Volvo FH","LXDY86","Tracto-Camión","c1","ok",""],["Volvo FH","RPDC68","Tracto-Camión","c1","ok",""],["Volvo FH","RPDC71","Tracto-Camión","c1","ok",""],["Mercedes Benz Actros 3358","VBPD21","Tracto-Camión","c1","ok",""],["Mercedes Benz Actros 2653","VBSV64","Tracto-Camión","c1","ok",""],["Mercedes Benz Actros 2653","VBSV47","Tracto-Camión","c1","ok",""],["Mercedes Benz Actros 2653","VBSV62","Tracto-Camión","c1","ok",""],["Volvo FH","RPDC70","Tracto-Camión","c1","proc",""],["Randon SR PT CS 0226","GRCJ38","Semirremolque","c1","ok",""],["Randon SR PT CS 0230","PXCP32","Semirremolque","c1","ok",""],["Randon SR PT CS 0230","PXKD22","Semirremolque","c1","ok",""],["Randon SR PT CS 0230","PXKD23","Semirremolque","c1","ok",""],["Randon SR PT CS 0230","PXKD24","Semirremolque","c1","venc",""],["Randon SR PT CS 0228","JL5050","Semirremolque","c1","venc",""],["Randon SR PT CS 0228","JL5051","Semirremolque","c1","ok",""],["Randon SR CS AL 0335","PXCP30","Semirremolque","c1","ok",""],["Randon SR PT RB 0330","JWPW95","Semirremolque","c1","ok",""],["Randon SR PT RB 0330","JWPW98","Semirremolque","c1","venc",""],["Goren SR CB CD 4M80","GRJF88","Semirremolque","c1","venc",""],["Randon SR CT PD 0345","JH3568","Semirremolque","c1","venc",""],["Goren 24M","JL3510","Rampla Plana","c0","ok",""],["Titan Rampla","JK1595","Semirremolque","c0","ok",""],["Titan CB 16","KDHP70","Semirremolque","c1","ok",""],["Goren SR 4M","PXJP30","Semirremolque","c1","ok",""],["Goren SR 4M","PXFS75","Semirremolque","c1","ok",""],["Cometto 31 MS","JF8415","Semirremolque","c1","ok",""],["Cometto MGSL 4","GRFP66","Semirremolque","c1","ok",""],["Goldhofer THP SL4","JK2963","Semirremolque","c1","ok",""],["Cometto 31 MS","JF8418","Semirremolque","c1","ok",""],["Cometto 31 MS","JL6248","Semirremolque","c1","ok",""],["Kamag K 2504","JL1541","Semirremolque","c0","ok",""],["Randon SR CS AL 0335","KDHP67","Semirremolque","c0","ok",""],["Titan Cama Baja","KDHP83","Semirremolque","c0","ok",""],["Volvo FH","KSBD97","Tracto-Camión","c0","ok",""],["Volvo FH","LXDY87","Tracto-Camión","c0","ok",""],["Volvo FH","PBFG49","Tracto-Camión","c0","ok",""],["Volvo FH","PJJP63","Tracto-Camión","c0","ok",""],["Volvo FH","PJJP64","Tracto-Camión","c0","ok",""],["Goldhofer THP/SL","PXKD33","Semirremolque","c0","ok",""],["Freightliner CA116","SWDL25","Tracto-Camión","c0","ok",""],["Mercedes Benz Actros 2653","VBSV60","Tracto-Camión","c0","ok",""],["Volvo FH","LXXL83","Tracto-Camión","c4","ok",""],["Volvo FH","PYCF79","Tracto-Camión","c4","ok",""],["Tremac Cama Baja","JE9740","Semirremolque","c4","ok",""]];

function mkDocsLevel(cat,lv,vg,plat,cid){
  const tpl=reqTemplate(cat,cid); const vgFut = vg && parseD(vg)>=HOY; plat=plat||'SIGA';
  return tpl.map((r,idx)=>{
    const okD=(days)=>({...r,plat,estado:'ok',vence:(vgFut?vg:addDays(days)),files:['documento.pdf']});
    const faltaD=()=>({...r,plat,estado:'falta',vence:null,files:[]});
    if(lv==='ok') return okD(150+(idx*37)%200);
    if(lv==='venc'){ if(idx===0||idx===2) return {...r,plat,estado:'ok',vence:(vg&&parseD(vg)<HOY?vg:addDays(-(4+idx*5))),files:['documento.pdf']}; return okD(120+(idx*29)%160); }
    if(lv==='proc') return idx%2===0?okD(90+(idx*31)%150):faltaD();
    if(lv==='baja') return faltaD();
    return idx===0?okD(200):faltaD();
  });
}
function seed(){
  const colorsP=['#2448E0','#3D62F5','#1a3db8','#4F75FF'];
  const colorsE=['#1E3A8A','#2448E0','#163278','#3D62F5'];
  personal=TIEX_PER.map((p,i)=>({id:'p'+i,nombre:p[0],rut:p[1],cargo:p[2],contrato:p[3],tstatus:p[4],color:colorsP[i%colorsP.length],docs:mkDocsLevel('personal',p[4],p[5])}));
  equipos=TIEX_EQ.map((e,i)=>({id:'e'+i,nombre:e[0],rut:e[1],cargo:e[2],contrato:e[3],tstatus:e[4],color:colorsE[i%colorsE.length],docs:mkDocsLevel('equipo',e[4],e[5])}));
}
seed();

function rosterFor(cat,contratoId){
  const arr = cat==='personal'?personal: cat==='equipo'?equipos: [];
  return arr.filter(x=>x.contrato===contratoId);
}
function rosterContrato(cid){ return [...personal.filter(p=>p.contrato===cid), ...equipos.filter(e=>e.contrato===cid)]; }


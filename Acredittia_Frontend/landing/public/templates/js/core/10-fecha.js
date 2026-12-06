/* =================== FECHA =================== */
const HOY = new Date('2026-06-01');
function parseD(s){return new Date(s+'T00:00:00')}
function diasPara(s){ return Math.round((parseD(s)-HOY)/86400000); }
function fmt(s){ const d=parseD(s); return d.toLocaleDateString('es-CL',{day:'2-digit',month:'short',year:'numeric'}); }
function addDays(n){ const d=new Date(HOY); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); }


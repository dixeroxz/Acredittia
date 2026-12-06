/* =================== INIT LANDING =================== */
document.getElementById('s-faenas').textContent=FAENAS.length;
const sf2=document.getElementById('s-faenas2'); if(sf2) sf2.textContent=FAENAS.length;
const sf3=document.getElementById('s-faenas3'); if(sf3) sf3.textContent=FAENAS.length;
document.getElementById('landchips').innerHTML=FAENAS.map(f=>{
  const grpColor={AMSA:'#dbeafe',Lundin:'#fef3c7',Codelco:'#fee2e2'}[f.grp]||'#f1f5f9';
  const grpText={AMSA:'#1e3a8a',Lundin:'#78350f',Codelco:'#7f1d1d'}[f.grp]||'#1E293B';
  return `<span class="chip" style="background:${grpColor};color:${grpText};border:1px solid ${grpText}22">⛏️ ${f.n} <span class="reg">${f.reg.replace('Región de ','')}</span></span>`;
}).join('');

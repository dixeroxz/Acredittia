/* =================== HERO SEARCH BOX =================== */
function hsTipoChange(){
  const tipo = document.getElementById('hs-tipo').value;
  const showEquipo = tipo === 'equipo';
  const equipField = document.getElementById('hs-equipo-field');
  const sep2 = document.getElementById('hs-sep2');
  if(equipField){ equipField.classList.toggle('show', showEquipo); }
  if(sep2){ sep2.classList.toggle('show', showEquipo); }
}

function hsCheck(){
  // nothing forced, just UX
}

function hsEmpezar(){
  // Store selections
  const faena = (document.getElementById('hs-faena')||{}).value || '';
  const tipo  = (document.getElementById('hs-tipo')||{}).value  || '';
  const equip = (document.getElementById('hs-equipo-tipo')||{}).value || '';
  if(faena) sessionStorage.setItem('hs_faena', faena);
  if(tipo)  sessionStorage.setItem('hs_tipo',  tipo);
  if(equip) sessionStorage.setItem('hs_equipo_tipo', equip);
  // Go to login/app
  showLogin();
}



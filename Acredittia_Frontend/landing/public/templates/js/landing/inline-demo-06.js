  (function(){
    var xlsIdx = 0, xlsTimer = null;
    function renderXls(i){
      document.querySelectorAll('.xls-step').forEach(function(el){ el.style.display = (parseInt(el.getAttribute('data-step'),10)===i) ? '' : 'none'; });
      document.querySelectorAll('.xls-tab').forEach(function(btn){
        var active = parseInt(btn.getAttribute('data-xtab'),10)===i;
        btn.style.background = active ? '#3D62F5' : '#F1F5F9';
        btn.style.color = active ? '#fff' : '#334155';
        var num = btn.querySelector('span');
        if(num){ num.style.background = active ? 'rgba(255,255,255,.25)' : 'rgba(15,23,42,.08)'; }
      });
    }
    window.xlsSetStep = function(i, manual){
      xlsIdx = i;
      renderXls(i);
      if(manual && xlsTimer){ clearInterval(xlsTimer); xlsTimer = setInterval(function(){ xlsIdx = (xlsIdx+1) % 4; renderXls(xlsIdx); }, 5500); }
    };
    function initXls(){
      if(!document.getElementById('xlsPanelBody')) return;
      renderXls(0);
      xlsTimer = setInterval(function(){ xlsIdx = (xlsIdx+1) % 4; renderXls(xlsIdx); }, 5500);
    }
    if(document.readyState === 'complete' || document.readyState === 'interactive'){ setTimeout(initXls, 0); }
    else { document.addEventListener('DOMContentLoaded', initXls); }
  })();

  (function(){
    function initWorkflowDemo(){
      var stepsEl = document.getElementById('wfSteps');
      if(!stepsEl) return;
      var steps = Array.prototype.slice.call(stepsEl.querySelectorAll('.wf-step'));
      var nowEl = document.getElementById('wfNow');
      var secsEl = document.getElementById('wfSecs');
      var nowTexts = [
        'Revisando vencimientos de todos los contratos activos.',
        'Enviando WhatsApp a Rodrigo con la alerta y el link para agendar.',
        'Coordinando hora disponible en Mutual Los Andes.',
        'La IA está revisando el documento nuevo que subió Rodrigo.',
        'Actualizando el estado del contrato en la plataforma.'
      ];
      var nowTextsEN = [
        'Reviewing expirations across all active contracts.',
        'Sending Rodrigo a WhatsApp message with the alert and the booking link.',
        'Coordinating an available time slot at Mutual Los Andes.',
        'The AI is reviewing the new document Rodrigo uploaded.',
        'Updating the contract status on the platform.'
      ];
      var wfLang = (typeof currentLang!=='undefined' ? currentLang : 'es');
      window.wfSetLang = function(lang){ wfLang = lang; render(idx); };
      function render(idx){
        steps.forEach(function(step){
          var n = parseInt(step.getAttribute('data-step'), 10);
          var ic = step.querySelector('.wf-ic');
          step.classList.remove('is-done','is-active','is-pending');
          if(n < idx){
            step.classList.add('is-done');
            ic.innerHTML = '<span style="color:#16A34A;font-size:.8rem;font-weight:900">✓</span>';
          } else if(n === idx){
            step.classList.add('is-active');
            ic.innerHTML = '<span class="wf-ring-spin" style="width:14px;height:14px;border-radius:50%;border:2px solid #3D62F5;border-top-color:transparent;display:block"></span>';
          } else {
            step.classList.add('is-pending');
            ic.innerHTML = '<span style="width:14px;height:14px;border-radius:50%;border:1.5px solid #CBD5E1;display:block"></span>';
          }
        });
        var srcTexts = (wfLang==='en') ? nowTextsEN : nowTexts;
        if(nowEl) nowEl.textContent = srcTexts[idx] || srcTexts[0];
      }
      var idx = 0, secs = 0;
      render(idx);
      setInterval(function(){
        idx = (idx + 1) % steps.length;
        secs = 0;
        if(secsEl) secsEl.textContent = secs;
        render(idx);
      }, 2600);
      setInterval(function(){
        secs++;
        if(secsEl) secsEl.textContent = secs;
      }, 1000);
    }
    if(document.readyState === 'complete' || document.readyState === 'interactive'){ setTimeout(initWorkflowDemo, 0); }
    else { document.addEventListener('DOMContentLoaded', initWorkflowDemo); }
  })();

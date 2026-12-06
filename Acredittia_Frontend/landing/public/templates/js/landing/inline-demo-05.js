  (function(){
    var DOC_SCENARIOS = [
      {
        label: 'Cédula de Identidad', labelEN: 'National ID Card',
        conf: 98,
        fields: [
          {ok:true, text:'Nombre: Rodrigo Pérez Salinas', textEN:'Name: Rodrigo Pérez Salinas'},
          {ok:true, text:'RUN: 16.234.567-8', textEN:'National ID: 16.234.567-8'},
          {ok:true, text:'Fecha de vencimiento: 14 SEP 2026', textEN:'Expiration date: SEP 14, 2026'}
        ],
        status: {text:'✅ Vigente — 44 días para vencer', textEN:'✅ Valid — 44 days until expiration', bg:'#DCFCE7', color:'#166534'},
        action: 'Actualizado automáticamente en el contrato Los Pelambres. Sin acción del encargado.',
        actionEN: 'Automatically updated on the Los Pelambres contract. No action needed from the manager.'
      },
      {
        label: 'Examen de Salud Ocupacional', labelEN: 'Occupational Health Exam',
        conf: 96,
        fields: [
          {ok:true, text:'Trabajador: Rodrigo Pérez Salinas', textEN:'Worker: Rodrigo Pérez Salinas'},
          {ok:true, text:'Riesgo evaluado: Altitud geográfica 3.000–5.500 m.s.n.m', textEN:'Risk assessed: High altitude 3,000–5,500 m.a.s.l.'},
          {ok:true, text:'Conclusión: Apto sin restricciones', textEN:'Conclusion: Fit, no restrictions'},
          {ok:true, text:'Vigencia: hasta 11 MAR 2026', textEN:'Valid until: MAR 11, 2026'}
        ],
        status: {text:'⚠️ Vence en 12 días', textEN:'⚠️ Expires in 12 days', bg:'#FEF3C7', color:'#92400E'},
        action: 'Correo enviado a encargado@contratista.cl con el vencimiento y el link para agendar la reevaluación.',
        actionEN: 'Email sent to encargado@contratista.cl with the expiration date and the link to book the re-evaluation.'
      },
      {
        label: 'Documento con errores', labelEN: 'Document with errors',
        conf: 41,
        fields: [
          {ok:false, text:'RUT ilegible en la imagen', textEN:'Illegible ID number in the image'},
          {ok:false, text:'Fecha de emisión con formato inválido', textEN:'Issue date has an invalid format'},
          {ok:false, text:'Escaneo borroso — falta la firma', textEN:'Blurry scan — signature missing'}
        ],
        status: {text:'🚫 Revisión manual requerida', textEN:'🚫 Manual review required', bg:'#FEE2E2', color:'#991B1B'},
        action: 'Se notificó a la empresa y al encargado del contrato para volver a subir el documento correctamente.',
        actionEN: 'The company and the contract manager were notified to re-upload the document correctly.'
      }
    ];
    var docIdx = 0, docTimer = null, docLang = (typeof currentLang!=='undefined' ? currentLang : 'es');
    window.docSetLang = function(lang){ docLang = lang; renderDoc(docIdx); };
    function renderDoc(i){
      var s = DOC_SCENARIOS[i];
      var en = docLang==='en';
      var labelEl = document.getElementById('docLabel');
      if(labelEl) labelEl.textContent = en ? s.labelEN : s.label;
      document.querySelectorAll('.doc-sil').forEach(function(el,n){ el.classList.toggle('is-active', n===i); });
      document.querySelectorAll('.doc-tab').forEach(function(el){ el.classList.toggle('is-active', parseInt(el.getAttribute('data-doc'),10)===i); });
      var fieldsEl = document.getElementById('docFields');
      if(fieldsEl){
        fieldsEl.innerHTML = '';
        s.fields.forEach(function(f, idx){
          var d = document.createElement('div');
          d.className = 'doc-field' + (f.ok ? '' : ' bad');
          d.style.animationDelay = (idx*140) + 'ms';
          d.innerHTML = '<span style="flex-shrink:0;font-weight:900;color:' + (f.ok?'#16A34A':'#DC2626') + '">' + (f.ok?'✓':'✕') + '</span><span style="color:#0F172A;font-weight:600">' + (en?f.textEN:f.text) + '</span>';
          fieldsEl.appendChild(d);
        });
      }
      var statusEl = document.getElementById('docStatus');
      if(statusEl){
        statusEl.textContent = en ? s.status.textEN : s.status.text;
        statusEl.style.background = s.status.bg;
        statusEl.style.color = s.status.color;
      }
      var actionEl = document.getElementById('docAction');
      if(actionEl) actionEl.textContent = en ? s.actionEN : s.action;
      var confEl = document.getElementById('docConf');
      if(confEl){
        var start = 0, target = s.conf, dur = 700, t0 = null;
        function step(ts){
          if(!t0) t0 = ts;
          var p = Math.min(1, (ts-t0)/dur);
          confEl.textContent = Math.round(start + (target-start)*p) + '%';
          if(p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      }
    }
    window.docSetScenario = function(i, manual){
      docIdx = i;
      renderDoc(i);
      if(manual && docTimer){ clearInterval(docTimer); docTimer = setInterval(function(){ docIdx = (docIdx+1) % DOC_SCENARIOS.length; renderDoc(docIdx); }, 5200); }
    };
    function initDocDemo(){
      if(!document.getElementById('docFields')) return;
      renderDoc(0);
      docTimer = setInterval(function(){ docIdx = (docIdx+1) % DOC_SCENARIOS.length; renderDoc(docIdx); }, 5200);
    }
    if(document.readyState === 'complete' || document.readyState === 'interactive'){ setTimeout(initDocDemo, 0); }
    else { document.addEventListener('DOMContentLoaded', initDocDemo); }
  })();

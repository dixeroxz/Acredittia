  (function(){
    var AGENT_SCENARIOS = [
      {
        tabLabel:'🩺 Exámenes', tabLabelEN:'🩺 Exams',
        act2t:'Alerta detectada', act2tEN:'Alert detected',
        act2d:'Examen de altura vence en 5 días — Rodrigo P., Los Pelambres.',
        act2dEN:'Height exam expires in 5 days — Rodrigo P., Los Pelambres.',
        tag1:'contrato · flp01', tag1EN:'contract · flp01',
        tag2:'riesgo · altura', tag2EN:'risk · height',
        act3t:'Dato', act3tEN:'Data point',
        act3d:'Su examen anterior está <b style="color:#0F172A">vencido hace 5 días</b>.',
        act3dEN:'His previous exam <b style="color:#0F172A">expired 5 days ago</b>.',
        act4t:'Contactó al trabajador', act4tEN:'Contacted the worker',
        act4d:'Envió la alerta y opciones de hora médica a Rodrigo por WhatsApp.',
        act4dEN:'Sent the alert and available exam time slots to Rodrigo via WhatsApp.',
        act5t:'Hallazgo', act5tEN:'Finding',
        act5d:'Mutual Los Andes tiene hora disponible mañana a las 9:00 AM.',
        act5dEN:'Mutual Los Andes has an available slot tomorrow at 9:00 AM.',
        act6icon:'⚠', act6color:'#DC2626',
        act6t:'Escalado — necesita revisión', act6tEN:'Escalated — needs review',
        act6d:'Rodrigo no confirmó en 24h, así que se detuvo y avisó al encargado del contrato.',
        act6dEN:'Rodrigo didn\'t confirm within 24h, so it paused and notified the contract manager.'
      },
      {
        tabLabel:'🎓 Cursos', tabLabelEN:'🎓 Courses',
        act2t:'Alerta detectada', act2tEN:'Alert detected',
        act2d:'Curso de espacios confinados vence en 7 días — Marcela T., Centinela.',
        act2dEN:'Confined spaces course expires in 7 days — Marcela T., Centinela.',
        tag1:'contrato · cen03', tag1EN:'contract · cen03',
        tag2:'curso · espacios confinados', tag2EN:'course · confined spaces',
        act3t:'Dato', act3tEN:'Data point',
        act3d:'Su certificación vence el <b style="color:#0F172A">12/08/2026</b> y es requisito obligatorio del contrato.',
        act3dEN:'Her certification expires on <b style="color:#0F172A">08/12/2026</b> and is a mandatory contract requirement.',
        act4t:'Contactó al trabajador', act4tEN:'Contacted the worker',
        act4d:'Envió la alerta y las próximas fechas de curso disponibles a Marcela por WhatsApp.',
        act4dEN:'Sent the alert and upcoming course dates to Marcela via WhatsApp.',
        act5t:'Hallazgo', act5tEN:'Finding',
        act5d:'OTEC Prevenir tiene cupo el jueves 14/08 a las 08:30 AM en Antofagasta.',
        act5dEN:'OTEC Prevenir has an open slot on Thursday 8/14 at 8:30 AM in Antofagasta.',
        act6icon:'✓', act6color:'#16A34A',
        act6t:'Curso agendado', act6tEN:'Course scheduled',
        act6d:'Marcela confirmó el cupo. Se agendó el curso y se notificó al encargado del contrato.',
        act6dEN:'Marcela confirmed the slot. The course was booked and the contract manager was notified.'
      },
      {
        tabLabel:'📄 Hoja de vida', tabLabelEN:'📄 CV / Résumé',
        act2t:'Alerta detectada', act2tEN:'Alert detected',
        act2d:'Hoja de vida desactualizada (+90 días) — Francisco A., El Teniente.',
        act2dEN:'Outdated CV/résumé (+90 days) — Francisco A., El Teniente.',
        tag1:'contrato · tnt02', tag1EN:'contract · tnt02',
        tag2:'doc · hoja de vida', tag2EN:'doc · CV / résumé',
        act3t:'Dato', act3tEN:'Data point',
        act3d:'La ficha fue emitida hace <b style="color:#0F172A">94 días</b>; SUCAL exige actualización cada 90 días.',
        act3dEN:'The form was issued <b style="color:#0F172A">94 days ago</b>; SUCAL requires updates every 90 days.',
        act4t:'Contactó al trabajador', act4tEN:'Contacted the worker',
        act4d:'Pidió a Francisco enviar su hoja de vida actualizada por WhatsApp.',
        act4dEN:'Asked Francisco to send his updated CV/résumé via WhatsApp.',
        act5t:'Hallazgo', act5tEN:'Finding',
        act5d:'Francisco envió el documento; la IA validó formato, firma y vigencia.',
        act5dEN:'Francisco sent the document; the AI validated the format, signature and validity.',
        act6icon:'✓', act6color:'#16A34A',
        act6t:'Actualizado — sin pendientes', act6tEN:'Updated — nothing pending',
        act6d:'Hoja de vida cargada y validada. Contrato al día, sin necesidad de intervención humana.',
        act6dEN:'CV/résumé uploaded and validated. Contract up to date, no human intervention needed.'
      }
    ];
    var awIdx = 0, awTimer = null, awLang = (typeof currentLang!=='undefined' ? currentLang : 'es');
    window.awSetLang = function(lang){ awLang = lang; renderAw(awIdx); };
    function renderAw(i){
      var s = AGENT_SCENARIOS[i];
      var en = awLang==='en';
      var timeSuffix = function(t){ return ' <span style="color:#94A3B8;font-weight:600">· ' + t + '</span>'; };
      var whatsappTag = ' <span style="background:#EEF2FF;color:#3D62F5;font-size:.6rem;font-weight:700;padding:2px 6px;border-radius:6px;margin-left:4px">whatsapp.send</span>';
      var el;
      el = document.getElementById('awAct2t'); if(el) el.innerHTML = (en?s.act2tEN:s.act2t) + timeSuffix('8:01 AM');
      el = document.getElementById('awAct2d'); if(el) el.textContent = en?s.act2dEN:s.act2d;
      el = document.getElementById('awTag1'); if(el) el.textContent = en?s.tag1EN:s.tag1;
      el = document.getElementById('awTag2'); if(el) el.textContent = en?s.tag2EN:s.tag2;
      el = document.getElementById('awAct3t'); if(el) el.innerHTML = (en?s.act3tEN:s.act3t) + timeSuffix('8:02 AM');
      el = document.getElementById('awAct3d'); if(el) el.innerHTML = en?s.act3dEN:s.act3d;
      el = document.getElementById('awAct4t'); if(el) el.innerHTML = (en?s.act4tEN:s.act4t) + timeSuffix('8:03 AM') + whatsappTag;
      el = document.getElementById('awAct4d'); if(el) el.textContent = en?s.act4dEN:s.act4d;
      el = document.getElementById('awAct5t'); if(el) el.innerHTML = (en?s.act5tEN:s.act5t) + timeSuffix('9:00 AM');
      el = document.getElementById('awAct5d'); if(el) el.textContent = en?s.act5dEN:s.act5d;
      el = document.getElementById('awAct6icon'); if(el){ el.textContent = s.act6icon; el.style.color = s.act6color; }
      el = document.getElementById('awAct6t'); if(el){ el.innerHTML = (en?s.act6tEN:s.act6t) + timeSuffix('9:15 AM'); el.style.color = s.act6color; }
      el = document.getElementById('awAct6d'); if(el) el.textContent = en?s.act6dEN:s.act6d;
      document.querySelectorAll('.aw-sc-btn').forEach(function(btn){
        var active = parseInt(btn.getAttribute('data-awtab'),10)===i;
        btn.style.background = active ? '#3D62F5' : '#F1F5F9';
        btn.style.color = active ? '#fff' : '#334155';
      });
    }
    window.awSetScenario = function(i, manual){
      awIdx = i;
      renderAw(i);
      if(manual && awTimer){ clearInterval(awTimer); awTimer = setInterval(function(){ awIdx = (awIdx+1) % AGENT_SCENARIOS.length; renderAw(awIdx); }, 6500); }
    };
    function initAwDemo(){
      if(!document.getElementById('awAct2t')) return;
      renderAw(0);
      awTimer = setInterval(function(){ awIdx = (awIdx+1) % AGENT_SCENARIOS.length; renderAw(awIdx); }, 6500);
    }
    if(document.readyState === 'complete' || document.readyState === 'interactive'){ setTimeout(initAwDemo, 0); }
    else { document.addEventListener('DOMContentLoaded', initAwDemo); }
  })();

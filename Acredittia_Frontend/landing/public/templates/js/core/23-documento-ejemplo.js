/* =================== DOCUMENTO EJEMPLO =================== */
/* Mapa ej-key → archivo PDF de ejemplo */
const EJ_PDF={
  contrato:'assets/docs/ejemplo_contrato.pdf', anexo:'assets/docs/ejemplo_anexo.pdf',
  altura:'assets/docs/ejemplo_salud.pdf',      examen:'assets/docs/ejemplo_salud.pdf',
  induccion:'assets/docs/ejemplo_induccion.pdf', irlmina:'assets/docs/ejemplo_irlmina.pdf',
  odi:'assets/docs/ejemplo_odi.pdf',           rioshs:'assets/docs/ejemplo_rioshs.pdf',
  curso:'assets/docs/ejemplo_curso.pdf',       consentimiento:'assets/docs/ejemplo_consentimiento.pdf',
  residencia:'assets/docs/ejemplo_residencia.pdf', estudios:'assets/docs/ejemplo_estudios.pdf',
  finiquito:'assets/docs/ejemplo_finiquito.pdf',   licencia:'assets/docs/ejemplo_cedula.pdf',
  psico:'assets/docs/ejemplo_salud.pdf',       f07:'assets/docs/ejemplo_contrato.pdf',
  revtec:'assets/docs/ejemplo_contrato.pdf',   soap:'assets/docs/ejemplo_contrato.pdf',
  gps:'assets/docs/ejemplo_contrato.pdf',      mantencion:'assets/docs/ejemplo_contrato.pdf',
  seguro:'assets/docs/ejemplo_contrato.pdf',   f30:'assets/docs/ejemplo_contrato.pdf',
  mutual:'assets/docs/ejemplo_contrato.pdf',   programa:'assets/docs/ejemplo_contrato.pdf',
  sii:'assets/docs/ejemplo_contrato.pdf',      circulacion:'assets/docs/ejemplo_contrato.pdf',
  extintor:'assets/docs/ejemplo_contrato.pdf', barra:'assets/docs/ejemplo_contrato.pdf',
  checklist:'assets/docs/ejemplo_contrato.pdf',gases:'assets/docs/ejemplo_contrato.pdf',
};

function openExample(ej){
  const e=EJEMPLOS[ej]||{nombre:'Documento',campos:[['Campo','—']],tip:'Documento requerido por la faena.'};
  const pdfFile=EJ_PDF[ej]||'assets/docs/ejemplo_contrato.pdf';

  /* Notas de qué debe incluir */
  const notasHtml=(e.notas||[]).map(n=>`<div style="display:flex;align-items:flex-start;gap:6px;font-size:.76rem;color:#166534;margin-bottom:4px"><span style="flex-shrink:0;margin-top:1px">✓</span><span>${n.replace(/^✓\s*/,'')}</span></div>`).join('');

  /* Laboratorios */
  const labsHtml=e.labs?`<div style="margin-top:14px">
    <div style="font-size:.78rem;font-weight:700;color:#1e3a8a;margin-bottom:6px">🏥 Centros médicos aceptados por Los Pelambres</div>
    ${e.labs.map(l=>`<div style="display:flex;align-items:flex-start;gap:8px;padding:6px 10px;background:#f0f7ff;border-radius:7px;border:1px solid #dbeafe;margin-bottom:5px">
      <div style="flex:1"><div style="font-size:.76rem;font-weight:600;color:#1E293B">${l.nom}</div><div style="font-size:.68rem;color:#64748b">${l.loc}</div></div>
      <span style="background:#dcfce7;color:#16a34a;font-size:.62rem;font-weight:700;padding:1px 6px;border-radius:5px;white-space:nowrap">${l.cert}</span>
    </div>`).join('')}
    <div style="font-size:.68rem;color:#94a3b8;margin-top:4px;font-style:italic">Lista 2026 — consultar en SIGA para actualizaciones.</div>
  </div>`:'';

  /* Talleres */
  const talleresHtml=e.talleres?`<div style="margin-top:14px">
    <div style="font-size:.78rem;font-weight:700;color:#7c2d12;margin-bottom:6px">🔧 ${e.tallerLabel||'Talleres autorizados por Los Pelambres'}</div>
    ${e.talleres.map(t=>`<div style="display:flex;align-items:flex-start;gap:8px;padding:6px 10px;background:#fff7ed;border-radius:7px;border:1px solid #fed7aa;margin-bottom:5px">
      <div style="flex:1"><div style="font-size:.76rem;font-weight:600;color:#1E293B">${t.nom}</div><div style="font-size:.68rem;color:#64748b">${t.loc}</div></div>
      <span style="background:#ffedd5;color:#9a3412;font-size:.62rem;font-weight:700;padding:1px 6px;border-radius:5px;white-space:nowrap">${t.cert}</span>
    </div>`).join('')}
    <div style="font-size:.68rem;color:#94a3b8;margin-top:4px;font-style:italic">Taller no autorizado invalida el certificado en garita MLP.</div>
  </div>`:'';

  const html=`<div class="modal" onclick="if(event.target===this)closeModal()">
    <div class="box" style="max-width:1000px;width:96vw;padding:0;overflow:hidden;border-radius:18px;max-height:92vh;display:flex;flex-direction:column">

      <!-- header -->
      <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-bottom:1px solid #e2e8f0;background:#fff;flex-shrink:0">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:36px;height:36px;background:#dbeafe;border-radius:10px;display:grid;place-items:center;font-size:1rem">📄</div>
          <div>
            <div style="font-size:.95rem;font-weight:700;color:#1E293B">Ejemplo: ${e.nombre}</div>
            <div style="font-size:.72rem;color:#64748b">Documento modelo — Minera Los Pelambres${e.ref?` · ${e.ref}`:''}</div>
          </div>
        </div>
        <button onclick="closeModal()" style="background:#f1f5f9;border:none;border-radius:8px;width:30px;height:30px;font-size:1rem;cursor:pointer;color:#64748b">✕</button>
      </div>

      <!-- body: split -->
      <div style="display:flex;flex:1;overflow:hidden;min-height:0">

        <!-- izquierda: visor PDF -->
        <div style="flex:1.1;border-right:1px solid #e2e8f0;display:flex;flex-direction:column;background:#f8fafc;min-width:0">
          <div style="padding:8px 14px;background:#1E293B;display:flex;align-items:center;justify-content:space-between;flex-shrink:0">
            <span style="font-size:.74rem;font-weight:700;color:#94a3b8">DOCUMENTO DE EJEMPLO · ${e.nombre.toUpperCase()}</span>
            <span style="font-size:.65rem;background:#3D62F5;color:#fff;padding:2px 8px;border-radius:5px">DEMO</span>
          </div>
          <iframe src="${pdfFile}" style="flex:1;border:none;width:100%;min-height:400px" title="Ejemplo: ${e.nombre}"></iframe>
        </div>

        <!-- derecha: tips y notas -->
        <div style="width:330px;flex-shrink:0;overflow-y:auto;padding:16px 18px;background:#fff">

          <!-- qué debe incluir -->
          ${notasHtml?`<div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:10px;padding:11px 13px;margin-bottom:12px">
            <div style="font-size:.78rem;font-weight:700;color:#15803d;margin-bottom:7px">✅ Qué debe incluir</div>
            ${notasHtml}
          </div>`:''}

          <!-- tip ACREDITTIA -->
          <div style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:10px;padding:11px 13px;margin-bottom:4px">
            <div style="font-size:.76rem;font-weight:700;color:#92400e;margin-bottom:5px">💡 Recomendación ACREDITTIA</div>
            <div style="font-size:.76rem;color:#78350f;line-height:1.5">${e.tip}</div>
          </div>

          ${labsHtml}
          ${talleresHtml}

          <button class="btn-primary" style="color:#fff;width:100%;margin-top:16px;padding:10px" onclick="closeModal()">Entendido →</button>
        </div>

      </div>
    </div>
  </div>`;
  $('#modalroot').innerHTML=html;
}


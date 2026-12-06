function viewCats(){
  const p=nav.proj, f=p.faenaObj;
  const dc=contratoDocCounts(p.id);
  const pct=dc.tot?Math.round(dc.ok/dc.tot*100):0;
  const cs=contratoStats(p.id);
  const vigente=pct>=70;

  // Tema visual del contrato — heredado de los colores de marca del mandante, así cada
  // contrato se siente distinto según a quién le estás acreditando (AMSA azul, Lundin ámbar,
  // Codelco rojo, Energía celeste, etc).
  const theme = mandanteTheme(f);

  const TABS=[['resumen','Resumen'],['documentos','Documentos'],['empresa','🏢 Empresa'],['personal','Personal'],['equipos','Vehículos / Equipos'],['licenciainterna','🪪 Licencia Interna'],['alertasIA','Alertas IA'],['requisitosc','📐 Requisitos'],['historial','Historial']];
  const tabsHtml=`<div style="display:flex;gap:0;border-bottom:2px solid var(--linea);margin-bottom:22px;background:#fff;border-radius:16px 16px 0 0;overflow:hidden;border:1px solid var(--linea)">
    ${TABS.map(t=>`<div style="padding:13px 20px;font-size:.83rem;font-weight:600;cursor:pointer;border-bottom:3px solid ${projTab===t[0]?theme.ph:'transparent'};color:${projTab===t[0]?theme.ph:'var(--gris)'};white-space:nowrap;background:#fff;transition:.15s" onclick="setProjTab('${t[0]}')">${t[1]}</div>`).join('')}
  </div>`;

  const ctNum=ctNumero(p.id);
  return `<div style="max-width:1200px">
    <!-- breadcrumb -->
    <div style="display:flex;align-items:center;gap:6px;font-size:.8rem;color:var(--gris);margin-bottom:16px">
      <span class="linkbtn" onclick="navTo('contratos')" style="font-size:.8rem">Contratos</span>
      <span>›</span><span class="linkbtn" onclick="navTo('contratos')" style="font-size:.8rem">Detalle del contrato</span>
    </div>
    <!-- AMBIENTE DEL MANDANTE — fondo/textura con los colores de marca de ${f.emp} -->
    <div style="position:relative;overflow:hidden;background:linear-gradient(135deg,${theme.bg} 0%,#fff 62%);border:1px solid ${theme.ph}30;border-top:4px solid ${theme.ph};border-radius:18px;padding:20px 24px 18px;margin-bottom:22px">
      <div style="position:absolute;top:-70px;right:-50px;width:230px;height:230px;border-radius:50%;background:${theme.ph};opacity:.12;pointer-events:none"></div>
      <div style="position:absolute;bottom:-90px;right:110px;width:170px;height:170px;border-radius:50%;background:${theme.ph};opacity:.08;pointer-events:none"></div>
      <!-- header row -->
      <div style="position:relative;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px">
        <div style="display:flex;align-items:center;gap:14px">
          <h2 style="color:#0F172A;font-size:1.45rem;margin:0">Contrato ${ctNum}</h2>
          <span class="chip ${vigente?'activo':'por-vencer'}" style="font-size:.78rem">${vigente?'Vigente':'En evaluación'}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <button class="btn-outline" onclick="toast('Descargando reporte — demo')"><span style="font-size:.9rem">↓</span> Descargar reporte</button>
          <button class="btn-primary" style="background:${theme.ph}" onclick="toast('Editar contrato — demo')">✎ Editar contrato</button>
          <button class="btn-outline" style="padding:9px 10px">⋮</button>
        </div>
      </div>
      <!-- mandante logo + faena -->
      <div style="position:relative;display:flex;align-items:center;gap:12px">
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:6px 12px;display:flex;align-items:center;height:40px;box-shadow:0 2px 8px rgba(0,0,0,.04)">
          <img src="${f.logo||'assets/brand/logo_amsa.png'}" style="max-height:26px;max-width:110px;object-fit:contain" onerror="this.style.display='none';this.insertAdjacentHTML('afterend','<span style=&quot;font-size:.78rem;font-weight:700;color:${theme.tx}&quot;>${f.emp}</span>')">
        </div>
        <span style="color:${theme.tx};font-size:.88rem;font-weight:600">${f.n} · ${f.emp}</span>
      </div>
    </div>
    <!-- platforms -->
    ${platformCards(p)}
    <!-- tabs -->
    ${tabsHtml}
    <!-- tab content -->
    <div>${projTabContent(p,f)}</div>
    <!-- bottom back link -->
    <div style="margin-top:28px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--dline);padding-top:16px">
      <span class="linkbtn" style="font-size:.82rem" onclick="navTo('contratos')">← Volver al listado de contratos</span>
      <span style="font-size:.75rem;color:var(--dmut)">Creado el 01/01/2024 por ${currentCompanyName||'Administrador'}</span>
    </div>
  </div>`;
}

function projTabContent(p,f){
  if(projTab==='personal') return projTabPersonal(p);
  if(projTab==='equipos') return projTabEquipos(p);
  if(projTab==='documentos') return projTabDocumentos(p);
  if(projTab==='requisitosc') return projTabRequisitosContrato(p);
  if(projTab==='alertasIA') return projTabAlertasIA(p);
  if(projTab==='historial') return projTabHistorial(p);
  if(projTab==='empresa') return projTabEmpresa(p);
  if(projTab==='licenciainterna') return projTabLicenciaInterna(p);
  // RESUMEN (default)
  return projTabResumen(p,f);
}

function projTabEmpresa(p){
  const docs=getEmpresaDocs(p.id);
  const okN=docs.filter(d=>docStatus(d)==='ok').length;
  const pct=Math.round(okN/docs.length*100);
  let lines='';
  docs.forEach(d=>{const ds=docStatus(d);
    if(ds==='venc') lines+=`<div class="line crit"><span class="i">⛔</span><div><b>${d.t}</b> venció el ${fmt(d.vence)}. Renueva el documento.</div></div>`;
    else if(ds==='porvenc') lines+=`<div class="line warn"><span class="i">⏰</span><div><b>${d.t}</b> vence en ${diasPara(d.vence)} días (${fmt(d.vence)}).</div></div>`;
  });
  const faltan=docs.filter(d=>docStatus(d)==='falta'&&d.o);
  if(faltan.length) lines+=`<div class="line"><span class="i">📋</span><div>Faltan <b>${faltan.length} documentos obligatorios</b>: ${faltan.map(d=>d.t).join(', ')}.</div></div>`;
  if(!lines) lines=`<div class="line good"><span class="i">✅</span><div>La documentación de empresa está al día. Contrato en condiciones de acreditar.</div></div>`;
  const barColor=pct>=80?'#16a34a':pct>=50?'#d97706':'#dc2626';
  return `<div style="max-width:900px">
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px">
      <div style="width:56px;height:56px;background:#dbeafe;border-radius:14px;display:grid;place-items:center;font-size:1.5rem">🏢</div>
      <div style="flex:1">
        <h3 style="font-size:1rem;color:#1E293B;margin:0 0 4px">Acreditación de Empresa — ${p.nombre}</h3>
        <div style="font-size:.82rem;color:#64748b">Tiex SpA · ${p.faenaObj.n} · ${p.faenaObj.emp}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:1.6rem;font-weight:900;color:${barColor}">${pct}%</div>
        <div style="font-size:.75rem;color:#64748b">${okN} de ${docs.length} al día</div>
      </div>
    </div>
    <div style="height:6px;background:#e2e8f0;border-radius:4px;margin-bottom:20px"><div style="width:${pct}%;height:100%;background:${barColor};border-radius:4px"></div></div>
    <div class="ai" style="margin-bottom:20px">
      <div class="aih"><div class="ab">IA</div><div><b>Diagnóstico de acreditación de empresa</b><small>Revisado contra el estándar ${p.faenaObj.n}</small></div></div>
      ${lines}
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <h3 style="font-size:.95rem;color:#1E293B">Documentos requeridos (${docs.length})</h3>
      <span style="font-size:.78rem;color:#64748b">${docs.filter(r=>r.o).length} obligatorios · ${docs.filter(r=>!r.o).length} opcionales</span>
    </div>
    ${docs.map((d,i)=>docRowEmpresa(p.id,d,i)).join('')}
  </div>`;
}

/* =========================================================
   LICENCIA INTERNA DE MINA (LIM) — tab EMSIPOR
   ========================================================= */

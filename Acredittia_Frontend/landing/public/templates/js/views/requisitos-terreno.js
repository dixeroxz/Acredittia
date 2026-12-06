/* =================== REQUISITOS EN TERRENO (Reglamento de Tránsito MLP v.16) =================== */
const REQ_TERRENO_CONDUCTOR=[
  {ico:'🪪', t:'AIC vigente (tipo según zona)',        desc:'Autorización de Ingreso de Conductor activa y vigente. El tipo determina la zona de acceso: General (hasta garita mina), Mina (rajo y túneles), Escolta, o Carga Esporádica.', nivel:'critico'},
  {ico:'📱', t:'Código QR al inicio de turno',         desc:'Escanear código QR en punto de control al inicio de cada turno. Obligatorio antes de operar cualquier equipo liviano dentro de la faena.', nivel:'critico'},
  {ico:'⏱',  t:'Máximo 12 horas continuas de conducción', desc:'El conductor no puede superar 12 horas continuas al volante. Superado este límite debe hacer pausa obligatoria antes de continuar.', nivel:'critico'},
  {ico:'🍺', t:'Control de fatiga y alcoholemia negativo', desc:'Declaración de estado de alerta y resultado negativo en alcohotest antes del turno. Valor cero tolerancia: 0,00 g/L.', nivel:'critico'},
  {ico:'📅', t:'Antigüedad de licencia ≥ 3 años',       desc:'El conductor debe tener mínimo 3 años de antigüedad en la clase de licencia correspondiente al tipo de vehículo que opera.', nivel:'importante'},
  {ico:'📋', t:'Sin infracciones graves vigentes',       desc:'No debe registrar 2 o más infracciones gravísimas ni 3 o más infracciones graves en los últimos 12 meses (según Hoja de Vida del Conductor).', nivel:'importante'},
  {ico:'🪖', t:'EPP obligatorio en operación',           desc:'Casco, chaleco reflectante, zapatos de seguridad y cinturón de seguridad de 3 puntas en todo momento dentro de la faena.', nivel:'importante'},
];

const REQ_TERRENO_EQUIPO=[
  {ico:'🏷',  t:'Sello IVM vigente y color correcto',   desc:'El Informe de Verificación Mecánica debe estar vigente. Color del sello indica zona habilitada: Verde = Mina, Amarillo = Chacay, Rojo = Puerto Punta Chungo.', nivel:'critico'},
  {ico:'📡', t:'GPS activo + integrado Multiplataforma MLP', desc:'El equipo debe tener GPS activo y conectado a la plataforma Multiplataforma MLP. Proveedores homologados: Wisetrack, MiFlota GPS, SafeTrack Systems.', nivel:'critico'},
  {ico:'✅', t:'Checklist diario pre-turno completado',  desc:'Registro físico o digital del checklist de pre-turno antes de iniciar operación. Incluye verificación de frenos, neumáticos, luces, fluidos y sistemas de seguridad.', nivel:'critico'},
  {ico:'🛞', t:'Cuñas (mínimo 2 operativas)',            desc:'El vehículo debe portar mínimo 2 cuñas de estacionamiento en buen estado. Obligatorio tenerlas disponibles durante toda la jornada.', nivel:'critico'},
  {ico:'🔲', t:'Láminas de seguridad adheridas',         desc:'Láminas de protección: 4 micrones en parabrisas y 7 micrones en vidrios laterales. Homologadas y en buen estado, sin burbujas ni cortes.', nivel:'importante'},
  {ico:'🔔', t:'Alarma marcha atrás + cámara de retroceso', desc:'Alarma sonora de marcha atrás y cámara de retroceso funcionando. Ambos sistemas obligatorios para todos los vehículos que operen en zona mina.', nivel:'importante'},
  {ico:'🔩', t:'Señalizador de torque en ruedas',        desc:'Sistema de indicador de torque (señalizador de apriete de pernos) instalado y visible en todas las ruedas. Conducir sin señalizador es infracción grave.', nivel:'importante'},
  {ico:'🛡',  t:'ABS + ESP + Airbag / SRS operativos',   desc:'Sistemas de seguridad activa (ABS, control de estabilidad ESP) y pasiva (airbag/SRS) en correcto funcionamiento. Sin excepciones para vehículos livianos.', nivel:'importante'},
  {ico:'💡', t:'Luces encendidas en todo momento',        desc:'Vehículos deben circular con luces bajas encendidas las 24 horas, incluso en horario diurno. Norma permanente dentro de la faena.', nivel:'importante'},
  {ico:'🏢', t:'Logos corporativos visibles',             desc:'El vehículo debe tener identificación corporativa (logos de empresa contratista) visible en puertas delanteras y parte trasera conforme al estándar MLP.', nivel:'informativo'},
  {ico:'🔧', t:'Mantención al día (taller calificado)',   desc:'Las mantenciones deben anticiparse al 50% del kilometraje indicado por el fabricante. Solo talleres calificados "A" por MLP. Buses >8 años y camiones de carga peligrosa >7 años requieren certificado de operatividad anual.', nivel:'informativo'},
];

const NIVEL_COLOR={critico:{bg:'#fee2e2',c:'#b91c1c',lbl:'Crítico'},importante:{bg:'#fef3c7',c:'#b45309',lbl:'Importante'},informativo:{bg:'#dbeafe',c:'#1d4ed8',lbl:'Informativo'}};

const EMSIPOR_REQ=[
  {t:'Solicitud AIC Mina',          plat:'SIGA',         platC:'#16a34a', platBg:'#dcfce7', tip:'Formulario de Autorización de Ingreso de Conductor. Se ingresa directamente en SIGA por el área de Acreditación.'},
  {t:'Fotografía Trabajador',        plat:'SIGA',         platC:'#16a34a', platBg:'#dcfce7', tip:'Foto tipo carnet reciente, fondo blanco, en formato JPG o PNG. Mínimo 300x300 px. Se adjunta en el perfil SIGA del trabajador.'},
  {t:'Licencia Municipal de Conducir',plat:'DIRECTIC',    platC:'#9a3412', platBg:'#ffedd5', tip:'Clase B, C1 o D según vehículo. Se sube escaneada en alta resolución (200+ DPI) al portal DIRECTIC de Antofagasta Minerals.'},
  {t:'Hoja de Vida del Conductor',   plat:'DIRECTIC',    platC:'#9a3412', platBg:'#ffedd5', tip:'Emitida por el Servicio de Registro Civil (SRCEI). Vigencia máxima 60 días desde emisión. Subir al portal DIRECTIC.'},
  {t:'Psicosensométrico Riguroso',   plat:'SIGA',         platC:'#16a34a', platBg:'#dcfce7', tip:'Centro autorizado Sernageomin. Incluye prueba de reflejos, visión periférica y psicomotricidad. Vigencia 2 años. Adjuntar en SIGA.'},
  {t:'Curso Manejo Defensivo y Alta Montaña', plat:'Academia MLP', platC:'#1d4ed8', platBg:'#dbeafe', tip:'Aprobación mínima 80%. El certificado se valida automáticamente si el curso fue tomado en Academia MLP.'},
  {t:'Examen Práctico Mina',         plat:'EMSIPOR',     platC:'#6d28d9', platBg:'#ede9fe', tip:'Evaluación de manejo en circuito minero y normas de tránsito interior. Puntaje mínimo 75/100. Resultado se registra directo en EMSIPOR.'},
  {t:'Anexo Faena',                  plat:'SIGA',         platC:'#16a34a', platBg:'#dcfce7', tip:'Documento de adhesión a las normas específicas de la faena Los Pelambres. Firmado por trabajador y representante legal.'},
  {t:'Anexo Mina',                   plat:'EMSIPOR',     platC:'#6d28d9', platBg:'#ede9fe', tip:'Documento que acredita el conocimiento de las normas de tránsito y señalética interior de la mina. Se envía en EMSIPOR post-examen.'},
];

/* Alertas ficticias que la IA puede detectar (se selecciona subset aleatorio) */
const IA_ALERTAS=[
  {nivel:'error',   msg:'Documento ilegible: sector inferior derecho borroso (resolución <72 DPI).'},
  {nivel:'error',   msg:'Firma del trabajador no encontrada en el documento.'},
  {nivel:'error',   msg:'Fecha de vencimiento ausente o ilegible.'},
  {nivel:'error',   msg:'RUT del trabajador no coincide con el registrado en el sistema.'},
  {nivel:'error',   msg:'Sello del organismo emisor no reconocido.'},
  {nivel:'warn',    msg:'La fecha de emisión está próxima a superar el límite de 60 días permitido.'},
  {nivel:'warn',    msg:'Nombre del trabajador difiere en un campo: "Pérez" vs "Perez" (sin tilde). Verificar.'},
  {nivel:'warn',    msg:'Formato de archivo no óptimo (.jpg en vez de .pdf). Se recomienda usar PDF para mayor fidelidad.'},
  {nivel:'warn',    msg:'Foto con fondo de color — el estándar SIGA exige fondo blanco.'},
  {nivel:'warn',    msg:'Clase de licencia "B" podría ser insuficiente para el equipo asignado. Verificar con supervisor.'},
  {nivel:'info',    msg:'Documento reconocido correctamente. Todos los campos validados por IA.'},
  {nivel:'info',    msg:'Código de barras y QR detectados y verificados contra base de datos SRCEI.'},
  {nivel:'info',    msg:'Resolución de imagen adecuada (240 DPI). No se detectan alteraciones.'},
];

/* Estado simulado para la demo (en memoria) */
if(!window._limaState) window._limaState={};

function getLimaState(pid){
  if(!window._limaState[pid]) window._limaState[pid]=Array(EMSIPOR_REQ.length).fill(null).map(()=>({estado:'pendiente',archivo:null,alertas:[]}));
  return window._limaState[pid];
}

function projTabLicenciaInterna(p){
  const conductores=rosterFor('personal',p.id).filter(s=>s.esConductor);
  const lState=getLimaState(p.id);
  const okN=lState.filter(r=>r.estado==='ok').length;
  const pct=Math.round(okN/EMSIPOR_REQ.length*100);
  const barColor=pct>=80?'#16a34a':pct>=50?'#d97706':'#dc2626';

  /* tabla de conductores */
  const condRows=conductores.map(c=>{
    const li=c.licencia_interna||{};
    const limEst=li.estado||'pendiente';
    const limChip=limEst==='vigente'?'<span style="background:#dcfce7;color:#16a34a;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">✓ Vigente</span>':
      limEst==='por_vencer'?'<span style="background:#fef9c3;color:#854d0e;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">⏰ Por vencer</span>':
      '<span style="background:#fee2e2;color:#b91c1c;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">⏳ Pendiente</span>';
    const emsiEst=li.emsipor||'pendiente';
    const emsiChip=emsiEst==='aprobado'?'<span style="background:#ede9fe;color:#6d28d9;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">✓ Aprobado</span>':
      '<span style="background:#f1f5f9;color:#64748b;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">Pendiente</span>';
    const ini=c.nombre.split(' ').slice(0,2).map(w=>w[0]).join('');
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:10px">
        <div style="width:36px;height:36px;border-radius:50%;background:${c.color||'#dbeafe'};display:grid;place-items:center;font-size:.78rem;font-weight:700;color:#1e3a8a">${ini}</div>
        <div><div style="font-size:.83rem;font-weight:600;color:#1E293B">${c.nombre}</div><div style="font-size:.72rem;color:#64748b">${c.cargo}</div></div>
      </div></td>
      <td style="font-size:.8rem;color:#1E293B">${li.num||'—'}</td>
      <td>${limChip}</td>
      <td style="font-size:.78rem;color:#64748b">${li.vence||'—'}</td>
      <td>${emsiChip}</td>
      <td><button class="btn-outline" style="font-size:.72rem;padding:4px 10px" onclick="toast('Ver detalle ${c.nombre.split(' ')[0]}')">Ver detalle</button></td>
    </tr>`;
  }).join('');

  /* filas de requisitos */
  const reqRows=EMSIPOR_REQ.map((r,i)=>{
    const st=lState[i];
    const chipC=st.estado==='ok'?'#dcfce7':st.estado==='alerta'?'#fee2e2':st.estado==='analizando'?'#dbeafe':'#f1f5f9';
    const chipTC=st.estado==='ok'?'#16a34a':st.estado==='alerta'?'#b91c1c':st.estado==='analizando'?'#1d4ed8':'#64748b';
    const chipT=st.estado==='ok'?'✓ Cargado':st.estado==='alerta'?'⚠ Con alertas':st.estado==='analizando'?'🔄 Analizando...':'Pendiente';
    const alertasBadge=st.alertas.length?`<span style="background:#fee2e2;color:#b91c1c;font-size:.65rem;font-weight:700;padding:2px 7px;border-radius:8px;margin-left:6px">${st.alertas.filter(a=>a.nivel==='error').length} error(es)</span>`:'';
    const alertasPanel=st.estado==='analizando'?
      `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:#eff6ff;border-radius:10px;border:1px solid #bfdbfe;margin-top:8px">
        <div style="width:18px;height:18px;border:2px solid #3D62F5;border-top-color:transparent;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0"></div>
        <div><div style="font-size:.8rem;font-weight:600;color:#1d4ed8">IA analizando documento…</div>
        <div style="font-size:.72rem;color:#3d62f5">Verificando legibilidad, datos requeridos y estándar Los Pelambres</div></div>
      </div>`:
    st.alertas.length?`<div id="lim-alerta-${i}" style="margin-top:8px;border-radius:10px;overflow:hidden;border:1px solid #e2e8f0">${st.alertas.map(a=>`<div style="display:flex;align-items:flex-start;gap:8px;padding:8px 12px;border-bottom:1px solid #f1f5f9;background:${a.nivel==='error'?'#fff5f5':a.nivel==='warn'?'#fffbeb':'#f0fdf4'}">
      <span style="font-size:.85rem;margin-top:1px">${a.nivel==='error'?'🔴':a.nivel==='warn'?'⚠️':'✅'}</span>
      <div style="font-size:.78rem;color:${a.nivel==='error'?'#b91c1c':a.nivel==='warn'?'#92400e':'#15803d'}">${a.msg}</div>
    </div>`).join('')}</div>`:
    (st.estado==='ok'?`<div style="font-size:.75rem;color:#16a34a;margin-top:6px">✓ IA no detectó problemas — ${st.archivo}</div>`:
    `<div style="font-size:.72rem;color:#94a3b8;margin-top:4px;font-style:italic">Sube el documento para que la IA lo analice automáticamente.</div>`);

    return `<div style="border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin-bottom:10px;background:#fff;transition:.15s" id="limrow-${i}">
      <div style="display:flex;align-items:flex-start;gap:12px">
        <div style="width:32px;height:32px;border-radius:8px;background:${chipC};display:grid;place-items:center;font-size:.85rem;flex-shrink:0;margin-top:1px">${st.estado==='ok'?'✓':String(i+1)}</div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:4px">
            <span style="font-size:.88rem;font-weight:600;color:#1E293B">${r.t}</span>
            <span style="background:${r.platBg};color:${r.platC};font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">${r.plat}</span>
            <span style="background:${chipC};color:${chipTC};font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">${chipT}</span>
            ${alertasBadge}
          </div>
          <div style="font-size:.76rem;color:#64748b;margin-bottom:8px">${r.tip}</div>
          ${alertasPanel}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end;flex-shrink:0">
          ${st.estado!=='analizando'?`<label style="background:#3D62F5;color:#fff;font-size:.75rem;font-weight:600;padding:6px 14px;border-radius:8px;cursor:pointer;white-space:nowrap">
            📎 Cargar
            <input type="file" style="display:none" accept=".pdf,.jpg,.jpeg,.png" onchange="limaUpload('${p.id}',${i},this)">
          </label>`:'<div style="font-size:.72rem;color:#3d62f5;font-weight:600;padding:6px 10px">⏳ Analizando…</div>'}
          <button style="background:#f8fafc;color:#3D62F5;font-size:.72rem;font-weight:600;padding:5px 12px;border-radius:8px;border:1px solid #dbeafe;cursor:pointer;white-space:nowrap" onclick="openExample('${r.ej||'contrato'}')">📄 Ver ejemplo</button>
          ${st.estado!=='pendiente'&&st.estado!=='analizando'?`<button style="background:#f1f5f9;color:#64748b;font-size:.72rem;font-weight:600;padding:5px 12px;border-radius:8px;border:none;cursor:pointer" onclick="limaReset('${p.id}',${i})">Quitar</button>`:''}
        </div>
      </div>
    </div>`;
  }).join('');

  return `<div style="max-width:960px">
    <!-- header -->
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px">
      <div style="width:56px;height:56px;background:#ede9fe;border-radius:14px;display:grid;place-items:center;font-size:1.5rem">🪪</div>
      <div style="flex:1">
        <h3 style="font-size:1rem;color:#1E293B;margin:0 0 4px">Licencia Interna de Mina (LIM)</h3>
        <div style="font-size:.82rem;color:#64748b">Tramitada vía EMSIPOR · Aplica a ${conductores.length} conductores del contrato · ${p.faenaObj.n}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:1.6rem;font-weight:900;color:${barColor}">${pct}%</div>
        <div style="font-size:.75rem;color:#64748b">${okN} de ${EMSIPOR_REQ.length} docs</div>
      </div>
    </div>
    <div style="height:6px;background:#e2e8f0;border-radius:4px;margin-bottom:24px"><div style="width:${pct}%;height:100%;background:${barColor};border-radius:4px;transition:.4s"></div></div>

    <!-- conductores -->
    <div style="margin-bottom:24px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
        <h3 style="font-size:.92rem;color:#1E293B">Conductores habilitados para LIM (${conductores.length})</h3>
        <span style="font-size:.75rem;color:#64748b">${conductores.filter(c=>(c.licencia_interna||{}).estado==='vigente').length} con LIM vigente</span>
      </div>
      <div class="vtable-wrap">
        <table class="vtable">
          <thead><tr><th>Conductor</th><th>N° LIM</th><th>Estado LIM</th><th>Vencimiento</th><th>EMSIPOR</th><th></th></tr></thead>
          <tbody>${condRows}</tbody>
        </table>
      </div>
    </div>

    <!-- requisitos docs -->
    <div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
        <h3 style="font-size:.92rem;color:#1E293B">Documentos requeridos por EMSIPOR (${EMSIPOR_REQ.length})</h3>
        <div style="display:flex;gap:6px">
          <span style="background:#dcfce7;color:#16a34a;font-size:.7rem;font-weight:700;padding:3px 9px;border-radius:8px">SIGA</span>
          <span style="background:#ffedd5;color:#9a3412;font-size:.7rem;font-weight:700;padding:3px 9px;border-radius:8px">DIRECTIC</span>
          <span style="background:#dbeafe;color:#1d4ed8;font-size:.7rem;font-weight:700;padding:3px 9px;border-radius:8px">Academia MLP</span>
          <span style="background:#ede9fe;color:#6d28d9;font-size:.7rem;font-weight:700;padding:3px 9px;border-radius:8px">EMSIPOR</span>
        </div>
      </div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:6px 12px;margin-bottom:14px;display:flex;align-items:center;gap:10px">
        <span style="font-size:1rem">🤖</span>
        <span style="font-size:.78rem;color:#475569">Al subir cada documento, la <b>IA de ACREDITTIA</b> lo analiza automáticamente: detecta problemas de legibilidad, datos faltantes, estándares de faena no cumplidos y otros problemas antes de enviarlo a la plataforma.</span>
      </div>
      ${reqRows}
    </div>
  </div>`;
}

/* ---- acciones LIM (demo) ---- */
function limaUpload(pid, idx, inp){
  if(!inp.files.length) return;
  const fname=inp.files[0].name;
  const st=getLimaState(pid)[idx];
  st.archivo=fname;
  st.estado='analizando';
  reRender();
  /* simular análisis IA (~1.8 s) */
  setTimeout(()=>{
    const req=EMSIPOR_REQ[idx];
    /* construir resultado ficticio según doc */
    const pool=[...IA_ALERTAS];
    const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
    shuffle(pool);
    /* probabilidad de alertas: 40% sin problemas, 60% con 1-3 alertas */
    const sinProblemas=Math.random()<0.40;
    let alertas;
    if(sinProblemas){
      alertas=[{nivel:'info',msg:'Documento reconocido correctamente. Todos los campos validados por IA.'}];
      st.estado='ok';
    } else {
      const nErr=Math.floor(Math.random()*2); /* 0-1 errores */
      const nWarn=Math.floor(Math.random()*2)+1; /* 1-2 warnings */
      alertas=[
        ...pool.filter(a=>a.nivel==='error').slice(0,nErr),
        ...pool.filter(a=>a.nivel==='warn').slice(0,nWarn)
      ];
      if(!alertas.length) alertas=[pool.find(a=>a.nivel==='warn')];
      st.estado=nErr>0?'alerta':'ok';
    }
    st.alertas=alertas;
    reRender();
    const haErr=alertas.some(a=>a.nivel==='error');
    toast(haErr?'⚠ IA detectó problemas en el documento':'✓ Documento analizado sin problemas graves');
  }, 1800);
}

function limaReset(pid, idx){
  const st=getLimaState(pid)[idx];
  st.estado='pendiente'; st.archivo=null; st.alertas=[];
  reRender();
}

function projTabResumen(p,f){
  const dc=contratoDocCounts(p.id);
  const roster=rosterContrato(p.id);
  const pers=roster.filter(s=>s.cat==='personal'); const eqs=roster.filter(s=>s.cat==='equipo');
  const pct=dc.tot?Math.round(dc.ok/dc.tot*100):0;
  const reqAsoc=28; const reqOk=Math.round(reqAsoc*pct/100); const reqProg=Math.round(reqAsoc*0.18); const reqNo=reqAsoc-reqOk-reqProg;
  const crit=[];
  roster.forEach(s=>s.docs.forEach(d=>{const ds=docStatus(d);if(ds==='venc'||ds==='porvenc')crit.push({s,d,ds,ct:p});}));
  crit.sort((a,b)=>(a.d.vence||'9999')>(b.d.vence||'9999')?1:-1);

  const vigDias=Math.floor(Math.random()*200)+50; const vigTotal=365;
  return `<div style="display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:16px;margin-bottom:20px">
    <!-- info del contrato -->
    <div class="dpanel" style="padding:20px">
      <h3 style="font-size:.88rem;margin-bottom:14px">Información del contrato</h3>
      <div style="display:grid;gap:10px">
        <div><div style="font-size:.72rem;color:#64748b">N° de contrato</div><div style="font-size:.83rem;font-weight:600;color:#1E293B">${ctNumero(p.id)}</div></div>
        <div><span class="chip activo" style="font-size:.7rem">Vigente</span></div>
        <div><div style="font-size:.72rem;color:#64748b">Empresa</div><div style="font-size:.83rem;color:#1E293B">${currentCompanyName||'Mi empresa'}</div></div>
        <div><div style="font-size:.72rem;color:#64748b">Faena principal</div><div style="font-size:.83rem;font-weight:600;color:#1E293B">${f.n}</div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px">
          <div><div style="font-size:.72rem;color:#64748b">Fecha de inicio</div><div style="font-size:.8rem;color:#1E293B">01/01/2026</div></div>
          <div><div style="font-size:.72rem;color:#64748b">Fecha de término</div><div style="font-size:.8rem;color:#1E293B">31/12/2027</div></div>
          <div><div style="font-size:.72rem;color:#64748b">Duración total</div><div style="font-size:.8rem;color:#1E293B">24 meses</div></div>
          <div><div style="font-size:.72rem;color:#64748b">Renovación automática</div><div style="font-size:.8rem;color:#1E293B">No</div></div>
        </div>
      </div>
    </div>
    <!-- vigencia -->
    <div class="dpanel" style="padding:20px">
      <h3 style="font-size:.88rem;margin-bottom:14px">Vigencia del contrato</h3>
      <div style="font-size:.75rem;color:#64748b;margin-bottom:8px;text-align:right">${vigTotal-vigDias} días restantes</div>
      <div style="height:8px;background:#e2e8f0;border-radius:8px;overflow:hidden;margin-bottom:10px">
        <div style="height:100%;width:${Math.round(vigDias/vigTotal*100)}%;background:var(--cyan);border-radius:8px"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:.72rem;color:#64748b;margin-bottom:18px">
        <span>01/01/2026</span><span>31/12/2027</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div style="background:#f1f5f9;border-radius:10px;padding:12px">
          <div style="font-size:.72rem;color:#64748b">Días transcurridos</div>
          <div style="font-size:1.1rem;font-weight:800;color:#1E293B">${vigDias} días <span style="font-size:.75rem;color:#64748b">(${Math.round(vigDias/vigTotal*100)}%)</span></div>
        </div>
        <div style="background:#f1f5f9;border-radius:10px;padding:12px">
          <div style="font-size:.72rem;color:#64748b;margin-bottom:4px">Próximo vencimiento relevante</div>
          ${crit.length>0?`<div style="font-size:.8rem;font-weight:600;color:#fbbf24">${crit[0].d.t}</div><div style="font-size:.72rem;color:var(--dmut)">${crit[0].d.vence||'—'}</div><span class="linkbtn" style="font-size:.72rem" onclick="setProjTab('alertasIA')">Ver todos →</span>`:'<div style="font-size:.82rem;color:#5fbf80">Sin vencimientos próximos</div>'}
        </div>
      </div>
    </div>
    <!-- usuarios totales en plataformas -->
    <div class="dpanel" style="padding:20px">
      <h3 style="font-size:.88rem;margin-bottom:14px">Usuarios totales en plataformas</h3>
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
        <div style="font-size:.9rem">👥</div>
        <div><div style="font-size:2rem;font-weight:900;color:#1E293B">${roster.length}</div><div style="font-size:.75rem;color:#64748b">usuarios</div></div>
      </div>
      <div style="font-size:.72rem;color:#64748b;margin-bottom:8px">Última sincronización <span class="linkbtn" style="font-size:.72rem">↺</span></div>
      <div style="font-size:.78rem;color:#1E293B;margin-bottom:4px">Hoy 09:15</div>
      <span class="linkbtn" style="font-size:.72rem" onclick="navTo('integraciones')">Ver detalle por plataforma →</span>
    </div>
  </div>

  <!-- second row -->
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px">
    <!-- documentos -->
    <div class="dpanel" style="padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <h3 style="font-size:.88rem">Documentos</h3>
        <span class="linkbtn" style="font-size:.75rem" onclick="setProjTab('documentos')">Ver todos →</span>
      </div>
      ${[['📁','Empresa',dc.fa+4,Math.max(0,dc.vc-1)],['👤','Personal',dc.ok+dc.pv,dc.pv],['🚛','Equipos / Vehículos',dc.vc+10,Math.ceil(dc.vc/2)]].map(([ic,lbl,total,venc])=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:10px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;margin-bottom:8px">
        <div style="display:flex;align-items:center;gap:8px"><span>${ic}</span><span style="font-size:.82rem;font-weight:600;color:#1E293B">${lbl}</span></div>
        <div style="text-align:right"><div style="font-size:.8rem;color:#64748b">${total} documentos</div>${venc>0?`<div style="font-size:.72rem;color:#ef4444;font-weight:600">${venc} vencidos</div>`:''}</div>
        <button class="btn-outline" style="font-size:.72rem;padding:4px 10px" onclick="setProjTab('documentos')">Ver</button>
      </div>`).join('')}
    </div>
    <!-- alertas IA -->
    <div class="dpanel" style="padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <h3 style="font-size:.88rem">Alertas IA</h3>
        <span style="background:#fee2e2;color:#b91c1c;font-size:.68rem;font-weight:700;padding:3px 8px;border-radius:8px">${crit.filter(x=>x.ds==='venc').length} alertas activas</span>
      </div>
      ${crit.slice(0,5).map(x=>{const v=x.ds==='venc'; return `<div style="display:flex;align-items:flex-start;gap:8px;margin-bottom:10px">
        <span style="margin-top:1px">${v?'🔴':'⚠️'}</span>
        <div style="flex:1"><div style="font-size:.8rem;font-weight:600;color:${v?'#fca5a5':'#fde68a'}">${v?'Vencimiento':'Documento por vencer'}: ${x.d.t}</div>
        <div style="font-size:.72rem;color:var(--dmut)">${x.s.nombre}</div></div>
        <span class="linkbtn" style="font-size:.72rem;white-space:nowrap" onclick="setProjTab('alertasIA')">Ver detalles</span>
      </div>`;}).join('')||'<div style="font-size:.82rem;color:#5fbf80">Sin alertas activas ✓</div>'}
    </div>
    <!-- resumen general -->
    <div class="dpanel" style="padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <h3 style="font-size:.88rem">Resumen general</h3>
        <span class="chip activo" style="font-size:.7rem">Cumplido</span>
      </div>
      ${[['Estado general del contrato','Cumplido','#16a34a'],['Requisitos asociados',''+reqAsoc,'#1E293B'],['Requisitos cumplidos',reqOk+' ('+pct+'%)','#16a34a'],['Requisitos en progreso',reqProg+' (18%)','#d97706'],['Requisitos no cumplidos',reqNo+' ('+Math.max(0,100-pct-18)+'%)','#dc2626'],['Documentos totales',''+dc.tot,'#1E293B'],['Documentos vencidos',''+dc.vc,'#dc2626'],['Personal acreditado',pers.length+' / '+pers.length+' ('+pct+'%)','#1E293B'],['Equipos operativos',eqs.length+' / '+eqs.length+' ('+pct+'%)','#1E293B']].map(([k,v,c])=>`<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #e2e8f0"><span style="font-size:.78rem;color:#64748b">${k}</span><span style="font-size:.78rem;font-weight:600;color:${c}">${v}</span></div>`).join('')}
    </div>
  </div>

  <!-- Requisitos en Terreno -->
  <div style="margin-top:20px">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
      <div style="width:34px;height:34px;background:#fef3c7;border-radius:10px;display:grid;place-items:center;font-size:1.05rem">🚧</div>
      <div>
        <h3 style="margin:0;font-size:.95rem;color:#1E293B">Requisitos en Terreno</h3>
        <div style="font-size:.75rem;color:#64748b">Condiciones operativas exigidas por el Reglamento de Tránsito MLP v.16 — aplicables dentro de la faena</div>
      </div>
      <span style="margin-left:auto;background:#f1f5f9;border:1px solid #e2e8f0;color:#64748b;font-size:.7rem;font-weight:700;padding:4px 10px;border-radius:8px">Solo lectura — no documentales</span>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <!-- Conductores -->
      <div class="dpanel" style="padding:18px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
          <span style="font-size:1.1rem">👤</span>
          <h4 style="margin:0;font-size:.87rem;color:#1E293B">Conductores</h4>
          <span style="margin-left:auto;background:#dcfce7;color:#166534;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">${REQ_TERRENO_CONDUCTOR.length} requisitos</span>
        </div>
        ${REQ_TERRENO_CONDUCTOR.map(r=>{
          const nv=NIVEL_COLOR[r.nivel];
          return `<div style="display:flex;gap:10px;padding:10px;border-radius:10px;background:#fafafa;border:1px solid #f1f5f9;margin-bottom:8px">
            <div style="width:32px;height:32px;background:${nv.bg};border-radius:8px;display:grid;place-items:center;font-size:1rem;flex-shrink:0">${r.ico}</div>
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px">
                <div style="font-size:.8rem;font-weight:700;color:#1E293B">${r.t}</div>
                <span style="background:${nv.bg};color:${nv.c};font-size:.62rem;font-weight:700;padding:1px 6px;border-radius:6px;flex-shrink:0">${nv.lbl}</span>
              </div>
              <div style="font-size:.73rem;color:#64748b;line-height:1.45">${r.desc}</div>
            </div>
          </div>`;
        }).join('')}
      </div>
      <!-- Vehículos / Equipos -->
      <div class="dpanel" style="padding:18px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
          <span style="font-size:1.1rem">🚛</span>
          <h4 style="margin:0;font-size:.87rem;color:#1E293B">Vehículos / Equipos</h4>
          <span style="margin-left:auto;background:#dbeafe;color:#1d4ed8;font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:8px">${REQ_TERRENO_EQUIPO.length} requisitos</span>
        </div>
        ${REQ_TERRENO_EQUIPO.map(r=>{
          const nv=NIVEL_COLOR[r.nivel];
          return `<div style="display:flex;gap:10px;padding:10px;border-radius:10px;background:#fafafa;border:1px solid #f1f5f9;margin-bottom:8px">
            <div style="width:32px;height:32px;background:${nv.bg};border-radius:8px;display:grid;place-items:center;font-size:1rem;flex-shrink:0">${r.ico}</div>
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px">
                <div style="font-size:.8rem;font-weight:700;color:#1E293B">${r.t}</div>
                <span style="background:${nv.bg};color:${nv.c};font-size:.62rem;font-weight:700;padding:1px 6px;border-radius:6px;flex-shrink:0">${nv.lbl}</span>
              </div>
              <div style="font-size:.73rem;color:#64748b;line-height:1.45">${r.desc}</div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>`;
}

function iaVerdictChip(v){
  if(!v||v.estado==='none') return '<span style="color:#94A3B8;font-size:.72rem">—</span>';
  if(v.estado==='analizando') return '<span class="chip por-iniciar" style="font-size:.68rem">🔄 Analizando IA…</span>';
  if(v.estado==='aprobado') return `<span class="chip activo" style="font-size:.68rem" title="${v.motivo||''}">✅ Aprobado IA</span>`;
  return `<span class="chip vencido" style="font-size:.68rem" title="${v.motivo||''}">⛔ Rechazado IA</span>`;
}

function quickIAUpload(inp){
  if(!inp.files.length) return;
  toast('🔄 IA analizando "'+inp.files[0].name+'"…');
  setTimeout(()=>{
    const ok=Math.random()<0.8;
    toast(ok?'✅ Documento aprobado automáticamente por IA':'⛔ IA rechazó el documento — requiere reemplazo');
  },1400);
}

function docUpload(pid, inp){
  if(!inp.files.length) return;
  const fname=inp.files[0].name;
  window._docUploads=window._docUploads||{};
  window._docUploads[pid]=window._docUploads[pid]||[];
  const entry={nombre:fname.replace(/\.[a-z0-9]+$/i,''),ambito:'Personal',plat:'<span style="font-size:.72rem;font-weight:900;font-style:italic;color:#2d6a4f">siga</span>',ia:{estado:'analizando'},subido:'Recién subido'};
  window._docUploads[pid].unshift(entry);
  reRender();
  toast('🔄 IA revisando el documento automáticamente…');
  setTimeout(()=>{
    const ok=Math.random()<0.8;
    entry.ia=ok
      ?{estado:'aprobado',motivo:'Vigencia, firma y datos del trabajador validados por IA.'}
      :{estado:'rechazado',motivo:'IA detectó un problema: revisa firma, vigencia o legibilidad.'};
    reRender();
    toast(ok?'✅ Documento aprobado automáticamente por IA':'⛔ IA rechazó el documento — requiere reemplazo');
  },1500);
}

function projTabDocumentos(p){
  const allDocs=rosterContrato(p.id).flatMap(s=>s.docs.map(d=>({...d,sujeto:s.nombre,cat:s.cat})));
  const empDocs=getEmpresaDocs(p.id);
  const total=allDocs.length+empDocs.length;
  const CATS_DOC=[['todos','Todos los documentos',total],['empresa','Empresa',empDocs.length],['personal','Personal',allDocs.filter(d=>d.cat==='personal').length],['equipo','Equipos / Vehículos',allDocs.filter(d=>d.cat==='equipo').length]];
  const PLATS=['siga','SIGA','webcontrol','WEBCONTROL','metacontratas','METACONTRATAS','workmate','WORKMATE'];
  const PLAT_CHIPS=['<span style="font-size:.72rem;font-weight:900;font-style:italic;color:#2d6a4f">siga</span>','<span style="font-size:.72rem;font-weight:900;color:#7c2d12">WC</span>','<span style="font-size:.72rem;font-weight:900;color:#581c87">MC</span>','<span style="font-size:.72rem;font-weight:900;color:#1e3a8a">WM</span>'];
  const randPlat=()=>PLAT_CHIPS[Math.floor(Math.random()*PLAT_CHIPS.length)];
  const combined=[...empDocs.map(d=>({...d,sujeto:'Empresa',ambito:'Empresa',plat:randPlat()})),...allDocs.map(d=>({...d,ambito:d.cat==='personal'?'Personal':'Equipos / Vehículos',plat:randPlat()}))];
  const uploads=(window._docUploads&&window._docUploads[p.id])||[];
  const uploadRows=uploads.map(u=>`<tr style="background:#F8FAFF">
      <td><div style="display:flex;align-items:center;gap:8px"><span style="font-size:1rem">📄</span><div><div style="font-size:.83rem;font-weight:600;color:var(--txt)">${u.nombre}</div><div class="sub">${u.subido}</div></div></div></td>
      <td style="font-size:.75rem;color:var(--gris)">—</td>
      <td><span class="chip activo" style="font-size:.65rem;background:#EEF2FF;color:#3730a3">${u.ambito}</span></td>
      <td><div style="width:44px;height:22px;background:#f0fdf4;border-radius:5px;display:grid;place-items:center">${u.plat}</div></td>
      <td>${iaVerdictChip(u.ia)}</td>
      <td style="font-size:.78rem;color:var(--gris)">—</td>
      <td style="font-size:.75rem;color:var(--gris)">Ahora<div class="sub">IA automática</div></td>
      <td><button class="btn-outline" style="font-size:.72rem;padding:4px 10px" onclick="toast('Ver documento')">Ver</button>&nbsp;<span class="act-ico">⋮</span></td>
    </tr>`).join('');
  const rows=combined.slice(0,10).map(d=>{
    const ds=docStatus(d); const chipC=ds==='ok'?'activo':ds==='porvenc'?'por-vencer':ds==='venc'?'vencido':'inactivo';
    const chipT=ds==='ok'?'Vigente':ds==='porvenc'?'Por vencer':ds==='venc'?'Vencido':'Pendiente';
    const iaAuto=ds==='falta'?{estado:'none'}:ds==='venc'?{estado:'rechazado',motivo:'Documento vencido — la IA lo marcó automáticamente al detectar la fecha.'}:{estado:'aprobado',motivo:'Validado automáticamente por IA al momento de la carga.'};
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:8px"><span style="font-size:1rem">📄</span><div><div style="font-size:.83rem;font-weight:600;color:var(--txt)">${d.t}</div><div class="sub">${d.sujeto}</div></div></div></td>
      <td style="font-size:.75rem;color:var(--gris)">COD-${Math.floor(Math.random()*9000+1000)}</td>
      <td><span class="chip activo" style="font-size:.65rem;background:#EEF2FF;color:#3730a3">${d.ambito}</span></td>
      <td><div style="width:44px;height:22px;background:#f0fdf4;border-radius:5px;display:grid;place-items:center">${d.plat}</div></td>
      <td>${iaVerdictChip(iaAuto)}</td>
      <td style="font-size:.78rem;color:${ds==='venc'?'#f87171':ds==='porvenc'?'#fbbf24':'var(--gris)'}">${d.vence?`<div style="font-weight:600">${d.vence}</div><div class="sub">${ds==='venc'?'Vencido':'en '+diasPara(d.vence)+' días'}</div>`:'—'}</td>
      <td style="font-size:.75rem;color:var(--gris)">Hoy<div class="sub">Sistema</div></td>
      <td><button class="btn-outline" style="font-size:.72rem;padding:4px 10px" onclick="toast('Ver documento')">Ver</button>&nbsp;<span class="act-ico">⋮</span></td>
    </tr>`;
  }).join('');
  return `<div style="display:grid;grid-template-columns:160px 1fr;gap:16px;align-items:start">
    <div style="background:#fff;border:1px solid var(--linea);border-radius:14px;overflow:hidden">
      <div style="padding:12px 14px;background:#fafafa;border-bottom:1px solid var(--linea);font-size:.75rem;font-weight:700;color:var(--gris);text-transform:uppercase">Categoría</div>
      ${CATS_DOC.map(([k,lbl,n])=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid var(--linea);cursor:pointer;font-size:.82rem;font-weight:600;color:var(--azul);transition:.1s" onclick="toast('Filtrar: ${lbl}')">${lbl}<span style="background:#EEF2FF;color:#3730a3;font-size:.68rem;font-weight:700;padding:2px 7px;border-radius:8px">${n}</span></div>`).join('')}
      <div style="padding:12px 14px;background:#F0FDF4;border-top:1px solid var(--linea)">
        <div style="font-size:.68rem;font-weight:700;color:#166534;text-transform:uppercase;margin-bottom:4px">🛡️ Vigía IA</div>
        <div style="font-size:.72rem;color:#15803d;line-height:1.4">Revisa cada documento al instante, apenas se sube. Sin cola de validación manual.</div>
      </div>
    </div>
    <div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
        <h3 style="color:#1E293B;font-size:.95rem">Documentos del contrato</h3>
        <div style="display:flex;gap:8px">
          <label class="btn-primary" style="font-size:.78rem;cursor:pointer;display:inline-flex;align-items:center;gap:6px">↑ Subir documento<input type="file" style="display:none" onchange="docUpload('${p.id}',this)"></label>
          <button class="btn-outline" style="font-size:.78rem">Acciones masivas ▾</button>
        </div>
      </div>
      <div class="view-filters" style="margin-bottom:12px">
        <input class="view-search" placeholder="Buscar por nombre, código..." style="max-width:280px;font-size:.82rem">
        <select class="view-select" style="font-size:.78rem"><option>Tipo de documento: Todos</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Categoría: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Plataforma: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Validación IA: Todas</option></select>
      </div>
      <div class="vtable-wrap">
        <table class="vtable">
          <thead><tr><th>Nombre del documento</th><th>Código / N°</th><th>Categoría</th><th>Plataforma</th><th>Validación IA</th><th>Vencimiento</th><th>Última actualización</th><th>Acciones</th></tr></thead>
          <tbody>${uploadRows}${rows}</tbody>
        </table>
        <div class="tfoot"><span>Mostrando 1 a ${Math.min(10,combined.length)+uploads.length} de ${combined.length+uploads.length} documentos</span><div style="display:flex;gap:4px;font-size:.8rem">← 1 2 3 ... →</div><span style="color:var(--azul)">10 por página ▾</span></div>
      </div>
    </div>
  </div>`;
}

function projTabPersonal(p){
  const list=rosterFor('personal',p.id);
  const acred=list.filter(s=>subjectStats(s).pct>=70).length;
  const porAcred=list.filter(s=>{const st=subjectStats(s);return st.porvenc>0&&st.venc===0;}).length;
  const venc=list.filter(s=>subjectStats(s).venc>0).length;
  const suspendidos=Math.max(0,list.length-acred-porAcred-venc);
  const PLAT_CHIPS=['<span style="font-size:.7rem;font-weight:900;font-style:italic;color:#2d6a4f">siga</span>','<span style="font-size:.7rem;font-weight:700;color:#7c2d12;background:#fff3e0;padding:1px 4px;border-radius:3px">WC</span>','<span style="font-size:.7rem;font-weight:700;color:#581c87;background:#f3e8ff;padding:1px 4px;border-radius:3px">MC</span>'];
  const rows=list.map(s=>{
    const st=subjectStats(s); const ds=st.venc>0?'vencido':st.porvenc>0?'por-vencer':'activo';
    const ini=s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('');
    const plts=PLAT_CHIPS.slice(0,1+Math.floor(Math.random()*2)).join('&nbsp;');
    const acred2=st.pct>=70?'Completa':st.pct>=40?'Incompleta':'Sin acreditar';
    const docVenc=s.docs.filter(d=>d.vence).sort((a,b)=>diasPara(a.vence)-diasPara(b.vence));
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:9px"><div style="width:32px;height:32px;border-radius:50%;background:${s.color};display:grid;place-items:center;font-size:.75rem;font-weight:700;color:#fff;flex-shrink:0">${ini}</div><div><div class="ct-link" style="font-size:.83rem" onclick="openSubject('${p.id}','personal','${s.id}')">${s.nombre}</div><div class="sub">${s.rut}</div></div></div></td>
      <td style="font-size:.8rem;color:var(--gris)">${s.rut}</td>
      <td style="font-size:.8rem">${s.cargo}</td>
      <td style="font-size:.8rem">${p.faenaObj.n}</td>
      <td>${plts}</td>
      <td><span class="chip ${ds}" style="font-size:.68rem">${ds==='activo'?'Acreditado':ds==='por-vencer'?'Por acreditar':'Vencido'}</span></td>
      <td><span class="chip ${st.pct>=70?'activo':st.pct>=40?'por-vencer':'vencido'}" style="font-size:.68rem;background:${st.pct>=70?'#f0fdf4':st.pct>=40?'#fef9c3':'#fef2f2'};color:${st.pct>=70?'#166534':st.pct>=40?'#854d0e':'#991b1b'}">${acred2}</span></td>
      <td style="font-size:.78rem;color:${st.venc>0?'#f87171':st.porvenc>0?'#fbbf24':'var(--gris)'}">${docVenc.length?docVenc[0].vence:'—'}</td>
      <td style="font-size:.72rem;color:var(--gris)">Hoy</td>
      <td><span class="ct-link" style="font-size:.8rem" onclick="openSubject('${p.id}','personal','${s.id}')">Ver perfil</span>&nbsp;<span class="act-ico">⋮</span></td>
    </tr>`;
  }).join('');
  return `<div style="display:grid;grid-template-columns:1fr 260px;gap:16px;align-items:start">
    <div>
      <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:14px;gap:12px">
        <div><h3 style="color:#1E293B;font-size:.95rem">Personal del contrato</h3><p style="font-size:.78rem;color:var(--dmut);margin:2px 0 0">Consulta y gestiona todo el personal asociado a este contrato.</p></div>
        <div style="display:flex;gap:8px;flex-shrink:0;align-items:center">
          ${viewToggleHtml('personal')}
          <button class="btn-primary" style="font-size:.78rem" onclick="openAdd('personal','${p.id}')">✨ Asignar con Sofía IA</button>
          <label class="btn-outline" style="font-size:.78rem;cursor:pointer">↑ Subir documento<input type="file" style="display:none" onchange="quickIAUpload(this)"></label>
        </div>
      </div>
      <div style="display:flex;gap:16px;margin-bottom:16px;flex-wrap:wrap">
        ${[['👥','Total personal',list.length,'personas','#64748B'],['✅','Acreditados',acred,Math.round(acred/list.length*100||0)+'% del total','#15803d'],['⏳','Por acreditar',porAcred,Math.round(porAcred/list.length*100||0)+'% del total','#b45309'],['⛔','Vencidos',venc,Math.round(venc/list.length*100||0)+'% del total','#b91c1c'],['⊖','Suspendidos',suspendidos,Math.round(suspendidos/list.length*100||0)+'% del total','#64748b']].map(([ic,lbl,n,sub,c])=>`<div style="background:#F8FAFC;border-radius:12px;padding:12px 16px;display:flex;align-items:center;gap:10px;border:1px solid var(--dline)"><span style="font-size:1.1rem">${ic}</span><div><div style="font-size:.72rem;color:var(--dmut)">${lbl}</div><div style="font-size:1.3rem;font-weight:800;color:#0F172A">${n}</div><div style="font-size:.7rem;color:${c}">${sub}</div></div></div>`).join('')}
      </div>
      ${viewMode.personal==='cuadricula' ? cuadriculaView(list,'personal',p) : `
      <div class="view-filters" style="margin-bottom:12px">
        <input class="view-search" placeholder="Buscar por nombre, RUT o cargo..." style="font-size:.82rem">
        <select class="view-select" style="font-size:.78rem"><option>Plataforma: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Estado: Todos</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Acreditación: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Faena: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Cargo: Todos</option></select>
      </div>
      <div class="vtable-wrap">
        <table class="vtable">
          <thead><tr><th>Nombre</th><th>RUT</th><th>Cargo</th><th>Faena</th><th>Plataformas</th><th>Estado</th><th>Acreditación</th><th>Vencimiento</th><th>Últ. actualización</th><th>Acciones</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="tfoot"><span>Mostrando 1 a ${list.length} de ${list.length} personas</span><span style="color:var(--azul)">10 por página ▾</span></div>
      </div>`}
    </div>
    <!-- right sidebar -->
    <div style="display:flex;flex-direction:column;gap:14px">
      ${cumplimientoCard(p)}
      ${reqCriticosCard(p)}
    </div>
  </div>`;
}

function projTabEquipos(p){
  const list=rosterFor('equipo',p.id);
  const acred=list.filter(s=>subjectStats(s).pct>=70).length;
  const mant=list.filter(s=>{const st=subjectStats(s);return st.porvenc>0&&st.venc===0;}).length;
  const fueraSvc=list.filter(s=>subjectStats(s).venc>0).length;
  const baja=Math.max(0,list.length-acred-mant-fueraSvc);
  const PLAT_CHIPS=['<span style="font-size:.7rem;font-weight:900;font-style:italic;color:#2d6a4f">siga</span>','<span style="font-size:.7rem;font-weight:700;color:#1e3a8a;background:#dbeafe;padding:1px 4px;border-radius:3px">WM</span>','<span style="font-size:.7rem;font-weight:700;color:#581c87;background:#f3e8ff;padding:1px 4px;border-radius:3px">MC</span>'];
  const TIPOS=['Camión Tolva','Excavadora','Camioneta','Retroexcavadora','Cargador Frontal','Minicargador','Tracto-Camión','Bus'];
  const MODELOS=['Volvo FMX 440','Komatsu PC 350','Toyota Hilux','JCB 3CX','CAT 950H','Bobcat S770','Mercedes-Benz Actros','Mercedes-Benz Citaro'];
  const rows=list.map((s,i)=>{
    const st=subjectStats(s);
    const plts=PLAT_CHIPS.slice(0,1+Math.floor(Math.random()*2)).join('&nbsp;');
    const docVenc=s.docs.filter(d=>d.vence).sort((a,b)=>diasPara(a.vence)-diasPara(b.vence));
    const tipoI=i%TIPOS.length; const modI=i%MODELOS.length;
    const estChip=st.venc>0?'vencido':st.porvenc>0?'por-vencer':'activo';
    const estLbl=st.venc>0?'Fuera de servicio':st.porvenc>0?'En mantención':'Operativo';
    const acredLbl=st.pct>=70?'Acreditado':st.pct>=40?'Por acreditar':'No acreditado';
    return `<tr>
      <td style="font-size:.78rem;font-weight:600;color:var(--cyan-d)">${s.rut}&nbsp;/<span style="color:var(--gris)"> EQ-${String(i+1).padStart(3,'0')}</span></td>
      <td style="font-size:.8rem;color:var(--gris)">${TIPOS[tipoI]}</td>
      <td style="font-size:.8rem">${MODELOS[modI]}</td>
      <td style="font-size:.8rem">${p.faenaObj.n}</td>
      <td>${plts}</td>
      <td><span class="chip ${estChip}" style="font-size:.68rem">${estLbl}</span></td>
      <td><span class="chip ${st.pct>=70?'activo':'vencido'}" style="font-size:.68rem;background:${st.pct>=70?'#f0fdf4':'#fef2f2'};color:${st.pct>=70?'#166534':'#991b1b'}">${acredLbl}</span></td>
      <td style="font-size:.78rem;color:${st.venc>0?'#f87171':st.porvenc>0?'#fbbf24':'var(--gris)'}">${docVenc.length?`<div style="font-weight:600">${docVenc[0].vence}</div><div class="sub">${diasPara(docVenc[0].vence)} días</div>`:'—'}</td>
      <td style="font-size:.72rem;color:var(--gris)">Hoy</td>
      <td><span class="ct-link" style="font-size:.8rem" onclick="openSubject('${p.id}','equipo','${s.id}')">Ver detalle</span>&nbsp;<span class="act-ico">⋮</span></td>
    </tr>`;
  }).join('') || '<tr><td colspan="10" style="text-align:center;color:var(--gris);padding:24px">Sin equipos registrados</td></tr>';
  return `<div style="display:grid;grid-template-columns:1fr 260px;gap:16px;align-items:start">
    <div>
      <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:14px;gap:12px">
        <div><h3 style="color:#1E293B;font-size:.95rem">Equipos y vehículos del contrato</h3><p style="font-size:.78rem;color:var(--dmut);margin:2px 0 0">Consulta y gestiona todos los equipos y vehículos asociados a este contrato.</p></div>
        <div style="display:flex;gap:8px;flex-shrink:0;align-items:center">
          ${viewToggleHtml('equipo')}
          <button class="btn-primary" style="font-size:.78rem" onclick="openAdd('equipo','${p.id}')">✨ Asignar con Sofía IA</button>
          <label class="btn-outline" style="font-size:.78rem;cursor:pointer">↑ Subir documento<input type="file" style="display:none" onchange="quickIAUpload(this)"></label>
          <button class="btn-outline" style="font-size:.78rem">🔽 Filtros</button>
        </div>
      </div>
      <div style="display:flex;gap:14px;margin-bottom:16px;flex-wrap:wrap">
        ${[['🚛','Total equipos',list.length,'unidades','#64748B'],['✅','Operativos',acred,Math.round(acred/Math.max(1,list.length)*100)+'% del total','#15803d'],['🔧','En mantención',mant,Math.round(mant/Math.max(1,list.length)*100)+'% del total','#b45309'],['❌','Fuera de servicio',fueraSvc,Math.round(fueraSvc/Math.max(1,list.length)*100)+'% del total','#b91c1c'],['⊖','Dados de baja',baja,Math.round(baja/Math.max(1,list.length)*100)+'% del total','#64748b']].map(([ic,lbl,n,sub,c])=>`<div style="background:#F8FAFC;border-radius:12px;padding:12px 16px;display:flex;align-items:center;gap:10px;border:1px solid var(--dline)"><span style="font-size:1.1rem">${ic}</span><div><div style="font-size:.72rem;color:var(--dmut)">${lbl}</div><div style="font-size:1.3rem;font-weight:800;color:#0F172A">${n}</div><div style="font-size:.7rem;color:${c}">${sub}</div></div></div>`).join('')}
      </div>
      ${viewMode.equipo==='cuadricula' ? cuadriculaView(list,'equipo',p) : `
      <div class="view-filters" style="margin-bottom:12px">
        <input class="view-search" placeholder="Buscar por patente, código interno o modelo..." style="font-size:.82rem">
        <select class="view-select" style="font-size:.78rem"><option>Tipo: Todos</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Estado: Todos</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Acreditación: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Faena: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Plataforma: Todas</option></select>
      </div>
      <div class="vtable-wrap">
        <table class="vtable">
          <thead><tr><th>Patente / Código interno</th><th>Tipo</th><th>Descripción / Modelo</th><th>Faena</th><th>Plataformas</th><th>Estado</th><th>Acreditación</th><th>Vencimiento</th><th>Últ. mantención</th><th>Acciones</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="tfoot"><span>Mostrando 1 a ${list.length} de ${list.length} equipos</span><span style="color:var(--azul)">10 por página ▾</span></div>
      </div>`}
    </div>
    <div style="display:flex;flex-direction:column;gap:14px">
      ${cumplimientoCard(p)}
      ${reqCriticosCard(p)}
    </div>
  </div>`;
}

function projTabAlertasIA(p){
  const crit=[];
  rosterContrato(p.id).forEach(s=>s.docs.forEach(d=>{const ds=docStatus(d);if(ds==='venc'||ds==='porvenc')crit.push({s,d,ds});}));
  const criticas=crit.filter(x=>x.ds==='venc');
  const altas=crit.filter(x=>x.ds==='porvenc').slice(0,4);
  // Alertas LP específicas (fijas + dinámicas)
  const platSIGA='<span style="font-size:.7rem;font-weight:900;font-style:italic;color:#2d6a4f">SIGA</span>';
  const platDIR='<span style="font-size:.7rem;font-weight:900;color:#0c4a6e">DIRECTIC</span>';
  const platSGES='<span style="font-size:.7rem;font-weight:700;color:#6b21a8">SGES</span>';
  const platAMLP='<span style="font-size:.7rem;font-weight:700;color:#7c2d12">Academia</span>';
  const platEMSI='<span style="font-size:.7rem;font-weight:700;color:#1e3a8a">EMSIPOR</span>';

  const ALL=[
    // Dinámicas (vencidas/por vencer reales de los docs seed)
    ...criticas.map(x=>({sev:'Crítica',cls:'vencido',sevC:'#ef4444',ic:'⛔',tit:`Documento vencido: ${x.d.t}`,desc:`"${x.d.t}" está vencido. Afecta a ${x.s.nombre}. SIGA bloqueará el acceso a la faena.`,plat:platSIGA,fecha:'Hoy 07:50',est:'Nueva',estCls:'vencido'})),
    ...altas.map(x=>({sev:'Alta',cls:'por-vencer',sevC:'#f59e0b',ic:'⚠️',tit:`Próximo a vencer: ${x.d.t}`,desc:`Afecta a ${x.s.nombre}. Renueva antes de que SIGA bloquee el pase.`,plat:platSIGA,fecha:'Hoy 08:15',est:'Nueva',estCls:'por-vencer'})),
    // LP-specific fijas
    {sev:'Crítica',cls:'vencido',sevC:'#ef4444',ic:'⛔',tit:'Acceso SGES no habilitado — generación SIGS bloqueada',desc:'El contrato TIEX-MLP-TOP-2026 no tiene acceso activo a SGES. Sin SGES no se puede generar la Credencial SIGS necesaria para la habilitación final en Pelambres.',plat:platSGES,fecha:'Hoy 09:00',est:'Bloqueante',estCls:'vencido'},
    {sev:'Alta',cls:'por-vencer',sevC:'#f59e0b',ic:'⚠️',tit:'Acceso DIRECTIC pendiente de aprobación',desc:'La solicitud de acceso al portal DIRECTIC fue enviada el 05/06/2026. Sin aprobación, el personal no podrá registrar ingreso/egreso a la faena.',plat:platDIR,fecha:'05/06/2026 14:22',est:'En progreso',estCls:'por-vencer'},
    {sev:'Alta',cls:'por-vencer',sevC:'#f59e0b',ic:'⚠️',tit:'Conductor Herrera Cáceres sin Licencia Interna Mina',desc:'Rodrigo Herrera Cáceres no ha completado el proceso EMSIPOR. No puede operar vehículos dentro de la mina hasta obtener su Licencia Interna Mina (LIM).',plat:platEMSI,fecha:'Hoy 08:30',est:'Nueva',estCls:'por-vencer'},
    {sev:'Media',cls:'informativa',sevC:'#94a3b8',ic:'⚠️',tit:'2 conductores con Licencia Interna Mina por vencer',desc:'Contreras Sepúlveda Diego tiene LIM con vencimiento el 08/07/2026. Programar renovación con al menos 15 días de anticipación según protocolo MLP.',plat:platEMSI,fecha:'Ayer 16:10',est:'En progreso',estCls:'activo'},
    {sev:'Media',cls:'informativa',sevC:'#94a3b8',ic:'⚠️',tit:'Castro Vera Marcelo: Contrato de Trabajo vencido',desc:'El contrato laboral del mecánico Castro Vera Marcelo aparece como vencido en el sistema. Regularizar para que SIGA no bloquee el ingreso.',plat:platSIGA,fecha:'Ayer 11:05',est:'En progreso',estCls:'activo'},
    {sev:'Baja',cls:'informativa',sevC:'#60a5fa',ic:'ℹ️',tit:'Retroexcavadora Komatsu PC300LC sin documentación',desc:'El equipo CDEF-81 no tiene ningún documento cargado. Completar los 10 documentos requeridos por el estándar MLP para acreditar el equipo.',plat:platSIGA,fecha:'Ayer 09:40',est:'Informativa',estCls:'activo'},
    {sev:'Baja',cls:'informativa',sevC:'#60a5fa',ic:'ℹ️',tit:'Cursos Academia MLP: 3 trabajadores pendientes',desc:'Fuentes Gutiérrez Ana María, Lagos Arenas Valentina y Muñoz Carrasco Felipe no han completado el módulo "Manejo Defensivo y Alta Montaña" requerido.',plat:platAMLP,fecha:'02/06/2026 10:00',est:'Informativa',estCls:'activo'},
    {sev:'Resuelta',cls:'activo',sevC:'#5fbf80',ic:'✅',tit:'Reunión de Arranque registrada en SIGA',desc:'El acta de la Reunión de Arranque fue validada y subida a SIGA. Requisito empresa cumplido automáticamente.',plat:platSIGA,fecha:'01/06/2026 09:10',est:'Resuelta',estCls:'activo'},
    {sev:'Resuelta',cls:'activo',sevC:'#5fbf80',ic:'✅',tit:'IRL Mina y Chancado completado para 7 trabajadores',desc:'La IA detectó y registró la finalización del curso IRL Mina y Chancado para el 70% del personal activo del contrato.',plat:platAMLP,fecha:'30/05/2026 15:00',est:'Resuelta',estCls:'activo'},
  ];
  const criN=criticas.length+2, altN=altas.length+2, medN=2, bajN=2, resN=2;
  const rows=ALL.map(r=>`<tr>
    <td><span style="display:flex;align-items:center;gap:4px;font-size:.78rem;font-weight:700;color:${r.sevC}">${r.ic} ${r.sev}</span></td>
    <td><div style="font-size:.83rem;font-weight:600;color:var(--txt)">${r.tit}</div><div class="sub">${r.desc}</div></td>
    <td><div style="min-width:60px">${r.plat}</div></td>
    <td><span class="chip ${r.cls}" style="font-size:.65rem">${r.sev}</span></td>
    <td style="font-size:.75rem;color:var(--gris);white-space:nowrap">${r.fecha}</td>
    <td><span class="chip ${r.estCls}" style="font-size:.65rem">${r.est}</span></td>
    <td><span class="ct-link" style="font-size:.8rem" onclick="toast('Ver detalle alerta')">Ver detalle</span>&nbsp;<span class="act-ico">⋮</span></td>
  </tr>`).join('');
  return `<div style="display:grid;grid-template-columns:1fr 270px;gap:16px;align-items:start">
    <div>
      <div style="margin-bottom:14px"><h3 style="color:#1E293B;font-size:.95rem">Alertas IA — Minera Los Pelambres</h3><p style="font-size:.78rem;color:#64748b;margin:2px 0 0">Detección automática de riesgos en SIGA, DIRECTIC, SGES, Academia MLP y EMSIPOR.</p></div>
      <div style="display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap">
        ${[['⛔','Críticas',criN,'Acción inmediata','#fee2e2','#b91c1c'],['⚠️','Altas',altN,'Riesgo alto','#fef3c7','#92400e'],['⚠️','Medias',medN,'Riesgo medio','#e0e7ff','#3730a3'],['ℹ️','Bajas',bajN,'Informativas','#f0fdf4','#166534'],['✅','Resueltas',resN,'Últimos 30 días','#dcfce7','#166534']].map(([ic,lbl,n,sub,bg,c])=>`<div style="background:${bg};border-radius:12px;padding:12px 16px;display:flex;align-items:center;gap:10px"><span style="font-size:1.1rem">${ic}</span><div><div style="font-size:.72rem;font-weight:600;color:${c}">${lbl}</div><div style="font-size:1.35rem;font-weight:900;color:${c}">${n}</div><div style="font-size:.68rem;color:${c}">${sub}</div></div></div>`).join('')}
      </div>
      <div class="view-filters" style="margin-bottom:12px">
        <input class="view-search" placeholder="Buscar alerta por descripción, tipo o plataforma..." style="font-size:.82rem">
        <select class="view-select" style="font-size:.78rem"><option>Severidad: Todas</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Plataforma: Todas</option><option>SIGA</option><option>DIRECTIC</option><option>SGES</option><option>Academia MLP</option><option>EMSIPOR</option></select>
        <select class="view-select" style="font-size:.78rem"><option>Estado: Todos</option></select>
      </div>
      <div class="vtable-wrap">
        <table class="vtable">
          <thead><tr><th>Severidad</th><th>Descripción</th><th>Plataforma</th><th>Nivel</th><th>Detectado</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="tfoot"><span>Mostrando 1 a ${ALL.length} de ${ALL.length} alertas</span></div>
      </div>
    </div>
    <!-- Insights IA sidebar -->
    <div style="display:flex;flex-direction:column;gap:14px">
      <div class="dpanel" style="padding:18px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
          <h3 style="font-size:.88rem">Insights IA · LP</h3>
          <span style="background:#dbeafe;color:#1e40af;font-size:.65rem;font-weight:700;padding:2px 6px;border-radius:6px">BETA</span>
        </div>
        <p style="font-size:.75rem;color:var(--dmut);margin-bottom:12px">Análisis del contrato basado en el estándar Minera Los Pelambres.</p>
        ${[
          ['🔴','SGES sin habilitación — bloquea SIGS','Sin acceso a SGES no se puede generar la Credencial SIGS. El contrato no puede llegar a habilitación final hasta resolverlo.','#fee2e2'],
          ['⚠️','EMSIPOR: 1 de 4 conductores sin LIM','Herrera Cáceres Rodrigo no tiene Licencia Interna Mina. No puede ingresar a labores de conducción en mina.','#fef3c7'],
          ['⚠️','Cumplimiento personal: 70%','3 de 10 trabajadores tienen documentación incompleta o vencida según los 13 requisitos MLP.','#fef3c7'],
          ['ℹ️','Camioneta L200 con documentación vencida','El equipo UVWX-61 tiene al menos un documento crítico vencido. Riesgo de rechazo en portería.','#e0e7ff'],
        ].map(([ic,tit,desc,bg])=>`<div style="background:${bg};border-radius:10px;padding:12px;margin-bottom:10px"><div style="font-size:.79rem;font-weight:700;color:var(--txt);margin-bottom:4px">${ic} ${tit}</div><div style="font-size:.71rem;color:var(--gris);margin-bottom:6px">${desc}</div><span class="linkbtn" style="font-size:.71rem" onclick="toast('Ver recomendación IA')">Ver recomendación →</span></div>`).join('')}
        <span class="linkbtn" style="font-size:.78rem" onclick="toast('Ver análisis completo IA')">Ver análisis completo →</span>
      </div>
      <div class="dpanel" style="padding:18px">
        <h3 style="font-size:.88rem;margin-bottom:12px">Acciones recomendadas</h3>
        ${[
          ['🔌','Solicitar habilitación SGES a MLP',1,'#fee2e2','#b91c1c'],
          ['🪪','Completar EMSIPOR de Herrera Cáceres',1,'#fef3c7','#92400e'],
          ['📄','Regularizar docs vencidos (personal + equipos)',3,'#fef3c7','#92400e'],
          ['🎓','Completar cursos Academia MLP pendientes',3,'#e0e7ff','#3730a3'],
        ].map(([ic,tit,n,bg,c])=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0"><div style="display:flex;align-items:center;gap:6px"><span>${ic}</span><span style="font-size:.77rem;color:#1E293B">${tit}</span></div><span style="background:${bg};color:${c};font-size:.68rem;font-weight:700;padding:2px 6px;border-radius:6px">${n}</span></div>`).join('')}
        <span class="linkbtn" style="font-size:.77rem;margin-top:10px;display:block" onclick="toast('Ver todas las acciones')">Ver todas las acciones →</span>
      </div>
    </div>
  </div>`;
}

function projTabHistorial(p){
  const TIPOS_ACT=[{l:'Creación',c:'#dcfce7',tc:'#166534'},{l:'Actualización',c:'#dbeafe',tc:'#1e40af'},{l:'Subida de documento',c:'#f3e8ff',tc:'#6b21a8'},{l:'Asignación',c:'#fef9c3',tc:'#854d0e'},{l:'Alerta IA',c:'#fee2e2',tc:'#b91c1c'},{l:'Visualización',c:'#f0fdf4',tc:'#166534'},{l:'Comentario',c:'#fff7ed',tc:'#9a3412'}];
  const MODULOS=['Contrato','Información del contrato','Documentos','Personal','Equipos / Vehículos','Alertas IA','Requisitos','Reportes'];
  const PLATS=['<span style="font-size:.7rem;font-weight:900;font-style:italic;color:#2d6a4f">siga</span>','<span style="font-size:.7rem;font-weight:700;color:#1e3a8a">WM</span>','<span style="font-size:.7rem;font-weight:700;color:#581c87">MC</span>','—'];
  const USERS=['Juan Pérez Rodríguez<div class="sub">Administrador</div>','María López<div class="sub">Coordinadora</div>','Andrés Vega<div class="sub">Supervisor</div>','Carolina Rojas<div class="sub">Asesora</div>','Sistema IA<div class="sub">Automático</div>'];
  const DESCS=['Contrato creado','Se actualizó la vigencia del contrato','Se subió el documento "Póliza de responsabilidad civil"','Se asignó a 3 personas al contrato','Se agregaron 2 equipos al contrato','Nueva alerta creada: "Vencimiento próximo de documentos críticos"','Se marcó 5 requisitos como cumplidos','Se generó reporte de cumplimiento','Se agregó un comentario al contrato','Se actualizó la faena principal del contrato'];
  const rows=DESCS.map((desc,i)=>{
    const tipo=TIPOS_ACT[i%TIPOS_ACT.length];
    return `<tr>
      <td style="font-size:.78rem;color:var(--gris);white-space:nowrap">01/04/2025 ${String(10+i).padStart(2,'0')}:${String(Math.floor(Math.random()*60)).padStart(2,'0')}</td>
      <td><span style="background:${tipo.c};color:${tipo.tc};font-size:.68rem;font-weight:700;padding:3px 8px;border-radius:8px">${tipo.l}</span></td>
      <td style="font-size:.8rem;color:var(--gris)">${MODULOS[i%MODULOS.length]}</td>
      <td style="font-size:.8rem;color:var(--txt)">${desc}</td>
      <td style="font-size:.78rem;color:var(--txt)">${USERS[i%USERS.length]}</td>
      <td>${PLATS[i%PLATS.length]}</td>
      <td><span class="ct-link" style="font-size:.78rem" onclick="toast('Ver detalle actividad')">Ver detalle</span></td>
    </tr>`;
  }).join('');
  return `<div>
    <div style="margin-bottom:14px"><h3 style="color:#1E293B;font-size:.95rem">Historial del contrato</h3><p style="font-size:.78rem;color:#64748b;margin:2px 0 0">Registro de todas las actividades y cambios realizados en este contrato.</p></div>
    <div class="view-filters" style="margin-bottom:12px">
      <input class="view-search" placeholder="Buscar por actividad, usuario o detalle..." style="font-size:.82rem">
      <select class="view-select" style="font-size:.78rem"><option>Tipo de actividad: Todas</option></select>
      <select class="view-select" style="font-size:.78rem"><option>Módulo: Todos</option></select>
      <select class="view-select" style="font-size:.78rem"><option>01/01/2025 → 01/04/2025 📅</option></select>
      <button class="btn-outline" style="font-size:.78rem">🔽 Filtros</button>
    </div>
    <div class="vtable-wrap">
      <table class="vtable">
        <thead><tr><th>Fecha y hora</th><th>Tipo de actividad</th><th>Módulo</th><th>Descripción</th><th>Usuario</th><th>Plataforma</th><th>Detalle</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="tfoot"><span>Mostrando 1 a ${DESCS.length} de 68 actividades</span><div>← 1 2 3 ... 7 →</div></div>
    </div>
  </div>`;
}

function rosterTableInner(p,cat,limit){
  let list=rosterFor(cat,p.id);
  if(!list.length) return `<div class="empty">Aún no hay ${cat==='personal'?'personas':'equipos'}. Usa "Acreditar persona".</div>`;
  const shown=limit?list.slice(0,limit):list;
  const rows=shown.map(s=>{
    const st=subjectStats(s); const es=subjEstado(s);
    const bar= st.venc>0?'var(--rojo)':st.porvenc>0?'var(--naranja)':st.falta>0?'var(--cyan)':'var(--verde)';
    const ini= cat==='personal'? s.nombre.split(' ').slice(0,2).map(w=>w[0]).join('') : '🚛';
    return `<tr><td><div class="pj" onclick="openSubject('${p.id}','${cat}','${s.id}')"><div class="pic" style="background:${s.color};width:38px;height:38px;border-radius:50%;font-size:.8rem">${ini}</div><div><b>${s.nombre}</b><small>${s.rut}</small></div></div></td>
      <td>${empOf(s)}</td><td>${s.cargo}</td>
      <td><b>${st.ok}</b> / ${st.total} <span class="pbar"><i style="width:${st.pct}%;background:${bar}"></i></span> <small style="color:var(--gris)">${st.pct}%</small></td>
      <td><span class="estado ${es[1]}">${es[0]}</span></td>
      <td class="dots" onclick="openSubject('${p.id}','${cat}','${s.id}')">⋯</td></tr>`;
  }).join('');
  return `<table class="ptable" id="rtable"><thead><tr><th>${cat==='personal'?'Persona':'Equipo'}</th><th>Empresa</th><th>Cargo</th><th>Acreditaciones</th><th>Estado</th><th></th></tr></thead><tbody>${rows}</tbody></table>
  ${limit&&list.length>limit?`<div class="tablefoot"><span class="linkbtn" onclick="setProjTab('${cat==='personal'?'personas':'equipos'}')">Ver los ${list.length} ${cat==='personal'?'registros':'equipos'} →</span></div>`:''}`;
}
function rosterTable(p,cat){
  return `<div class="wcard"><div class="ph"><h3>${cat==='personal'?'Personas':'Equipos'} del proyecto</h3><button class="btn btn-orange" style="color:#fff;padding:9px 15px" onclick="openAdd('${cat}','${p.id}')">+ Agregar ${cat==='personal'?'persona':'equipo'}</button></div>
    <div class="toolrow"><input class="sinp" placeholder="🔍 Buscar..." oninput="filterRoster(this.value)"><select class="sel"><option>Estado: Todos</option></select></div>
    ${rosterTableInner(p,cat,0)}</div>`;
}
function filterRoster(q){ q=q.toLowerCase(); const t=document.getElementById('rtable'); if(!t)return;
  t.querySelectorAll('tbody tr').forEach(tr=>{ tr.style.display = tr.textContent.toLowerCase().includes(q)?'':'none'; }); }

function cumplimientoCard(p){
  const dc=contratoDocCounts(p.id); const tot=dc.ok+dc.pv+dc.vc||1;
  const pct=Math.round(dc.ok/tot*100);
  const r=52,C=2*Math.PI*r;
  const segs=[['#3f8f5b',dc.ok],['#d68a2e',dc.pv],['#c0392b',dc.vc]];
  let off=0; const arcs=segs.map(([col,val])=>{ const len=val/tot*C; const el=`<circle cx="85" cy="85" r="${r}" fill="none" stroke="${col}" stroke-width="18" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 85 85)"/>`; off+=len; return el; }).join('');
  return `<div class="wcard"><div class="ph"><h3>Cumplimiento del proyecto</h3><select class="sel"><option>Últimos 30 días</option></select></div>
    <div class="donutwrap">
      <div class="donut"><svg width="170" height="170" viewBox="0 0 170 170"><circle cx="85" cy="85" r="52" fill="none" stroke="#eee5da" stroke-width="18"/>${arcs}</svg><div class="ctr"><div><b>${pct}%</b><small>Cumplimiento<br>general</small></div></div></div>
      <div class="leg">
        <div class="lr"><span class="d" style="background:#3f8f5b"></span>Vigentes <span class="v">${dc.ok} (${Math.round(dc.ok/tot*100)}%)</span></div>
        <div class="lr"><span class="d" style="background:#d68a2e"></span>Por vencer <span class="v">${dc.pv} (${Math.round(dc.pv/tot*100)}%)</span></div>
        <div class="lr"><span class="d" style="background:#c0392b"></span>Vencidas <span class="v">${dc.vc} (${Math.round(dc.vc/tot*100)}%)</span></div>
      </div></div></div>`;
}

function reqCriticosCard(p){
  const map={};
  rosterContrato(p.id).forEach(s=>s.docs.forEach(d=>{ const ds=docStatus(d); if(ds==='venc'||ds==='porvenc'){ const k=d.t; (map[k]=map[k]||{venc:0,pv:0,min:999}); if(ds==='venc')map[k].venc++; else map[k].pv++; if(d.vence){const dd=diasPara(d.vence); if(dd<map[k].min)map[k].min=dd;} } }));
  let arr=Object.entries(map).sort((a,b)=>(a[1].min)-(b[1].min)).slice(0,4);
  if(!arr.length) return `<div class="wcard" style="margin-top:18px"><div class="ph"><h3>Requisitos críticos</h3></div><p style="color:var(--gris);font-size:.9rem">Sin requisitos críticos. 👍</p></div>`;
  const rows=arr.map(([t,o])=>{ const red=o.venc>0; const n=o.venc+o.pv;
    return `<div class="reqc ${red?'red':''}"><div class="ri">⚠️</div><div class="rt"><b>${t}</b><small>${n} ${n>1?'registros':'registro'} ${red?'con vencidos':'por vencer'}</small></div><span class="rb">${red?'Vencido':(o.min+' días')}</span></div>`;
  }).join('');
  return `<div class="wcard" style="margin-top:18px"><div class="ph"><h3>Requisitos críticos</h3><span class="linkbtn" onclick="setProjTab('requisitos')">Ver todos</span></div>${rows}</div>`;
}

function actividadFeed(p){
  const ros=rosterContrato(p.id);
  const items=[];
  ros.forEach(s=>{ s.docs.forEach(d=>{ const ds=docStatus(d);
    if(ds==='venc') items.push([`⛔`,`Documento vencido: ${d.t}`,`${s.nombre}`,'Hace 3 h']);
    else if(ds==='ok'&&d.vence) items.push([`✅`,`${s.nombre} acreditada en ${d.t}`,'','Hace 1 h']);
  }); });
  const sel=items.slice(0,5);
  if(!sel.length) return `<p style="color:var(--gris);font-size:.9rem">Sin actividad reciente.</p>`;
  return sel.map(it=>`<div class="actv"><span class="av">${it[0]}</span><div><b style="font-weight:600">${it[1]}</b>${it[2]?`<div style="color:var(--gris);font-size:.8rem">${it[2]}</div>`:''}</div><span class="ago">${it[3]}</span></div>`).join('');
}

function empresaInline(p){
  const docs=getEmpresaDocs(p.id);
  const rows=docs.map((d,i)=>docRowEmpresa(p.id,d,i)).join('');
  return `<div class="wcard"><div class="ph"><h3>Documentos de la empresa · ${p.nombre}</h3></div>${rows}</div>`;
}
function requisitosInline(){
  function block(cat,label){ const tpl=reqTemplate(cat);
    return `<h3 style="margin:6px 0 10px">${CATS[cat].icon} ${label} (${tpl.length})</h3>`+
      tpl.map(r=>`<div class="reqc"><div class="ri" style="background:var(--cobre-soft);color:var(--cyan-d)">📋</div><div class="rt"><b>${r.t}</b><small>${r.o?'Obligatorio':'Opcional'}</small></div><span class="rb" style="background:var(--cobre-soft);color:var(--cyan-d)" onclick="openExample('${r.ej}')">Ver ejemplo</span></div>`).join('');
  }
  return `<div class="wcard">${block('empresa','Requisitos de Empresa')}<div style="height:18px"></div>${block('personal','Requisitos de Personal')}<div style="height:18px"></div>${block('equipo','Requisitos de Equipos')}</div>`;
}

/* ----- Roster (personal / equipos) ----- */

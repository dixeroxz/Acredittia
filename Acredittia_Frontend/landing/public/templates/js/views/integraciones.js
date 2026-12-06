/* =================== INTEGRACIONES =================== */
function viewIntegraciones(){
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">🔌</div><div><div class="kt">Integraciones activas</div><div class="kn">4</div><div class="ks ok">conectadas</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">🔄</div><div><div class="kt">Sincronizaciones exitosas</div><div class="kn">128</div><div class="ks ok">↑ 18% vs mes anterior</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(61,98,245,.15)">⏱️</div><div><div class="kt">Última sincronización</div><div class="kn" style="font-size:1.1rem">Hoy 09:15</div><div class="ks ok">Todas las integraciones</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">☁️</div><div><div class="kt">Transferencia de datos</div><div class="kn">2.4 GB</div><div class="ks ok">↑ 12% vs mes anterior</div></div></div>
  </div>`;
  const integraciones=[
    {nom:'SIGA',desc:'Sincroniza requisitos y estados de acreditación con la plataforma SIGA (Codelco / Antofagasta Minerals).',estado:'Activa',sync:'Hoy 09:15',tipo:'auto',datos:'450 MB',color:'#e8f5e9',ico:'✓'},
    {nom:'Workmate',desc:'Conexión directa con Workmate para sincronización de personal y documentación de gran minería.',estado:'Activa',sync:'Hoy 08:50',tipo:'auto',datos:'12 MB',color:'#e3f2fd',ico:'W'},
    {nom:'Metacontratas',desc:'Sincroniza trabajadores, equipos y documentos con la plataforma Metacontratas (BHP / Collahuasi).',estado:'Activa',sync:'Ayer 18:30',tipo:'auto',datos:'230 MB',color:'#f3e5f5',ico:'M'},
    {nom:'Webcontrol',desc:'Conector para la plataforma Webcontrol — acreditación en faenas de energía y construcción.',estado:'Activa',sync:'Hoy 07:45',tipo:'auto',datos:'1.2 GB',color:'#fff3e0',ico:'WC'},
    {nom:'WhatsApp Business API',desc:'Envío automático de notificaciones y alertas vía WhatsApp a los contactos de tu empresa.',estado:'Con error',sync:'Ayer 23:10',tipo:'auto',datos:'5 MB',color:'#dcfce7',ico:'📱'},
    {nom:'Google Drive',desc:'Almacenamiento y respaldo automático de documentos acreditados en Google Drive.',estado:'Activa',sync:'Hoy 09:00',tipo:'auto',datos:'510 MB',color:'#fce4ec',ico:'📁'},
  ];
  const intRows=integraciones.map(i=>`<tr>
    <td><div style="display:flex;align-items:center;gap:12px">
      <div style="width:36px;height:36px;border-radius:10px;background:${i.color};display:grid;place-items:center;font-size:.85rem;font-weight:700;color:var(--azul);flex-shrink:0">${i.ico}</div>
      <span style="font-weight:600;font-size:.88rem;color:var(--txt)">${i.nom}</span>
    </div></td>
    <td style="font-size:.8rem;color:var(--gris);max-width:280px">${i.desc}</td>
    <td><span class="chip ${i.estado==='Activa'?'activo':'vencido'}">${i.estado}</span></td>
    <td style="font-size:.8rem;color:var(--gris)">${i.sync}<div class="sub">Automática</div></td>
    <td style="font-size:.8rem;color:var(--gris)">${i.datos}<div class="sub">Este mes</div></td>
    <td><span class="ct-link" style="font-size:.8rem" onclick="toast('Ver detalles ${i.nom} — próximamente')">Ver detalles</span>&nbsp;<span class="act-ico">⋮</span></td>
  </tr>`).join('');
  const logRows=[
    {int:'SIGA',fecha:'15/05/2025 09:15:23',est:'Éxito',msg:'Sincronización completada. 128 registros actualizados.'},
    {int:'Workmate',fecha:'15/05/2025 08:50:11',est:'Éxito',msg:'7 usuarios sincronizados.'},
    {int:'Metacontratas',fecha:'14/05/2025 18:30:45',est:'Éxito',msg:'45 registros actualizados.'},
    {int:'WhatsApp',fecha:'14/05/2025 23:10:05',est:'Error',msg:'Error de conexión: Token expirado. Requiere reautenticación.'},
  ];
  const logHtml=logRows.map(l=>`<div style="display:grid;grid-template-columns:1fr 1fr auto 2fr;gap:12px;padding:10px 0;border-bottom:1px solid var(--linea);font-size:.8rem;align-items:center">
    <span style="color:var(--txt);font-weight:600">${l.int}</span>
    <span style="color:var(--gris)">${l.fecha}</span>
    <span class="chip ${l.est==='Éxito'?'activo':'vencido'}" style="font-size:.65rem">${l.est}</span>
    <span style="color:var(--gris)">${l.msg}</span>
  </div>`).join('');
  return `
  <div class="view-head">
    <div><h2>Integraciones</h2><p>Conecta ACREDITTIA con otras herramientas y sistemas que utilizas en tu empresa.</p></div>
    <div class="view-head-actions">
      <button class="btn-primary" onclick="toast('Nueva integración — próximamente')">+ Nueva integración</button>
    </div>
  </div>
  ${kpis}
  <div class="vtable-wrap" style="margin-bottom:20px">
    <table class="vtable">
      <thead><tr><th>Integración</th><th>Descripción</th><th>Estado</th><th>Última sincronización</th><th>Datos sincronizados</th><th>Acciones</th></tr></thead>
      <tbody>${intRows}</tbody>
    </table>
  </div>
  <div style="display:grid;grid-template-columns:1fr 300px;gap:16px;align-items:start">
    <div class="dpanel" style="padding:20px">
      <h3 style="font-size:.95rem;margin-bottom:14px">Logs de sincronización recientes</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr auto 2fr;gap:12px;padding:8px 0;border-bottom:1px solid var(--linea)">
        <span style="font-size:.7rem;font-weight:700;color:var(--gris);text-transform:uppercase">Integración</span>
        <span style="font-size:.7rem;font-weight:700;color:var(--gris);text-transform:uppercase">Fecha y hora</span>
        <span style="font-size:.7rem;font-weight:700;color:var(--gris);text-transform:uppercase">Estado</span>
        <span style="font-size:.7rem;font-weight:700;color:var(--gris);text-transform:uppercase">Mensaje</span>
      </div>
      ${logHtml}
      <div style="text-align:center;margin-top:14px"><span class="linkbtn" onclick="toast('Ver todos los logs')">Ver todos los logs →</span></div>
    </div>
    <div class="dpanel" style="padding:20px">
      <h3 style="font-size:.95rem;margin-bottom:8px">¿Necesitas ayuda con integraciones?</h3>
      <p style="font-size:.82rem;color:var(--gris);margin-bottom:16px">Consulta nuestra documentación o contacta con tu equipo de soporte.</p>
      <button class="btn-outline" style="width:100%;margin-bottom:8px;justify-content:center" onclick="toast('Documentación — próximamente')">📖 Ver documentación</button>
      <button class="btn-outline" style="width:100%;justify-content:center" onclick="toast('Soporte — próximamente')">💬 Contactar soporte</button>
    </div>
  </div>`;
}


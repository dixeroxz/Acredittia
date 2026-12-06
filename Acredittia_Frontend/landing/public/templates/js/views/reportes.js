/* =================== REPORTES =================== */
function viewReportesPanel(){
  const g=globalStats();
  const pct=g.totDocs?Math.round(g.okDocs/g.totDocs*100):0;
  const kpis=`<div class="dkpis5" style="grid-template-columns:repeat(4,1fr)">
    <div class="dkpi5"><div class="ic5">📊</div><div><div class="kt">Reportes generados</div><div class="kn">28</div><div class="ks ok">↑ 12% vs mes anterior</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(16,185,129,.15)">⚙️</div><div><div class="kt">Programados activos</div><div class="kn">6</div><div class="ks ok">informes automáticos</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(61,98,245,.15)">📈</div><div><div class="kt">Cobertura de acreditación</div><div class="kn">${pct}%</div><div class="ks ok">promedio general</div></div></div>
    <div class="dkpi5"><div class="ic5" style="background:rgba(245,158,11,.15)">⚠️</div><div><div class="kt">Hallazgos críticos</div><div class="kn">${g.venc}</div><div class="ks bad">requieren atención</div></div></div>
  </div>`;
  const tipos=[
    {ico:'📈',titulo:'Estado de acreditación',desc:'Resumen general del estado de acreditación por contrato o faena.',color:'#dbeafe'},
    {ico:'📋',titulo:'Cumplimiento de requisitos',desc:'Nivel de cumplimiento de requisitos obligatorios y no obligatorios.',color:'#dcfce7'},
    {ico:'👥',titulo:'Personal acreditado',desc:'Resumen de personal acreditado por faena, cargo o estado.',color:'#ede9fe'},
    {ico:'🚛',titulo:'Equipos y vehículos',desc:'Estado de acreditación de equipos y vehículos por faena.',color:'#fef3c7'},
    {ico:'⏰',titulo:'Vencimientos',desc:'Próximos vencimientos de acreditaciones y requisitos.',color:'#fee2e2'},
  ];
  const tipoCards=tipos.map(t=>`<div style="background:#fff;border:1px solid var(--linea);border-radius:14px;padding:20px;cursor:pointer;transition:.15s" onmouseover="this.style.borderColor='var(--cyan)';this.style.boxShadow='0 6px 20px rgba(61,98,245,.1)'" onmouseout="this.style.borderColor='var(--linea)';this.style.boxShadow=''">
    <div style="width:38px;height:38px;border-radius:10px;background:${t.color};display:grid;place-items:center;font-size:1.2rem;margin-bottom:12px">${t.ico}</div>
    <div style="font-weight:700;font-size:.88rem;color:var(--azul);margin-bottom:6px">${t.titulo}</div>
    <div style="font-size:.78rem;color:var(--gris);margin-bottom:14px;line-height:1.4">${t.desc}</div>
    <button class="btn-primary" style="width:100%;padding:8px;font-size:.78rem" onclick="toast('Generando reporte: ${t.titulo}...')">Generar reporte</button>
  </div>`).join('');
  const recientes=[
    {ico:'📈',t:'Estado de acreditación - Minera Los Pelambres',tipo:'Estado de acreditación',amb:'Contrato',gen:'Luis Felipe',fecha:'16/05/2025 10:30',fmt:'PDF'},
    {ico:'📋',t:'Cumplimiento de requisitos - Todas las faenas',tipo:'Cumplimiento de requisitos',amb:'Empresa',gen:'Luis Felipe',fecha:'15/05/2025 16:45',fmt:'Excel'},
    {ico:'👥',t:'Personal acreditado por faena',tipo:'Personal acreditado',amb:'Faenas',gen:'Sistema (Programado)',fecha:'15/05/2025 08:00',fmt:'Excel'},
    {ico:'🚛',t:'Equipos y vehículos acreditados',tipo:'Equipos y vehículos',amb:'Empresa',gen:'Luis Felipe',fecha:'14/05/2025 11:20',fmt:'PDF'},
    {ico:'⏰',t:'Vencimientos próximos (30 días)',tipo:'Vencimientos',amb:'Empresa',gen:'Sistema (Programado)',fecha:'14/05/2025 08:00',fmt:'PDF'},
  ];
  const recRows=recientes.map(r=>`<tr>
    <td><div style="display:flex;align-items:center;gap:10px"><div style="width:32px;height:32px;border-radius:8px;background:#EEF2FF;display:grid;place-items:center">${r.ico}</div><div><div style="font-size:.83rem;font-weight:600;color:var(--txt)">${r.t}</div><div class="sub">${r.tipo}</div></div></div></td>
    <td style="font-size:.8rem;color:var(--gris)">${r.tipo}</td>
    <td style="font-size:.8rem;color:var(--gris)">${r.amb}</td>
    <td style="font-size:.8rem;color:var(--gris)">${r.gen}</td>
    <td style="font-size:.78rem;color:var(--gris)">${r.fecha}</td>
    <td><span class="chip ${r.fmt==='PDF'?'vencido':'activo'}" style="font-size:.65rem">${r.fmt}</span></td>
    <td><span class="act-ico" title="Descargar" onclick="toast('Descargando ${r.t}...')">↓</span>&nbsp;<span class="act-ico" title="Opciones">⋮</span></td>
  </tr>`).join('');
  return `
  <div class="view-head">
    <div><h2>Reportes</h2><p>Genera reportes y análisis del estado de acreditación de tu empresa en contratos, faenas, personal y equipos.</p></div>
    <div class="view-head-actions">
      <button class="btn-primary" onclick="toast('Nuevo reporte personalizado — próximamente')">+ Nuevo reporte</button>
    </div>
  </div>
  ${kpis}
  <div style="margin-bottom:22px">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <h3 style="color:#0F172A;font-size:1rem">Reportes disponibles</h3>
      <span class="linkbtn" style="font-size:.8rem">Ver todos los tipos de reportes →</span>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px">${tipoCards}</div>
  </div>
  <div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <h3 style="color:#0F172A;font-size:1rem">Mis reportes recientes</h3>
      <button class="btn-outline" style="font-size:.78rem;padding:6px 12px">🔽 Filtros</button>
    </div>
    <div class="vtable-wrap">
      <table class="vtable">
        <thead><tr><th>Nombre del reporte</th><th>Tipo de reporte</th><th>Ámbito</th><th>Generado por</th><th>Fecha de generación</th><th>Formato</th><th>Acciones</th></tr></thead>
        <tbody>${recRows}</tbody>
      </table>
      <div class="tfoot"><span>Mostrando 1 a ${recientes.length} de ${recientes.length} reportes</span></div>
    </div>
  </div>`;
}


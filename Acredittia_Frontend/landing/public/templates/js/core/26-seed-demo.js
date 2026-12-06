/* =================== DEMO SEED DATA =================== */
function seedDemo(){
  // Contratos demo: Los Pelambres (AMSA), Andina + El Teniente (Codelco), Candelaria + Caserones (Lundin Mining)
  CONTRATOS = [
    {id:'lp1',  nombre:'Transporte y Operaciones MLP',   cod:'TIEX-MLP-TOP-2026', faena:'flp'},
    {id:'and1', nombre:'Servicios Mina Andina',           cod:'TIEX-AND-2026',     faena:'fand'},
    {id:'ten1', nombre:'Mantención Minera El Teniente',   cod:'TIEX-TEN-2026',     faena:'ften'},
    {id:'can2', nombre:'Servicios Candelaria',            cod:'TIEX-CAN-2026',     faena:'fcan'},
    {id:'cas1', nombre:'Servicios Caserones',             cod:'TIEX-CAS-2026',     faena:'fcas'},
    {id:'eol1', nombre:'Servicios Parque Eólico Antofagasta I', cod:'TIEX-EOL-2026', faena:'feol'},
  ];

  // Plataforma exigida por cada mandante — se usa para etiquetar los documentos y
  // para pre-cargar la primera plataforma gestionable en el contrato (requisitos quedan vacíos).
  const CONTRATO_PLAT = {lp1:'SIGA', and1:'SUCAL', ten1:'SUCAL', can2:'WEBCONTROL', cas1:'WEBCONTROL', eol1:'METACONTRATAS'};
  CUSTOM_PLATFORMS={};
  CUSTOM_PLATFORMS['and1']=[{key:'sucal_and1', nom:'SUCAL', desc:'Sistema de Control de Acceso Laboral y Contratistas — Codelco', url:'#', color:'#fee2e2', est:'activa', estC:'#15803d', estBg:'#dcfce7', nota:'Plataforma asignada al contrato', custom:true}];
  CUSTOM_PLATFORMS['ten1']=[{key:'sucal_ten1', nom:'SUCAL', desc:'Sistema de Control de Acceso Laboral y Contratistas — Codelco', url:'#', color:'#fee2e2', est:'activa', estC:'#15803d', estBg:'#dcfce7', nota:'Plataforma asignada al contrato', custom:true}];
  CUSTOM_PLATFORMS['can2']=[{key:'webcontrol_can2', nom:'WEBCONTROL', desc:'Portal de Gestión de Contratistas — Lundin Mining', url:'https://www.webcontrol.cl', color:'#fef3c7', est:'activa', estC:'#15803d', estBg:'#dcfce7', nota:'Plataforma asignada al contrato', custom:true}];
  CUSTOM_PLATFORMS['cas1']=[{key:'webcontrol_cas1', nom:'WEBCONTROL', desc:'Portal de Gestión de Contratistas — Lundin Mining', url:'https://www.webcontrol.cl', color:'#fef3c7', est:'activa', estC:'#15803d', estBg:'#dcfce7', nota:'Plataforma asignada al contrato', custom:true}];
  CUSTOM_PLATFORMS['eol1']=[{key:'metacontratas_eol1', nom:'METACONTRATAS', desc:'Sistema de Gestión de Contratistas', url:'https://www.metacontratas.com', color:'#f3e5f5', est:'activa', estC:'#15803d', estBg:'#dcfce7', nota:'Plataforma asignada al contrato', custom:true}];
  // Requisitos de cada plataforma quedan vacíos — se agregan manualmente desde el contrato.
  // (Los requisitos propios de eol1/METACONTRATAS viven en CONTRATO_REQ_OVERRIDE, como "base".)
  PLATFORM_REQS={};

  const cp=['#2448E0','#3D62F5','#1a3db8','#4F75FF','#1E3A8A','#163278'];
  const ce=['#1E3A8A','#2448E0','#163278','#3D62F5','#0F2D6B','#2448E0'];

  // ── Helper: EMSIPOR docs para conductores ──────────────────────────
  function mkEmsiporDocs(nivel){
    // nivel: 'aprobado' | 'pendiente' | 'parcial'
    return REQ_EMSIPOR.map((r,i)=>{
      if(nivel==='aprobado') return {...r,plat:'EMSIPOR',estado:'ok',vence:addDays(180+(i*29)%120),files:['documento.pdf']};
      if(nivel==='parcial')  return i<5 ? {...r,plat:'EMSIPOR',estado:'ok',vence:addDays(120+(i*41)%100),files:['documento.pdf']} : {...r,plat:'EMSIPOR',estado:'falta',vence:null,files:[]};
      return {...r,plat:'EMSIPOR',estado:'falta',vence:null,files:[]};
    });
  }

  // ── Trabajadores ficticios — Minera Los Pelambres ─────────────────
  // [nombre, rut, cargo, contrato, nivel, vg, esConductor, licencia_interna]
  const DEMO_PER = [
    // Conductores (requieren EMSIPOR + Licencia Interna Mina)
    ['Ramírez Mondaca Carlos',     '15.234.678-9','Conductor Nacional',      'lp1','ok',      '',         true, {num:'LIM-2024-0341',estado:'vigente',  vence:'2026-11-30',emsipor:'aprobado'}],
    ['Contreras Sepúlveda Diego',  '14.123.456-K','Conductor Nacional',      'lp1','porvenc','2026-07-08',true, {num:'LIM-2024-0412',estado:'por_vencer',vence:'2026-07-08',emsipor:'aprobado'}],
    ['González Pizarro Roberto',   '12.111.222-3','Conductor Nacional',      'lp1','ok',      '',         true, {num:'LIM-2025-0087',estado:'vigente',  vence:'2027-02-14',emsipor:'aprobado'}],
    ['Herrera Cáceres Rodrigo',    '13.890.234-5','Conductor Nacional',      'lp1','falta',   '',         true, {num:null,           estado:'pendiente',vence:null,        emsipor:'pendiente'}],
    ['Pinto Leiva Mauricio',       '16.450.789-2','Conductor Pesado',        'lp1','ok',      '',         true, {num:'LIM-2025-0203',estado:'vigente',  vence:'2027-05-10',emsipor:'aprobado'}],
    ['Araya Fuenzalida Gonzalo',   '17.891.234-6','Conductor Pesado',        'lp1','ok',      '',         true, {num:'LIM-2025-0311',estado:'vigente',  vence:'2027-08-20',emsipor:'aprobado'}],
    // Supervisores, técnicos y operadores (sin EMSIPOR)
    ['Fuentes Gutiérrez Ana María','16.345.789-0','Supervisora HSE',         'lp1','ok',      '',         false,null],
    ['Valenzuela Mora Patricia',   '17.456.890-1','Prevencionista',          'lp1','ok',      '',         false,null],
    ['Soto Jiménez Claudia',       '19.012.456-7','Administradora Contrato', 'lp1','ok',      '',         false,null],
    ['Castro Vera Marcelo',        '16.789.123-4','Mecánico Industrial',     'lp1','venc',    '',         false,null],
    ['Muñoz Carrasco Felipe',      '18.567.901-2','Operador de Módulo',      'lp1','ok',      '',         false,null],
    ['Lagos Arenas Valentina',     '18.222.333-4','Supervisora de Turno',    'lp1','ok',      '',         false,null],
    ['Espinoza Rojas Hernán',      '15.678.901-3','Mecánico Diesel',         'lp1','ok',      '',         false,null],
    ['Morales Candia Javiera',     '17.123.456-8','Enfermera Faena',         'lp1','ok',      '',         false,null],
    ['Reyes Bustamante Jorge',     '14.567.890-5','Operador Cargador Frontal','lp1','porvenc','2026-08-15',false,null],
    ['Núñez Paredes Francisca',    '19.345.678-1','Supervisora Operaciones', 'lp1','ok',      '',         false,null],
    ['Ibáñez Tapia Cristóbal',     '16.901.234-7','Técnico Electromecánico', 'lp1','ok',      '',         false,null],
    ['Vera Salinas Amanda',        '15.456.789-0','Coordinadora Logística',  'lp1','falta',   '',         false,null],

    // ── Codelco · Andina ──────────────────────────────────────────
    ['Bravo Contreras Manuel',     '14.567.123-8','Supervisor de Terreno',    'and1','ok',      '',         false,null],
    ['Salazar Muñoz Pamela',       '15.678.234-9','Prevencionista de Riesgos','and1','ok',      '',         false,null],
    ['Toledo Ibarra Cristian',     '16.789.345-0','Mecánico Industrial',      'and1','porvenc','2026-08-05',false,null],
    ['Pizarro León Fernanda',      '17.890.456-1','Administradora de Contrato','and1','ok',     '',         false,null],
    ['Vargas Cortés Ignacio',      '18.901.567-2','Operador de Equipos',      'and1','falta',   '',         false,null],
    ['Sáez Molina Daniela',        '19.012.678-3','Enfermera de Faena',       'and1','ok',      '',         false,null],
    ['Rojas Fuentes Matías',       '13.456.789-4','Técnico Eléctrico',        'and1','venc',    '',         false,null],
    ['Cárdenas Silva Josefa',      '12.345.678-5','Supervisora HSE',          'and1','ok',      '',         false,null],

    // ── Codelco · El Teniente ─────────────────────────────────────
    ['Fuentealba Rojas Ricardo',   '14.111.222-3','Supervisor de Mantención', 'ten1','ok',      '',         false,null],
    ['Cifuentes Bravo Carla',      '15.222.333-4','Prevencionista',           'ten1','ok',      '',         false,null],
    ['Aravena Torres Nicolás',     '16.333.444-5','Operador de Grúa',         'ten1','porvenc','2026-08-12',false,null],
    ['Bustos Herrera Camila',      '17.444.555-6','Administrativa de Contrato','ten1','ok',     '',         false,null],
    ['Sandoval Reyes Patricio',    '18.555.666-7','Mecánico Diesel',          'ten1','falta',   '',         false,null],
    ['Godoy Espinoza Valentina',   '19.666.777-8','Supervisora de Turno',     'ten1','ok',      '',         false,null],
    ['Leiva Campos Andrés',        '13.777.888-9','Técnico Electromecánico',  'ten1','venc',    '',         false,null],
    ['Paredes Vidal Consuelo',     '12.888.999-0','Enfermera de Faena',       'ten1','ok',      '',         false,null],

    // ── Lundin Mining · Candelaria ────────────────────────────────
    ['Escobar Muñoz Waldo',        '14.234.111-2','Supervisor de Operaciones','can2','ok',      '',         false,null],
    ['Fernández Rojas Bárbara',    '15.345.222-3','Prevencionista de Riesgos','can2','ok',      '',         false,null],
    ['Contreras Vega Sebastián',   '16.456.333-4','Operador de Equipos',      'can2','porvenc','2026-08-02',false,null],
    ['Mora Aguilera Javiera',      '17.567.444-5','Administradora de Contrato','can2','ok',     '',         false,null],
    ['Riquelme Soto Álvaro',       '18.678.555-6','Mecánico Industrial',      'can2','falta',   '',         false,null],
    ['Valdés Bravo Constanza',     '19.789.666-7','Supervisora HSE',          'can2','ok',      '',         false,null],
    ['Peña Castillo Diego',        '13.890.777-8','Técnico Eléctrico',        'can2','venc',    '',         false,null],
    ['Guzmán Lara Fernanda',       '12.901.888-9','Enfermera de Faena',       'can2','ok',      '',         false,null],

    // ── Lundin Mining · Caserones ─────────────────────────────────
    ['Muñoz Torres Ignacia',       '14.321.111-K','Supervisora de Terreno',   'cas1','ok',      '',         false,null],
    ['Salinas Ponce Rodrigo',      '15.432.222-1','Prevencionista',           'cas1','ok',      '',         false,null],
    ['Herrera Díaz Josefina',      '16.543.333-2','Operadora de Equipos',     'cas1','porvenc','2026-08-09',false,null],
    ['Campos Rivas Matías',        '17.654.444-3','Administrativo de Contrato','cas1','ok',     '',         false,null],
    ['Vera Contreras Nicole',      '18.765.555-4','Mecánica Diesel',          'cas1','falta',   '',         false,null],
    ['Alarcón Fuentes Pablo',      '19.876.666-5','Supervisor HSE',           'cas1','ok',      '',         false,null],
    ['Donoso Araya Francisca',     '13.987.777-6','Técnica Electromecánica',  'cas1','venc',    '',         false,null],
    ['Rivas Molina Tomás',         '12.098.888-7','Enfermero de Faena',       'cas1','ok',      '',         false,null],

    // ── Repsol · Parque Eólico Antofagasta I ───────────────────
    ['Vergara Muñoz Ignacio',      '14.111.333-5','Técnico de Turbinas Eólicas', 'eol1','ok',      '',         false,null],
    ['Torres Aliaga Marcela',      '15.222.444-6','Supervisora HSE',             'eol1','ok',      '',         false,null],
    ['Bahamóndez Ruiz Esteban',    '16.333.555-7','Operador de Grúa Telescópica','eol1','porvenc', '2026-08-06',false,null],
    ['Concha Rivas Yasna',         '17.444.666-8','Electricista Industrial',     'eol1','ok',      '',         false,null],
    ['Olivares Prieto Ricardo',    '18.555.777-9','Administrador de Contrato',   'eol1','ok',      '',         false,null],
    ['Farías Contreras Camila',    '19.666.888-0','Prevencionista de Riesgos',   'eol1','falta',   '',         false,null],
    ['Gallardo Meza Sebastián',    '13.777.999-1','Técnico en Instrumentación y Control','eol1','venc',    '',false,null],
    ['Riveros Campos Antonia',     '12.888.111-2','Jefa de Terreno',             'eol1','ok',      '',         false,null],
  ];

  // ── Equipos ficticios — Los Pelambres ─────────────────────────────
  // [nombre, patente, tipo, contrato, nivel, vg]
  const DEMO_EQ = [
    ['Volvo FH 500 6x4',          'ABCD-11','Tracto-Camión',   'lp1','ok',      ''],
    ['Mercedes Actros 2653',       'EFGH-22','Tracto-Camión',   'lp1','porvenc','2026-06-28'],
    ['Scania R500 6x4',            'GHIJ-33','Tracto-Camión',   'lp1','ok',      ''],
    ['Randon SR PT CS 0230',       'IJKL-31','Semirremolque',   'lp1','ok',      ''],
    ['Randon SR AL CS 0335',       'MNOP-42','Semirremolque',   'lp1','ok',      ''],
    ['Cometto 31 MS Plataforma',   'KLMN-51','Semirremolque',   'lp1','falta',   ''],
    ['Toyota Hilux 4x4 DX',        'QRST-51','Camioneta',       'lp1','ok',      ''],
    ['Mitsubishi L200 4x4',        'UVWX-61','Camioneta',       'lp1','venc',    ''],
    ['Ford Ranger XLT 4x4',        'WXYZ-71','Camioneta',       'lp1','ok',      ''],
    ['Chevrolet S10 4x4',          'YZAB-81','Camioneta',       'lp1','ok',      ''],
    ['JLG 1930 ES Alzahombre',     'CDEF-81','Alzahombre',      'lp1','ok',      ''],
    ['Genie GS-2032 Tijera',       'DEFG-82','Alzahombre',      'lp1','porvenc','2026-07-20'],
    ['Komatsu PC300LC-11',         'HIJK-91','Retroexcavadora', 'lp1','falta',   ''],
    ['Bus Mercedes Benz OF1721',   'JKLM-01','Bus',             'lp1','ok',      ''],
    ['Camión Aljibe Volvo FMX',    'LMNO-11','Camión Aljibe',   'lp1','ok',      ''],

    // ── Codelco · Andina ──────────────────────────────────────────
    ['Volvo FMX 500',              'ANDA-01','Tracto-Camión',   'and1','ok',      ''],
    ['Ford Ranger 4x4',            'ANDB-02','Camioneta',       'and1','ok',      ''],
    ['Komatsu PC200',              'ANDC-03','Excavadora',      'and1','porvenc','2026-07-25'],
    ['Genie GS-1930',              'ANDD-04','Alzahombre',      'and1','falta',   ''],
    ['Mercedes Actros 2653',       'ANDE-05','Tracto-Camión',   'and1','ok',      ''],
    ['Toyota Hilux 4x4',           'ANDF-06','Camioneta',       'and1','venc',    ''],

    // ── Codelco · El Teniente ─────────────────────────────────────
    ['Scania R500',                'TENA-01','Tracto-Camión',   'ten1','ok',      ''],
    ['Randon Semirremolque',       'TENB-02','Semirremolque',   'ten1','ok',      ''],
    ['Chevrolet S10',              'TENC-03','Camioneta',       'ten1','falta',   ''],
    ['JCB 3CX Retroexcavadora',    'TEND-04','Retroexcavadora', 'ten1','porvenc','2026-07-30'],
    ['Bus Mercedes Benz OF1721',   'TENE-05','Bus',             'ten1','ok',      ''],
    ['Manitou MT-1440',            'TENF-06','Manipulador Telescópico','ten1','venc',      ''],

    // ── Lundin Mining · Candelaria ────────────────────────────────
    ['Volvo FH 460',               'CANA-01','Tracto-Camión',   'can2','ok',      ''],
    ['Ford Ranger',                'CANB-02','Camioneta',       'can2','ok',      ''],
    ['Caterpillar 320',            'CANC-03','Excavadora',      'can2','falta',   ''],
    ['Genie GS-2032',              'CAND-04','Alzahombre',      'can2','porvenc','2026-07-18'],
    ['Mercedes Actros',            'CANE-05','Tracto-Camión',   'can2','ok',      ''],
    ['Toyota Hilux',               'CANF-06','Camioneta',       'can2','venc',    ''],

    // ── Lundin Mining · Caserones ─────────────────────────────────
    ['Scania G410',                'CASA-01','Tracto-Camión',   'cas1','ok',      ''],
    ['Randon Semirremolque',       'CASB-02','Semirremolque',   'cas1','ok',      ''],
    ['Chevrolet S10',              'CASC-03','Camioneta',       'cas1','falta',   ''],
    ['Komatsu PC300',              'CASD-04','Excavadora',      'cas1','porvenc','2026-07-22'],
    ['Bus Yutong',                 'CASE-05','Bus',             'cas1','ok',      ''],
    ['JLG Alzahombre',             'CASF-06','Alzahombre',      'cas1','venc',    ''],

    // ── Repsol · Parque Eólico Antofagasta I ───────────────────
    ['Liebherr LTM 1090',          'EOLA-01','Grúa',            'eol1','ok',      ''],
    ['Toyota Hilux 4x4 SRX',       'EOLB-02','Camioneta',       'eol1','ok',      ''],
    ['Genie GS-3232 Tijera',       'EOLC-03','Alzahombre',      'eol1','porvenc', '2026-08-11'],
    ['Mercedes Actros Pluma',      'EOLD-04','Camión Pluma',    'eol1','falta',   ''],
    ['Sennebogen 683 Horquilla',   'EOLE-05','Grúa Horquilla',  'eol1','ok',      ''],
    ['Caterpillar 140M',           'EOLF-06','Motoniveladora',  'eol1','venc',    ''],
  ];

  // Build personal
  personal = DEMO_PER.map((p,i)=>({
    id:'dp'+i, nombre:p[0], rut:p[1], cargo:p[2], contrato:p[3],
    tstatus:p[4], vg:p[5],
    esConductor:p[6], licencia_interna:p[7],
    emsipor_docs: p[6] ? mkEmsiporDocs(p[7]?p[7].emsipor:'pendiente') : null,
    color:cp[i%cp.length],
    docs:mkDocsLevel('personal',p[4],p[5],CONTRATO_PLAT[p[3]],p[3])
  }));

  // Build equipos
  equipos = DEMO_EQ.map((e,i)=>({
    id:'de'+i, nombre:e[0], rut:e[1], cargo:e[2], contrato:e[3],
    tstatus:e[4], vg:e[5],
    tipo:e[2], patente:e[1], marca:e[0].split(' ')[0], modelo:e[0].split(' ').slice(1).join(' '),
    color:ce[i%ce.length],
    docs:mkDocsLevel('equipo',e[4],e[5],CONTRATO_PLAT[e[3]],e[3])
  }));

  // Empresa docs por contrato — un doc por vencer, uno faltante (cada uno con la plataforma de su mandante)
  empresaState['lp1']  = mkDocs('empresa', planFull('empresa',[{i:6,v:14},{i:9,miss:true}],'lp1'), CONTRATO_PLAT['lp1'], 'lp1');
  empresaState['and1'] = mkDocs('empresa', planFull('empresa',[{i:1,v:20},{i:4,miss:true}],'and1'), CONTRATO_PLAT['and1'], 'and1');
  empresaState['ten1'] = mkDocs('empresa', planFull('empresa',[{i:2,v:25},{i:7,miss:true}],'ten1'), CONTRATO_PLAT['ten1'], 'ten1');
  empresaState['can2'] = mkDocs('empresa', planFull('empresa',[{i:0,v:16},{i:5,miss:true}],'can2'), CONTRATO_PLAT['can2'], 'can2');
  empresaState['cas1'] = mkDocs('empresa', planFull('empresa',[{i:3,v:22},{i:8,miss:true}],'cas1'), CONTRATO_PLAT['cas1'], 'cas1');
  empresaState['eol1'] = mkDocs('empresa', planFull('empresa',[{i:4,v:18},{i:0,miss:true}],'eol1'), CONTRATO_PLAT['eol1'], 'eol1');
}


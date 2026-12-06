/* =================== DOCUMENTOS DE EJEMPLO =================== */
/* Laboratorios y talleres aceptados por Minera Los Pelambres */
const LAB_MEDICOS_MLP=[
  {nom:'Centro Asistencial Parque Las Américas',loc:'Lampa, RM',cert:'Autorizado ACHS'},
  {nom:'Clínica Médica Serena Norte',loc:'La Serena, IV Región',cert:'Autorizado MLP 2024'},
  {nom:'IST — Instituto de Seguridad del Trabajo',loc:'Coquimbo, IV Región',cert:'Convenio MLP'},
  {nom:'Mutual de Seguridad C.Ch.C.',loc:'Santiago y regiones',cert:'Nacional'},
  {nom:'Centro Médico Alto del Norte SpA',loc:'Illapel, IV Región',cert:'Autorizado MLP 2025'},
  {nom:'ACHS — Asoc. Chilena de Seguridad',loc:'Nacional',cert:'Nacional'},
];
const TALLERES_MLP=[
  {nom:'Tecno-Maq Servicios Industriales Ltda.',loc:'Salamanca, IV Región',cert:'Autorizado MLP — Tracto-camiones y semirremolques'},
  {nom:'SINCA Ingeniería y Mantención SpA',loc:'La Serena, IV Región',cert:'Autorizado MLP — Equipos de levante y alzahombres'},
  {nom:'Taller Autorizado Volvo Norte',loc:'Coquimbo, IV Región',cert:'Concesionario oficial — Tracto-camiones Volvo'},
  {nom:'CertiFaena Ltda.',loc:'Santiago y IV Región',cert:'Certificados de Operatividad y Láminas'},
  {nom:'Mantención del Norte SpA',loc:'Salamanca / La Serena',cert:'Autorizado MLP — Camionetas 4x4 y buses'},
  {nom:'Taller Mercedes-Benz Trucks Norte',loc:'La Serena, IV Región',cert:'Concesionario oficial — Mercedes-Benz'},
];
const PROVEEDORES_GPS_MLP=[
  {nom:'Wisetrack Chile S.A.',loc:'Nacional',cert:'Integración directa SIGA/MLP'},
  {nom:'MiFlota GPS Ltda.',loc:'Santiago — soporte remoto',cert:'Homologado MLP 2025'},
  {nom:'SafeTrack Systems SpA',loc:'La Serena, IV Región',cert:'Homologado MLP — API SIGA'},
];

const EJEMPLOS={
  contrato:{
    nombre:'Contrato de Trabajo',
    ref:'Contrato de Trabajo.pdf · Anexo Contrato.pdf',
    campos:[['Empleador','Tiex SpA'],['RUT empleador','76.543.210-9'],['Representante legal','Administrador Tiex SpA'],['Trabajador','[Nombre trabajador]'],['RUT trabajador','[RUT]'],['Cargo','Conductor de Camión'],['Faena','Minera Los Pelambres'],['Fecha inicio','01-01-2026'],['Tipo','Plazo Fijo / Indefinido'],['Renovación','No'],['N° contrato MLP','4530058051']],
    notas:['✓ Firmado por ambas partes','✓ Timbre o sello empresa','✓ Indicar N° contrato con el mandante','✓ Cargo debe coincidir con el registrado en SIGA'],
    tip:'El contrato debe mencionar explícitamente la faena (Los Pelambres) y el N° de contrato con el mandante (MLP). Sin esto SIGA no valida la relación laboral. El Anexo de Contrato de Faena es un documento separado y también obligatorio.'},
  examen:{
    nombre:'Certificado de Salud y Examen de Altura',
    ref:'Certificado de Salud.pdf',
    campos:[['Centro asistencial','Centro Asistencial Parque Las Américas'],['Folio','0005579540'],['Empresa','Tiex SpA'],['Trabajador','[Nombre trabajador]'],['Cargo evaluado','Conductor de Camión'],['Fecha evaluación','[Fecha]'],['Resultado','APTO'],['Altitud evaluada','≥ 2.400 msnm (Los Pelambres)'],['Validez','12 meses']],
    notas:['✓ Centro debe estar en la lista de autorizados MLP','✓ Resultado explícito: APTO / NO APTO','✓ Altitud mínima evaluada: 2.400 msnm','✓ Folio y sello del centro médico visibles','✓ Vigencia de 12 meses desde la evaluación'],
    labs:LAB_MEDICOS_MLP,
    tip:'Los Pelambres exige evaluación de salud con aptitud para altura ≥ 2.400 msnm. El centro médico debe estar en la lista autorizada. La evaluación con resultado NO APTO impide el acceso a la faena.'},
  altura:{
    nombre:'Examen de Altura Geográfica',
    ref:'Certificado de Salud.pdf',
    campos:[['Centro asistencial','[Autorizado MLP]'],['Aptitud','APTO sobre 2.400 msnm'],['Saturación O₂ basal','≥ 92%'],['Tensión arterial','Normal'],['ECG','Normal'],['Validez','12 meses']],
    notas:['✓ Altitud evaluada debe ser ≥ 2.400 msnm','✓ Incluir ECG y saturación O₂','✓ Centro en lista MLP autorizada','✓ Firma médico con matrícula visible'],
    labs:LAB_MEDICOS_MLP,
    tip:'Sin este certificado no se puede ingresar a la faena. Se renueva cada 12 meses. Si el trabajador ha tenido episodios de mal de altura, puede requerir evaluación adicional.'},
  induccion:{
    nombre:'Inducción Hombre Nuevo — SSO MLP',
    ref:'Inducción Hombre Nuevo.pdf',
    campos:[['Nombre curso','INDUCCION SSO MLP'],['Relator','SERCOL'],['Plataforma','Academia MLP'],['Resultado','APROBADO'],['Nota','96%'],['Vigencia','24 meses'],['N° intentos','3 oportunidades'],['Duración online','Autoguiado'],['Faena','Los Pelambres']],
    notas:['✓ Puntaje mínimo aprobatorio: 70%','✓ El certificado lo emite directamente Academia MLP','✓ Nombre y RUT deben coincidir con SIGA','✓ Vigencia: 24 meses desde la aprobación','✓ No se acepta certificado de otra faena'],
    tip:'La inducción SSO MLP se toma online en la plataforma Academia MLP. El trabajador tiene 3 intentos. El certificado es emitido automáticamente por la plataforma al aprobar y se valida directo en SIGA.'},
  odi:{
    nombre:'ODI — Obligación de Informar los Riesgos Laborales',
    ref:'ODI.pdf',
    campos:[['Base legal','DS 44 / Art. 15'],['Cargo','Conductor de Camión'],['Empresa','Tiex SpA'],['RUT empresa','76.543.210-9'],['Faena','Minera Los Pelambres'],['N° contrato','4530058051'],['Área','Operaciones'],['Firma trabajador','Sí'],['Testigo','Supervisor'],['Fecha','[Fecha ingreso]']],
    notas:['✓ Debe mencionar N° de contrato MLP','✓ Firmado por trabajador y supervisor','✓ Indicar hora inicio y término de la charla','✓ Describir los riesgos específicos del cargo','✓ Se debe actualizar ante nuevos riesgos'],
    tip:'Documento legal obligatorio (DS 44). Informa los riesgos laborales específicos del cargo y la faena. Debe hacerse al ingreso y actualizarse ante cambios en las condiciones de trabajo. Sin firma del trabajador no es válido.'},
  rioshs:{
    nombre:'Reglamento Interno de Orden, Higiene y Seguridad (RIOHS)',
    ref:'Reglamento Interno.pdf',
    campos:[['Empresa','Tiex SpA'],['Entregado a DT','Sí'],['Registro SEREMI Salud','Sí'],['Versión vigente','2025'],['Firma recepción','Trabajador'],['Vigencia','Permanente (actualizar ante cambios)']],
    notas:['✓ Debe estar entregado a la Dirección del Trabajo','✓ Firmado y recibido por el trabajador','✓ Versión actualizada (año vigente)','✓ Incluir normas de conducta en faena minera'],
    tip:'El trabajador debe recibir y firmar el RIOHS al inicio de la relación laboral. La versión entregada debe estar registrada en la DT. Sin este documento el trabajador no puede ingresar a faena.'},
  curso:{
    nombre:'Certificado Manejo a la Defensiva y Alta Montaña',
    ref:'Manejo a la Defensiva.pdf',
    campos:[['N° certificado','22-707182'],['Trabajador','[Nombre trabajador]'],['Curso','Manejo a la Defensiva y Alta Montaña'],['OTEC','[Autorizado SENCE]'],['Duración','16 horas'],['Validez','2 años'],['Relator','Instructor certificado']],
    notas:['✓ N° certificado visible','✓ Nombre y RUT del trabajador correctos','✓ Firma y sello del relator / OTEC','✓ Incluir módulo Alta Montaña (específico MLP)','✓ Vigencia 2 años desde la aprobación'],
    tip:'Los Pelambres exige el módulo de Alta Montaña incluido en el curso. No se acepta certificado solo de "Manejo Defensivo" sin el módulo de montaña. El curso debe impartirlo un OTEC con código SENCE vigente.'},
  irlmina:{
    nombre:'Certificado IRL Mina y Chancado',
    ref:'IRL Mina y Chancado.pdf',
    campos:[['N° certificado','22-632457'],['Trabajador','[Nombre trabajador]'],['Curso','IRL Mina y Chancado'],['Plataforma','Academia MLP'],['Nota','Aprobado'],['Vigencia','1 año'],['Faena','Los Pelambres']],
    notas:['✓ Emitido por Academia MLP (plataforma oficial)','✓ N° certificado visible','✓ Vigencia 1 año — renovar antes de vencer','✓ Nombre y RUT deben coincidir con SIGA'],
    tip:'IRL (Instructivo de Riesgos Laborales) específico para las áreas de Mina y Chancado. Disponible en Academia MLP. Vigencia de solo 1 año — ¡renovar con tiempo! Sin este certificado el trabajador no puede operar en esas áreas.'},
  consentimiento:{
    nombre:'Consentimiento Alcohol y Drogas',
    ref:'Consentimiento Alcohol y Drogas.pdf',
    campos:[['Trabajador','[Nombre trabajador]'],['RUT','[RUT]'],['Empresa','Tiex SpA'],['Fecha','[Fecha firma]'],['Firma trabajador','Sí'],['Aceptación controles aleatorios','Sí']],
    notas:['✓ Firma original del trabajador','✓ Fecha de firma (no anterior al contrato)','✓ No requiere notario — es declaración jurada simple','✓ Una copia para la empresa, una para SIGA'],
    tip:'El trabajador declara aceptar controles aleatorios de alcohol y drogas. Sin este documento firmado no se puede ingresar a Los Pelambres. Se firma una sola vez (no se renueva salvo cambio de empleador).'},
  residencia:{
    nombre:'Certificado de Residencia (Cartola Hogar)',
    ref:'Certificado de Residencia.pdf',
    campos:[['Emisor','Registro Social de Hogares'],['N° folio','[Folio único]'],['Trabajador','[Nombre trabajador]'],['Dirección','[Dirección actualizada]'],['Última actualización','[Fecha]'],['Tramo vulnerabilidad','[Tramo]']],
    notas:['✓ Emitido desde plataforma RSH (chileatiende.gob.cl)','✓ No mayor a 3 meses de antigüedad','✓ Dirección debe coincidir con la del contrato','✓ Documento opcional — verificar si lo pide el contrato'],
    tip:'La Cartola Hogar del RSH (Registro Social de Hogares) es la forma estándar de acreditar residencia. Es gratis y se descarga desde www.chileatiende.gob.cl. No mayor a 3 meses de emisión.'},
  finiquito:{
    nombre:'Finiquito Empresa Anterior',
    ref:'Finiquito anterior.pdf',
    campos:[['Empresa anterior','[Nombre empresa]'],['Fecha término','[Fecha]'],['Causal','[Artículo 159/160/161]'],['Firma trabajador','Sí'],['Ratificado ante notario','Sí (recomendado)'],['Montos pagados','Incluidos']],
    notas:['✓ Firmado por ambas partes','✓ Idealmente ratificado ante notario o Inspector DT','✓ Causal de despido visible','✓ Liquidación de haberes incluida','✓ Documento opcional — solo si lo exige el contrato'],
    tip:'El finiquito anterior acredita que el trabajador no tiene obligaciones pendientes con empleadores anteriores. No siempre es obligatorio, pero cuando Los Pelambres lo pide, debe estar notariado.'},
  estudios:{
    nombre:'Certificado de Estudios',
    ref:'Certificado Estudios.pdf',
    campos:[['Establecimiento','[Nombre colegio/universidad]'],['Título / nivel','[Indicar]'],['Año egreso','[Año]'],['RUT alumno','[RUT trabajador]'],['Estado','Original o copia legalizada']],
    notas:['✓ Emitido por el establecimiento educacional','✓ Nombre completo sin abreviaturas','✓ Para técnicos: indicar especialidad','✓ Puede pedirse copia autorizada ante notario'],
    tip:'Requerido para cargos especializados (técnicos, operadores calificados). El nivel de estudios debe ser acorde al cargo. Se puede reemplazar por licencia de conducir profesional en cargos de conductor.'},
  licencia:{
    nombre:'Licencia Municipal de Conducir',
    ref:'Licencia de Conducir',
    campos:[['Clase','A2 / A3 / B / C1 (según equipo)'],['Municipalidad emisora','—'],['N° licencia','—'],['Vigencia','Según control en RC'],['Restricciones','Ninguna (verificar)']],
    notas:['✓ Clase adecuada para el equipo asignado (tracto = A3)','✓ Sin restricciones que impidan el cargo','✓ Vigente al momento de ingreso','✓ Para conductores de camión: Clase A2 o A3'],
    tip:'Para conductores de tracto-camiones se requiere Clase A3. Camionetas requieren B o C1. Verificar en el Registro Civil que no tenga suspensiones vigentes. La clase debe coincidir con el equipo declarado en SIGA.'},
  psico:{
    nombre:'Psicosensométrico Riguroso',
    ref:'Psicosensométrico',
    campos:[['Centro','[Autorizado Sernageomin]'],['Resultado','APTO'],['Pruebas','Reflejos, visión periférica, psicomotricidad, tiempo reacción'],['Validez','2 años'],['Tipo','Riguroso (no estándar)']],
    notas:['✓ Tipo RIGUROSO — no se acepta el estándar','✓ Centro autorizado por Sernageomin','✓ Incluir informe psicológico completo','✓ Validez 2 años — igual que la LIM'],
    labs:LAB_MEDICOS_MLP,
    tip:'Para la LIM (Licencia Interna de Mina) se exige el psicosensométrico RIGUROSO, que incluye evaluación psicológica completa y pruebas de campo visual, tiempo de reacción y psicomotricidad fina. El estándar no es válido para este proceso.'},
  f07:{
    nombre:'Solicitud AIC Mina (Formulario EMSIPOR)',
    ref:'Formulario AIC',
    campos:[['Tipo','AIC — Autorización Ingreso Conductor'],['Empresa','Tiex SpA'],['N° contrato','TIEX-MLP-TOP-2026'],['Conductor','[Nombre trabajador]'],['RUT','[RUT]'],['Tipo vehículo','[Según equipo asignado]'],['Área mina autorizada','Mina, Chancado, Depósito de Relaves'],['Plataforma','SIGA']],
    notas:['✓ Completar en sistema SIGA por el área de Acreditación','✓ Adjuntar todos los documentos EMSIPOR antes de enviar','✓ El supervisor de turno debe validar la solicitud','✓ Requiere aprobación del Jefe de Turno Mina'],
    tip:'La Solicitud AIC es el formulario de inicio del trámite de Licencia Interna de Mina. Se ingresa directamente en SIGA por el encargado de acreditación de Tiex SpA. Sin esta solicitud aprobada, el resto de los documentos no se pueden procesar en EMSIPOR.'},
  revtec:{
    nombre:'Revisión Técnica',
    ref:'Revisión Técnica MTT',
    campos:[['Planta','Autorizada MTT'],['Tipo equipo','[Tracto / camioneta / bus]'],['Resultado','APROBADA'],['Fecha revisión','[Fecha]'],['Próxima revisión','[Fecha]'],['N° planta','—']],
    notas:['✓ Planta certificada por MTT','✓ No se acepta "con observaciones"','✓ Tracto-camiones: revisión anual','✓ Camionetas: según año del vehículo'],
    tip:'La revisión técnica debe estar aprobada (no "con observaciones"). Los tracto-camiones tienen revisión anual independiente del año de fabricación. Verificar que el N° de placa coincida exactamente con el SIGA.'},
  soap:{
    nombre:'Seguro Obligatorio de Accidentes Personales (SOAP)',
    campos:[['Compañía aseguradora','[Nombre aseguradora]'],['Vehículo asegurado','[Patente]'],['Cobertura','Daños a terceros'],['Vigencia','Anual (enero a diciembre)'],['N° póliza','—']],
    notas:['✓ Vigente al momento de ingreso a faena','✓ Patente debe coincidir con SIGA','✓ No se acepta SOAP expirado ni de otro vehículo','✓ Renovación anual (año calendario)'],
    tip:'Renovación anual obligatoria en enero. Si el SOAP vence mientras el equipo está activo en faena, debe renovarse de inmediato — Los Pelambres no admite equipos sin SOAP vigente en sus instalaciones.'},
  gps:{
    nombre:'Certificado de Incorporación Multiflota GPS MLP',
    campos:[['Proveedor GPS','[Homologado MLP]'],['Patente equipo','[Patente]'],['Tipo','Seguimiento satelital en tiempo real'],['Integración SIGA','Sí'],['Estado','Activo'],['Período cobertura','[Fecha inicio – fin]']],
    notas:['✓ Proveedor en lista homologada MLP','✓ GPS instalado y verificado por el proveedor','✓ Señal activa en zona mina','✓ Integración con plataforma SIGA verificada'],
    talleres:PROVEEDORES_GPS_MLP,
    tallerLabel:'Proveedores GPS homologados por MLP',
    tip:'Los Pelambres exige GPS con integración a su plataforma SIGA para seguimiento en tiempo real dentro de la faena. Solo se aceptan proveedores de la lista homologada. El certificado debe indicar el período de cobertura del servicio.'},
  mantencion:{
    nombre:'Certificado de Mantenciones y Operatividad',
    campos:[['Taller','[Autorizado MLP]'],['Tipo servicio','Mantención preventiva + operatividad'],['Equipo','[Marca / Modelo / Patente]'],['Km / Horas al servicio','[Indicar]'],['Último servicio','[Fecha]'],['Próximo servicio','[Fecha]'],['Resultado inspección','APTO para operar']],
    notas:['✓ Taller en lista autorizada MLP','✓ Firma y timbre del mecánico responsable','✓ Indicar próxima fecha de mantención','✓ Para equipos de levante: incluir prueba de carga','✓ Vigencia máxima del certificado: 3 meses'],
    talleres:TALLERES_MLP,
    tallerLabel:'Talleres autorizados por Minera Los Pelambres',
    tip:'Los Pelambres exige que las mantenciones y certificados de operatividad sean emitidos por talleres de su lista autorizada. Un certificado de taller no autorizado será rechazado en garita. Vigencia máxima: 3 meses.'},
  seguro:{
    nombre:'Seguro Responsabilidad Civil',
    campos:[['Compañía','[Aseguradora]'],['Asegurado','Tiex SpA'],['Monto cobertura','UF 5.000 mínimo'],['Tipo','Responsabilidad civil daños a terceros'],['Vigencia','Anual']],
    notas:['✓ Monto mínimo: UF 5.000 (verificar bases del contrato)','✓ Póliza a nombre de la empresa contratista','✓ Vigente durante toda la ejecución del contrato','✓ Certificado de vigencia, no la póliza completa'],
    tip:'El monto mínimo de cobertura está definido en las bases del contrato MLP. Generalmente UF 5.000 para transporte general. Verificar si el contrato exige cobertura adicional para cargas peligrosas.'},
  f30:{
    nombre:'Certificado F30-1 (Obligaciones Laborales y Previsionales)',
    campos:[['Emisor','Dirección del Trabajo'],['Estado','Sin deudas'],['Empresa','Tiex SpA'],['RUT','76.543.210-9'],['Validez','30 días corridos']],
    notas:['✓ Emitido desde www.dt.gob.cl','✓ Vigencia solo 30 días — solicitar cerca de la entrega','✓ Estado: "Sin deudas" (cualquier deuda bloquea)','✓ Incluir todas las sucursales de la empresa'],
    tip:'¡Atención! El F30-1 vence a los 30 días. Solicitar el día antes de presentarlo. Si la empresa tiene deudas previsionales, MLP puede retener pagos hasta regularizar. Se descarga gratis desde www.dt.gob.cl.'},
  mutual:{
    nombre:'Certificado Ley 16.744 (Adhesión Mutualidad)',
    campos:[['Organismo administrador','Mutual de Seguridad / ACHS / IST'],['Empresa','Tiex SpA'],['Ley','16.744'],['Estado','Vigente'],['Trabajadores cubiertos','Todos los del contrato']],
    notas:['✓ Todos los trabajadores del contrato deben estar cubiertos','✓ Emitido por el organismo administrador','✓ Indica N° de adherentes activos','✓ Sin este certificado no se puede iniciar operaciones'],
    tip:'Acredita que la empresa está adherida a la Ley 16.744 (Seguro de Accidentes del Trabajo). Sin este certificado MLP no permite el inicio de actividades. Los trabajadores subcontratados también deben estar cubiertos.'},
  rioshs:{
    nombre:'Reglamento Interno de Orden, Higiene y Seguridad (RIOHS)',
    campos:[['Empresa','Tiex SpA'],['Entregado a DT','Sí'],['Registro SEREMI Salud','Sí'],['Versión','[Año vigente]'],['Firma recepción','Trabajador'],['Vigencia','Permanente']],
    notas:['✓ Debe entregarse a la DT (registro obligatorio)','✓ Cada trabajador debe firmarlo al ingresar','✓ Versión actualizada — revisar anualmente','✓ Incluir normas específicas de faena minera'],
    tip:'La versión entregada al trabajador debe ser la misma registrada en la DT. MLP puede pedir el acuse de recibo de la DT como comprobante. Actualizar el RIOHS ante cambios en la ley o en las condiciones de trabajo.'},
  programa:{
    nombre:'Programa de Prevención de Riesgos (SSO)',
    campos:[['Responsable','Experto en Prevención (acreditado)'],['N° registro','—'],['Vigencia','Anual'],['Faena cubierta','Los Pelambres'],['Firma responsable','Sí']],
    notas:['✓ Firmado por Experto en Prevención con registro vigente','✓ Adaptado a la faena específica (Los Pelambres)','✓ Incluir matriz de riesgos del contrato','✓ Vigencia anual — renovar cada año'],
    tip:'El programa debe ser específico para la faena y el tipo de servicio. Un programa genérico puede ser rechazado por el área SSO de MLP. Incluir procedimientos de emergencia propios de alta montaña.'},
  sii:{
    nombre:'Copia Carta Inicio de Actividades (SERNAGEOMIN)',
    campos:[['Emisor','SERNAGEOMIN'],['Empresa','Tiex SpA'],['Giro autorizado','Transporte minero'],['Región','IV Región de Coquimbo'],['Estado','Vigente']],
    notas:['✓ Solo empresas que ingresan por primera vez a la faena','✓ Vigente y con sello original SERNAGEOMIN','✓ Giro debe incluir "transporte en faenas mineras"','✓ Solicitar en oficina regional SERNAGEOMIN Coquimbo'],
    tip:'Requerido por MLP al iniciar operaciones. Acredita que la empresa está autorizada para operar en faenas mineras ante el organismo regulador. El giro declarado ante SERNAGEOMIN debe coincidir con el tipo de servicio del contrato.'},
  circulacion:{
    nombre:'Permiso de Circulación',
    campos:[['Municipalidad emisora','[Municipalidad]'],['Patente','[Patente equipo]'],['Tipo vehículo','[Tracto / camioneta / bus]'],['Vigencia','Anual'],['Fecha renovación','Marzo o Junio (según tipo)']],
    notas:['✓ Año vigente — no se acepta vencido','✓ Patente debe coincidir con el registro en SIGA','✓ Para semirremolques: permiso de circulación propio','✓ Pesados: renovación en junio'],
    tip:'Los tractocamiones y semirremolques renuevan en junio; camionetas y buses en marzo-mayo. El permiso del semirremolque es independiente del tracto. Sin permiso vigente el equipo no puede ingresar a garita.'},
  extintor:{
    nombre:'Certificado de Láminas (Mica/Tapas)',
    campos:[['Equipo','[Patente]'],['Tipo','Láminas retro-reflectantes'],['Norma','DS 158 / estándar MLP'],['Inspector','[Taller autorizado MLP]'],['Vigencia','1 año']],
    notas:['✓ Láminas sin roturas, suciedad o decoloración','✓ Posición exacta según estándar MLP (plano de laminado)','✓ Emitido por taller en lista autorizada MLP','✓ Vigencia 1 año — revisar al renovar mantención'],
    talleres:TALLERES_MLP,
    tallerLabel:'Talleres autorizados para certificar láminas en MLP',
    tip:'Los Pelambres tiene un estándar propio de laminado para vehículos en faena (colores, posición y tamaño de láminas según tipo de equipo). Solicitar el plano de laminado al área de Acreditación MLP antes de certificar.'},
  barra:{
    nombre:'Certificado Barra Antivuelcos (Roll Bar)',
    campos:[['Aplica a','Camionetas doble cabina en área Mina'],['Tubo','Ø ≥ 50 mm, espesor ≥ 3 mm'],['Certificado','Fabricante o taller certificado'],['Soldadura','Inspeccionada'],['Anclaje','Estructura de chasis']],
    notas:['✓ Obligatoria para camionetas que ingresan al área Mina','✓ Certificado del fabricante o soldador calificado','✓ Tubo de acero (no hierro colado)','✓ Verificar que no obstruya visibilidad trasera'],
    talleres:TALLERES_MLP,
    tallerLabel:'Talleres autorizados para instalar y certificar barras en MLP',
    tip:'Solo aplica a camionetas de doble cabina que operan dentro del área Mina. En superficie (acceso, oficinas) no es obligatoria. El Roll Bar debe estar instalado correctamente — no se acepta barra "postiza" o desmontable.'},
  checklist:{
    nombre:'Inspección Visual (Check List de Garita)',
    campos:[['Revisor','Inspector Protección Industrial MLP'],['Garita','Principal / Sector Mina'],['Resultado','Aprobado'],['Observaciones','[Indicar si hay]'],['Próxima revisión','[Según programa]']],
    notas:['✓ Se realiza en garita al ingresar por primera vez','✓ Inspector MLP revisa el equipo en presencia del conductor','✓ Cualquier observación debe corregirse antes del ingreso','✓ El resultado se registra en SIGA automáticamente'],
    tip:'La inspección visual de garita es el último paso antes del ingreso. El inspector verifica láminas, GPS activo, extintores, documentación en cabina y estado general del vehículo. Si hay observaciones el equipo queda en cuarentena hasta corregir.'},
  gases:{
    nombre:'Certificado Emisión de Gases',
    campos:[['Planta revisión','[Autorizada MTT]'],['Resultado','APROBADO'],['Equipo','[Patente]'],['Validez','Según revisión técnica']],
    notas:['✓ Se obtiene junto a la revisión técnica','✓ Niveles de CO, HC y NOx dentro de norma','✓ Para equipos diesel: verificar opacímetro'],
    tip:'Se obtiene como parte de la revisión técnica vehicular. Para camiones diesel, el nivel de opacidad de humos debe estar dentro de norma EURO 3 como mínimo (MLP puede exigir EURO 5 para equipos nuevos).'},
  psico:{
    nombre:'Psicosensométrico Riguroso',
    campos:[['Centro','[Autorizado Sernageomin/MLP]'],['Resultado','APTO'],['Pruebas','Reflejos, visión, psicomotricidad, atención'],['Tipo','Riguroso (no estándar)'],['Validez','2 años']],
    notas:['✓ Tipo RIGUROSO — el estándar no es válido para LIM','✓ Centro en lista autorizada','✓ Informe psicológico adjunto','✓ Validez 2 años (igual que la LIM)'],
    labs:LAB_MEDICOS_MLP,
    tip:'Para la LIM se exige el psicosensométrico RIGUROSO, que incluye evaluación psicológica completa además de las pruebas físicas estándar. El tipo estándar NO es válido para este proceso.'},
};


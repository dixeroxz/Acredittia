"""Datos semilla idempotentes: catálogos, admin y empresa demo."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import (
    Company, DocEjemplo, Faena, FaenaPlataforma, RequisitoTemplate,
    RequisitoTerreno, User,
)
from .security import hash_password

FAENAS = [
    ("Los Pelambres", "Antofagasta Minerals", "AMSA", "Coquimbo", "#1f6f54", -31.72, -70.49),
    ("Minera Centinela", "Antofagasta Minerals", "AMSA", "Antofagasta", "#8a5a00", -22.97, -69.09),
    ("Zaldívar", "Antofagasta Minerals", "AMSA", "Antofagasta", "#7a3030", -24.20, -69.05),
    ("Antucoya", "Antofagasta Minerals", "AMSA", "Antofagasta", "#3a5f8a", -22.63, -69.85),
    ("Candelaria", "Lundin Mining", "Lundin", "Atacama", "#795c9c", -27.51, -70.29),
    ("Caserones", "Lundin Mining", "Lundin", "Atacama", "#2f7d8a", -28.03, -69.28),
    ("Andina", "Codelco", "Codelco", "Valparaíso", "#b04a17", -33.15, -70.25),
    ("El Teniente", "Codelco", "Codelco", "O'Higgins", "#5f7a30", -34.09, -70.35),
]

PLATAFORMAS = {
    "Los Pelambres": ["SIGA", "DIRECTIC", "SGES", "Academia MLP", "EMSIPOR"],
    "Minera Centinela": ["SIGA", "INTELICONTROL"],
    "Zaldívar": ["WEBCONTROL"],
    "Antucoya": ["SIGA", "INTELICONTROL"],
    "Candelaria": ["WEBCONTROL"],
    "Caserones": ["WEBCONTROL", "SUCAL"],
    "Andina": ["META CONTRATAS", "WEBCONTROL"],
    "El Teniente": ["META CONTRATAS", "WEBCONTROL"],
}

REQ_EMPRESA = [
    ("Contrato de Servicio", True, "contrato", "legal", None),
    ("Estrategias de Control SSO", True, "estrategias", "certificacion", None),
    ("Declaración Representante Legal", True, "declaracion", "legal", None),
    ("Reunión de Arranque", True, "reunion", "certificacion", None),
    ("Programa de Trabajo SSO", True, "programa", "certificacion", 12),
    ("Copia Carta Inicio Actividades SERNAGEOMIN", True, "sii", "legal", None),
    ("Matriz de Riesgo", True, "matriz", "tecnico", 12),
    ("Procedimiento de Emergencia", True, "emergencia", "tecnico", None),
    ("Certificado Ley 16.744", True, "mutual", "legal", 1),
    ("Jornada Excepcional de Trabajo", False, "jornada", "legal", None),
]
REQ_PERSONAL = [
    ("Cédula de Identidad", True, "cedula", "legal", None),
    ("Contrato de Trabajo", True, "contrato", "legal", None),
    ("Anexo Contrato", True, "anexo", "legal", None),
    ("Certificado de Salud y Examen de Altura", True, "altura", "medico", 12),
    ("Inducción Hombre Nuevo", True, "induccion", "capacitacion", 24),
    ("Reglamento Interno", True, "rioshs", "legal", None),
    ("Certificado de Estudios", True, "estudios", "legal", None),
    ("Finiquito Anterior", False, "finiquito", "legal", None),
    ("Consentimiento Alcohol y Drogas", True, "consentimiento", "legal", 12),
    ("ODI Curso COVID", True, "odi", "capacitacion", None),
    ("Certificado de Residencia", False, "residencia", "legal", 6),
    ("IRL Mina y Chancado", True, "irlmina", "capacitacion", 12),
    ("Manejo Defensivo", True, "curso", "capacitacion", 24),
]
REQ_EQUIPO = [
    ("Permiso de Circulación", True, "circulacion", "legal", 12),
    ("SOAP", True, "soap", "legal", 12),
    ("Revisión Técnica", True, "revtec", "tecnico", 12),
    ("GPS", True, "gps", "tecnico", None),
    ("Certificado Incorporación Multiflota GPS MLP", True, "gps", "tecnico", None),
    ("Certificado de Láminas", True, "extintor", "tecnico", None),
    ("Inspección Visual", True, "checklist", "tecnico", 6),
    ("Certificado de Mantenciones", True, "mantencion", "tecnico", 6),
    ("Certificado de Operatividad", True, "mantencion", "tecnico", 12),
    ("Certificado Barra Antivuelcos", False, "barra", "tecnico", None),
]
REQ_EMSIPOR = [
    ("Solicitud AIC Mina", True, "f07", "certificacion", None, "SIGA"),
    ("Fotografía Trabajador", True, "foto", "certificacion", None, "SIGA"),
    ("Licencia Municipal de Conducir", True, "licencia", "legal", None, "SIGA"),
    ("Hoja de Vida del Conductor", True, "hojavida", "legal", 1, "SIGA"),
    ("Psicosensométrico Riguroso", True, "psico", "medico", 24, "DIRECTIC"),
    ("Curso Manejo Defensivo y Alta Montaña", True, "curso", "capacitacion", 24, "Academia MLP"),
    ("Examen Práctico Mina", True, "practica", "capacitacion", None, "EMSIPOR"),
    ("Anexo Faena", True, "anexofaena", "legal", None, "EMSIPOR"),
    ("Anexo Mina", True, "anexomina", "legal", None, "EMSIPOR"),
]

EJEMPLOS = [
    ("cedula", "Cédula de Identidad", "Registro Civil",
     [["Nombre", "Nombre completo, como en el documento"],
      ["RUT", "Debe coincidir con el del trabajador"],
      ["Nacionalidad", "Chilena u otra"],
      ["Vencimiento", "Fecha de vigencia de la cédula"]],
     "Debe verse el frente, la foto y la fecha de vencimiento. El nombre y el RUT tienen que coincidir con el trabajador."),
    ("anexo", "Anexo de Contrato", "Código del Trabajo",
     [["Trabajador", "Nombre y RUT"],
      ["Contrato", "Debe referir el contrato de trabajo"],
      ["Faena", "Faena donde prestará servicios"],
      ["Vigencia", "Fechas del anexo"]],
     "Debe estar firmado y referir el contrato de trabajo y la faena. Es un documento distinto del contrato."),
    ("contrato", "Contrato de Trabajo", "Código del Trabajo",
     [["Empleador", "Razón social y RUT"], ["Trabajador", "Nombre y RUT"]],
     "Debe estar firmado por ambas partes."),
    ("altura", "Certificado de Salud y Examen de Altura", "DS 594 / Estándar MLP",
     [["Resultado", "APTO / NO APTO"], ["Validez", "12 meses"]],
     "Solo centros médicos homologados por la faena."),
    ("induccion", "Inducción Hombre Nuevo", "Estándar del mandante",
     [["Vigencia", "24 meses"]], None),
    ("soap", "Seguro Obligatorio SOAP", "Ley 18.490",
     [["Vigencia", "Anual"], ["Patente", "Debe coincidir"]], None),
    ("revtec", "Revisión Técnica", "MTT",
     [["Vigencia", "Anual"]], None),
    ("psico", "Examen Psicosensométrico Riguroso", "Estándar EMSIPOR",
     [["Vigencia", "2 años"]], None),
    ("licencia", "Licencia Municipal de Conducir", "Ley de Tránsito",
     [["Clase", "Según tipo de vehículo"]], None),
    ("mutual", "Certificado Ley 16.744 (Adhesión Mutualidad)", "Mutualidad",
     [["Organismo administrador", "Mutual de Seguridad / ACHS / IST"],
      ["Empresa", "Razón social y RUT"],
      ["Ley", "16.744"],
      ["Estado", "Vigente"],
      ["Trabajadores cubiertos", "Todos los del contrato"]],
     "Acredita que la empresa está adherida a la Ley 16.744 (Seguro de Accidentes del Trabajo). Sin este certificado no se puede iniciar operaciones. Los trabajadores subcontratados también deben estar cubiertos."),
    ("estrategias", "Estrategias de Control de Seguridad y Salud Ocupacional", "Estándar SSO",
     [["Responsable", "Experto en prevención"], ["Faena", "Faena del contrato"], ["Vigencia", "Anual"]],
     "Debe describir cómo la empresa controla los riesgos del servicio en esa faena, no un plan genérico."),
    ("declaracion", "Declaración del Representante Legal", "Poder de representación",
     [["Representante", "Nombre y RUT"], ["Empresa", "Razón social"], ["Poder", "Vigente"]],
     "Quien firma debe tener poder suficiente para representar a la empresa ante el mandante."),
    ("reunion", "Reunión de Arranque", "Acta de inicio",
     [["Fecha", "Inicio del servicio"], ["Asistentes", "Mandante y empresa"], ["Acuerdos", "Compromisos de seguridad"]],
     "Deja constancia del inicio del servicio y de los compromisos acordados con el mandante."),
    ("sii", "Copia Carta Inicio de Actividades SERNAGEOMIN", "SERNAGEOMIN",
     [["Emisor", "SERNAGEOMIN"], ["Giro", "Debe incluir el servicio del contrato"], ["Estado", "Vigente"]],
     "Acredita que la empresa está autorizada para operar en faenas mineras. El giro debe coincidir con el servicio del contrato."),
    ("matriz", "Matriz de Riesgo", "Estándar SSO",
     [["Riesgos", "Los del servicio"], ["Controles", "Medidas definidas"], ["Faena", "Faena del contrato"]],
     "Tiene que estar adaptada al trabajo que se hará en la faena."),
    ("emergencia", "Procedimiento de Emergencia", "Estándar SSO",
     [["Escenarios", "Accidente, incendio, evacuación"], ["Contactos", "Teléfonos reales"], ["Roles", "Quién actúa"]],
     "El procedimiento tiene que servir en la faena, con teléfonos y responsables reales."),
    ("jornada", "Jornada Excepcional de Trabajo", "Dirección del Trabajo",
     [["Resolución", "Número y fecha"], ["Horario", "Jornada autorizada"], ["Vigencia", "Según la resolución"]],
     "Solo aplica si el contrato usa una jornada distinta de la ordinaria. La resolución debe estar vigente."),
    ("extintor", "Certificado de Láminas", "Estándar de faena",
     [["Equipo", "Patente"], ["Estado", "Sin roturas ni decoloración"], ["Vigencia", "1 año"]],
     "Las láminas deben cumplir el estándar de la faena y estar certificadas por un taller aceptado."),
    ("f07", "Solicitud AIC Mina", "EMSIPOR / SIGA",
     [["Tipo", "Autorización de ingreso de conductor"], ["Conductor", "Nombre y RUT"], ["Plataforma", "SIGA"]],
     "Es el formulario de inicio de la licencia interna de mina. Se ingresa en SIGA con el resto de los documentos EMSIPOR."),
    ("foto", "Fotografía del Trabajador", "Perfil SIGA",
     [["Tipo", "Foto carnet"], ["Fondo", "Blanco"], ["Tamaño", "Mínimo 300×300 px"]],
     "Foto reciente, de frente y con fondo blanco. Se adjunta al perfil del trabajador."),
    ("hojavida", "Hoja de Vida del Conductor", "Registro Civil",
     [["Emisor", "Servicio de Registro Civil"], ["Vigencia", "60 días desde la emisión"]],
     "Debe estar emitida hace menos de 60 días y subirse al portal que indique la faena."),
    ("programa", "Programa de Trabajo SSO", "Estándar del mandante",
     [["Período", "Anual"]], None),
    ("rioshs", "Reglamento Interno de Orden, Higiene y Seguridad", "DT",
     [["Registro", "Dirección del Trabajo"]], None),
    ("estudios", "Certificado de Estudios", "MINEDUC",
     [["Nivel", "Según cargo"]], None),
    ("finiquito", "Finiquito Anterior", "Código del Trabajo",
     [["Firma", "Ministro de fe"]], None),
    ("consentimiento", "Consentimiento Alcohol y Drogas", "Estándar del mandante",
     [["Vigencia", "12 meses"]], None),
    ("residencia", "Certificado de Residencia", "Junta de vecinos / notarial",
     [["Vigencia", "6 meses"]], None),
    ("odi", "ODI - Obligación de Informar", "DS 40 art. 21",
     [["Firma", "Trabajador y empleador"]], None),
    ("irlmina", "IRL Mina y Chancado", "Estándar MLP",
     [["Vigencia", "12 meses"]], None),
    ("curso", "Certificado de Curso", "Organismo capacitador",
     [["Vigencia", "Según curso"]], None),
    ("circulacion", "Permiso de Circulación", "Municipalidad",
     [["Vigencia", "Anual"]], None),
    ("gps", "Certificado GPS", "Proveedor homologado",
     [["Proveedor", "Wisetrack / MiFlota / SafeTrack"]], None),
    ("checklist", "Inspección Visual / Checklist", "Estándar faena",
     [["Vigencia", "6 meses"]], None),
    ("mantencion", "Certificado de Mantenciones", "Taller homologado",
     [["Vigencia", "6 meses"]], None),
    ("barra", "Certificado Barra Antivuelcos", "Estándar MLP (camionetas)",
     [["Instalador", "Taller certificado"]], None),
    ("practica", "Examen Práctico Mina", "EMSIPOR",
     [["Resultado", "Aprobado"], ["Faena", "La del contrato"]],
     "El examen práctico lo toma la faena. Sin la aprobación no se habilita la conducción en mina."),
    ("anexofaena", "Anexo de Faena", "Contrato",
     [["Faena", "La del contrato"], ["Firma", "Ambas partes"]],
     "Debe identificar la faena y estar firmado. Es distinto del contrato de trabajo."),
    ("anexomina", "Anexo Mina", "Contrato",
     [["Área", "Mina"], ["Firma", "Ambas partes"]],
     "Autoriza el trabajo en el área mina y debe coincidir con el contrato vigente."),
]

NOTAS = {
    "mutual": [
        "Todos los trabajadores del contrato deben estar cubiertos",
        "Emitido por el organismo administrador",
        "Indica N° de adherentes activos",
        "Sin este certificado no se puede iniciar operaciones",
    ],
    "estrategias": ["Describe los riesgos del servicio en la faena", "Indica controles y responsable SSO", "Está firmado por la empresa"],
    "declaracion": ["Nombre y RUT del representante", "Poder vigente para firmar", "Razón social y RUT de la empresa"],
    "reunion": ["Fecha y asistentes", "Acuerdos de seguridad", "Firma del mandante y de la empresa"],
    "sii": ["Vigente y con sello de SERNAGEOMIN", "El giro incluye el servicio del contrato", "Corresponde a la empresa contratista"],
    "matriz": ["Riesgos propios del servicio", "Controles definidos", "Adaptada a la faena del contrato"],
    "emergencia": ["Qué hacer ante un accidente", "Teléfonos y responsables reales", "Aplica en la faena del contrato"],
    "jornada": ["Resolución de la Dirección del Trabajo", "Horario autorizado", "Vigente durante el contrato"],
    "programa": ["Firmado por el responsable de prevención", "Adaptado a la faena", "Vigencia anual"],
    "contrato": ["Firmado por ambas partes", "Indica la faena y el cargo", "Razón social y RUT del empleador"],
    "cedula": ["Se ve el frente, la foto y el vencimiento", "El nombre y el RUT coinciden con el trabajador"],
    "anexo": ["Firmado", "Refiere el contrato de trabajo", "Indica la faena"],
}

# Archivos en `front_end/public/ejemplos`. Personal usa su PDF; el resto, el de contrato.
PDF_EJEMPLO = {
    "cedula": "/ejemplos/ejemplo_cedula.pdf",
    "anexo": "/ejemplos/ejemplo_anexo.pdf",
    "anexofaena": "/ejemplos/ejemplo_anexo.pdf",
    "anexomina": "/ejemplos/ejemplo_anexo.pdf",
    "contrato": "/ejemplos/ejemplo_contrato.pdf",
    "altura": "/ejemplos/ejemplo_salud.pdf",
    "psico": "/ejemplos/ejemplo_salud.pdf",
    "induccion": "/ejemplos/ejemplo_induccion.pdf",
    "rioshs": "/ejemplos/ejemplo_rioshs.pdf",
    "estudios": "/ejemplos/ejemplo_estudios.pdf",
    "finiquito": "/ejemplos/ejemplo_finiquito.pdf",
    "consentimiento": "/ejemplos/ejemplo_consentimiento.pdf",
    "odi": "/ejemplos/ejemplo_odi.pdf",
    "residencia": "/ejemplos/ejemplo_residencia.pdf",
    "irlmina": "/ejemplos/ejemplo_irlmina.pdf",
    "curso": "/ejemplos/ejemplo_curso.pdf",
    "mutual": "/ejemplos/ejemplo_contrato.pdf",
    "programa": "/ejemplos/ejemplo_contrato.pdf",
    "sii": "/ejemplos/ejemplo_contrato.pdf",
    "estrategias": "/ejemplos/ejemplo_contrato.pdf",
    "declaracion": "/ejemplos/ejemplo_contrato.pdf",
    "reunion": "/ejemplos/ejemplo_contrato.pdf",
    "matriz": "/ejemplos/ejemplo_contrato.pdf",
    "emergencia": "/ejemplos/ejemplo_contrato.pdf",
    "jornada": "/ejemplos/ejemplo_contrato.pdf",
    "soap": "/ejemplos/ejemplo_contrato.pdf",
    "revtec": "/ejemplos/ejemplo_contrato.pdf",
    "gps": "/ejemplos/ejemplo_contrato.pdf",
    "mantencion": "/ejemplos/ejemplo_contrato.pdf",
    "circulacion": "/ejemplos/ejemplo_contrato.pdf",
    "checklist": "/ejemplos/ejemplo_contrato.pdf",
    "barra": "/ejemplos/ejemplo_contrato.pdf",
    "extintor": "/ejemplos/ejemplo_contrato.pdf",
    "f07": "/ejemplos/ejemplo_contrato.pdf",
}


TERRENO = [
    ("conductor", "AIC vigente (tipo según zona)", "critico", "🪪",
     "Autorización de Ingreso de Conductor activa y vigente. El tipo determina la zona de acceso: General, Mina, Escolta o Carga esporádica."),
    ("conductor", "Código QR al inicio de turno", "critico", "📱",
     "Escanear el código QR en el punto de control al inicio de cada turno, antes de operar un equipo liviano."),
    ("conductor", "Máximo 12 horas continuas de conducción", "critico", "⏱",
     "El conductor no puede superar 12 horas continuas al volante. Después debe hacer una pausa."),
    ("conductor", "Control de fatiga y alcoholemia negativo", "critico", "🍺",
     "Declaración de estado de alerta y alcohotest negativo antes del turno. Tolerancia 0,00 g/L."),
    ("conductor", "Antigüedad de licencia ≥ 3 años", "importante", "📅",
     "Mínimo 3 años de antigüedad en la clase de licencia del vehículo que opera."),
    ("conductor", "Sin infracciones graves vigentes", "importante", "📋",
     "No debe registrar 2 o más infracciones gravísimas ni 3 o más graves en los últimos 12 meses."),
    ("conductor", "EPP obligatorio en operación", "importante", "🪖",
     "Casco, chaleco reflectante, zapatos de seguridad y cinturón de 3 puntas dentro de la faena."),
    ("equipo", "Sello IVM vigente y color correcto", "critico", "🏷",
     "El Informe de Verificación Mecánica debe estar vigente. El color del sello indica la zona habilitada."),
    ("equipo", "GPS activo e integrado", "critico", "📡",
     "GPS activo y conectado a la plataforma de la faena. Proveedores homologados: Wisetrack, MiFlota, SafeTrack."),
    ("equipo", "Checklist diario pre-turno completado", "critico", "✅",
     "Registro del checklist de pre-turno antes de operar: frenos, neumáticos, luces, fluidos y seguridad."),
    ("equipo", "Cuñas (mínimo 2 operativas)", "critico", "🛞",
     "Mínimo 2 cuñas de estacionamiento en buen estado, disponibles durante toda la jornada."),
    ("equipo", "Láminas de seguridad adheridas", "importante", "🔲",
     "Láminas homologadas en parabrisas y vidrios laterales, sin burbujas ni cortes."),
    ("equipo", "Alarma de retroceso y cámara", "importante", "🔔",
     "Alarma sonora de marcha atrás y cámara de retroceso funcionando en zona mina."),
    ("equipo", "Señalizador de torque en ruedas", "importante", "🔩",
     "Indicador de torque visible en todas las ruedas. Conducir sin él es infracción grave."),
    ("equipo", "ABS, ESP y airbag operativos", "importante", "🛡",
     "Sistemas de seguridad activa y pasiva en correcto funcionamiento."),
    ("equipo", "Luces encendidas en todo momento", "importante", "💡",
     "Luces bajas encendidas las 24 horas dentro de la faena."),
    ("equipo", "Logos corporativos visibles", "informativo", "🏢",
     "Identificación de la empresa contratista visible en puertas delanteras y parte trasera."),
    ("equipo", "Mantención al día", "informativo", "🔧",
     "Mantenciones anticipadas y en taller calificado por el mandante."),
]


def run(db: Session) -> None:
    if not db.scalar(select(Faena.id).limit(1)):
        for nombre, mandante, grupo, region, color, lat, lng in FAENAS:
            f = Faena(nombre=nombre, mandante=mandante, grupo=grupo,
                      region=region, color=color, lat=lat, lng=lng)
            db.add(f)
            db.flush()
            for p in PLATAFORMAS.get(nombre, []):
                db.add(FaenaPlataforma(faena_id=f.id, nombre=p))
        db.flush()

    if not db.scalar(select(DocEjemplo.clave).limit(1)):
        for clave, nombre, ref, campos, tip in EJEMPLOS:
            db.add(DocEjemplo(clave=clave, nombre=nombre, referencia=ref,
                              campos_clave=campos, notas=NOTAS.get(clave, []), tip=tip,
                              pdf_url=PDF_EJEMPLO.get(clave)))
        db.flush()

    if not db.scalar(select(RequisitoTemplate.id).limit(1)):
        contador = 0

        def agregar(ambito, filas):
            nonlocal contador
            for fila in filas:
                titulo, oblig, ejemplo, tipo, vig = fila[:5]
                plataforma = fila[5] if len(fila) > 5 else None
                contador += 1
                db.add(RequisitoTemplate(
                    ambito=ambito, titulo=titulo, codigo=f"REQ-{contador:03d}",
                    tipo=tipo, obligatorio=oblig, ejemplo_clave=ejemplo,
                    vigencia_meses=vig, plataforma=plataforma,
                ))

        agregar("empresa", REQ_EMPRESA)
        agregar("personal", REQ_PERSONAL)
        agregar("equipo", REQ_EQUIPO)
        agregar("emsipor", REQ_EMSIPOR)
        db.flush()

    if not db.scalar(select(RequisitoTerreno.id).limit(1)):
        for ambito, titulo, nivel, icono, desc in TERRENO:
            db.add(RequisitoTerreno(ambito=ambito, titulo=titulo, nivel=nivel,
                                    icono=icono, descripcion=desc,
                                    referencia="Reglamento de Tránsito"))
        db.flush()

    if not db.scalar(select(User).where(User.email == "admin@acredittia.cl")):
        db.add(User(email="admin@acredittia.cl",
                    password_hash=hash_password("Admin2026!"),
                    role="admin", company_id=None, status="approved"))

    if not db.scalar(select(User).where(User.email == "demo@acredittia.cl")):
        demo = Company(nombre="DEMO SpA", rut="76.111.222-8",
                       email="demo@acredittia.cl", status="approved")
        db.add(demo)
        db.flush()
        db.add(User(email="demo@acredittia.cl",
                    password_hash=hash_password("Demo2026!"),
                    role="company", company_id=demo.id, status="approved"))

    db.commit()

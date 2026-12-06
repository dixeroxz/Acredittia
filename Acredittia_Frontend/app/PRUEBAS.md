# Pruebas — ACREDITTIA

Este documento describe la estrategia de pruebas del sistema, los casos que existen realmente en el código, los resultados medidos y cómo ejecutarlos. Todo lo que figura como resultado se midió el 28 de noviembre de 2026 sobre el código de esta carpeta.

## 1. Resumen de resultados

| Indicador | Valor |
|---|---|
| Casos automáticos | **274** (9 archivos) |
| Correctos | **273** |
| Fallidos | **1** (ver sección 6) |
| Omitidos | 0 |
| Duración de la suite | 51 segundos |
| Cobertura de líneas del backend | **68,4 %** (5.187 de 7.582 líneas) |
| Meta fijada por el plan de desarrollo | 80 % en la lógica de negocio nueva (no se alcanza globalmente) |
| Prueba de humo de extremo a extremo | **22 de 22** pasos correctos |
| Verificación estructural de la base (`05_verificacion.sql`) | 13 chequeos con 0 filas; ver `../Base de datos/Evidencia de verificación.md` |

## 2. Estrategia

| Nivel | Qué prueba | Herramienta | Dónde |
|---|---|---|---|
| Integración de API con base real | Cada ruta de la API ejecutada contra PostgreSQL 16 con el esquema real (enums, dominios, RLS, triggers) | pytest + cliente de pruebas de FastAPI | `pruebas/test_*.py` |
| Invariantes del esquema | Versión del esquema, RLS habilitado y forzado, claves foráneas con índice, restricciones validadas, tablas de solo inserción | pytest + SQLAlchemy | `pruebas/test_esquema.py` |
| Aislamiento entre empresas | Que una empresa no alcance datos de otra, por la API y directamente por SQL | pytest | `pruebas/test_tenants.py` |
| Confidencialidad de credenciales | Que el secreto cifrado (JWE) no se filtre por ningún endpoint ni tabla | pytest | `pruebas/test_vault.py` |
| Humo de extremo a extremo | El circuito completo de una contratista por HTTP real contra el sistema levantado | script con `httpx` | `pruebas/humo/smoke_api.py` |
| Verificación estructural de BD | Integridad lógica y física del esquema ya desplegado | SQL | `../Base de datos/scripts/05_verificacion.sql` |

**Decisión de diseño: PostgreSQL real y no SQLite.** El modelo de datos usa tipos enumerados nativos, dominios, seguridad por filas (RLS) con `FORCE ROW LEVEL SECURITY`, triggers PL/pgSQL, índices únicos con `NULLS NOT DISTINCT` y privilegios por columna. Nada de eso existe en SQLite, así que una suite sobre SQLite probaría un esquema distinto del de producción. Las pruebas usan `pgserver` (PostgreSQL 16 embebido) y aplican los mismos scripts 01 a 04 y 06 de `../Base de datos/scripts/`.

**La API se conecta con el rol `acredittia_app`** (sin privilegio de saltarse RLS), no como superusuario. Así las pruebas de aislamiento miden la barrera del motor y no solo los filtros de las consultas. Un segundo motor, como superusuario, se usa solo para preparar datos y para comprobar lo que la API no puede ver.

## 3. Casos por archivo

| Archivo | Casos | Qué cubre |
|---|---:|---|
| `test_auth.py` | 32 | Registro con RUT válido y claves seguras, duplicados, cuenta pendiente o rechazada, inicio de sesión, rotación y revocación del token de refresco, recuperación y cambio de contraseña, edición del perfil, roles (empresa, administrador, administrador de contrato) e impersonación con `X-Company-Id` |
| `test_contratos.py` | 32 | Alta de contrato con su checklist, plataformas heredadas de la faena y manuales, requisitos propios del contrato (base, personalizados, retroactivos), duplicados sin distinguir mayúsculas, carga masiva, matriz de cumplimiento (orden, paginación, equipos), estadísticas |
| `test_documentos.py` | 29 | Flujo de subida con dirección firmada (SAS local), confirmación única, extensión y tamaño, revisión automática, alerta ante errores, descarga firmada y firma manipulada, borrado de archivo, listado transversal con filtros y paginación, edición manual del estado |
| `test_esquema.py` | 9 | Versión 6 del esquema, `/health/esquema`, RLS habilitado y forzado en todas las tablas con empresa, claves foráneas con índice, restricciones validadas, índices válidos, el JWE no es legible fuera del worker, la API conecta sin saltarse RLS, tablas de solo inserción rechazan modificaciones |
| `test_operacion.py` | 47 | Alertas (listado, filtros, resumen, lectura masiva), dashboard (KPIs, acreditaciones, cumplimiento por contrato, próximos vencimientos), tendencias con instantáneas diarias inmutables, calendario con vencimientos proyectados y eventos manuales, historial de actividad inmutable, vista de requisitos y plantillas, preferencias de notificación |
| `test_reportes.py` | 41 | Los tipos de reporte, listado e historial, reportes programados con validación de expresión cron, exportación a CSV y Excel de cada recurso, coherencia entre exportación y reporte, firma de las direcciones de descarga, trazabilidad en actividad |
| `test_sujetos.py` | 28 | Alta de trabajadores y equipos con cargo, RUT y patente (validación y duplicados por contrato), baja y reingreso, expediente de licencia interna EMSIPOR y su estado derivado por trigger, reinicio del expediente, identidad agrupada (`/personas`, `/flota`), purga de archivos al borrar, filtros |
| `test_tenants.py` | 36 | Una empresa no accede a recursos de otra (contratos, personal, documentos, actividad, dashboard), el administrador de contrato solo ve su contrato, RLS filtra aunque la consulta no filtre y sin contexto no devuelve nada |
| `test_vault.py` | 20 | La credencial de plataforma nunca devuelve el secreto, el JWE no aparece en ninguna tabla ni respuesta, versionado y rotación, historial de solo inserción, descifrado con validación de claims, rechazo de JWE manipulado, restricciones por trigger |
| **Total** | **274** | |

Los nombres exactos de cada caso están en los propios archivos (`def test_...`); cada uno lleva un docstring que explica la regla que protege.

## 4. Cobertura por módulo

Medida con `pytest-cov` sobre `backend/app/`.

**Módulos con cobertura alta (85 % o más):** `config`, `models`, `deps` (99 %), `routers/auth` (99 %), `routers/alertas` (97 %), `routers/dashboard` (97 %), `routers/documentos` (97 %), `routers/calendario` (91 %), `routers/sujetos` (90 %), `routers/licencia_interna` (92 %), `routers/reportes` (87 %), `services/checklist` (87 %), `security` (87 %), `main` (92 %), `routers/contratos` (85 %), `routers/personas` (85 %).

**Módulos con cobertura baja (menos de 50 %):**

| Módulo | Cobertura | Motivo |
|---|---:|---|
| `services/programados.py` | 0 % | Ejecución de reportes programados por el worker; las pruebas validan el CRUD pero no el disparo |
| `routers/webhooks.py` | 21 % | Recepción de WhatsApp y pagos (sin pasarela real) |
| `services/vencimientos.py` | 27 % | Cálculo diario de vencimientos; se prueba indirectamente a través de la API |
| `routers/suscripcion.py` | 30 % | Planes y facturas; sin pasarela de pago |
| `routers/admin.py` | 32 % | Paneles de administración |
| `services/tasks.py` | 33 % | Tareas del worker (revisión, reportes, extracción); se ejercitan en línea, no desde Celery |
| `services/integraciones.py` | 39 % | Conectores externos, que son esqueletos |
| `routers/faenas.py` | 41 % | Catálogo de faenas y accesos |
| `routers/cargos.py` | 41 % | Catálogo de cargos |
| `routers/ia.py` | 46 % | Revisiones de IA y extracción de contratos |

La cobertura global (68 %) está bajo la meta de 80 % del plan. Las brechas coinciden con las partes del sistema que dependen de servicios externos o del worker, que es donde conviene agregar casos.

## 5. Cómo ejecutar

### Suite automática (en el equipo, sin Docker)

Requiere Python 3.12. `pgserver` trae y arranca su propio PostgreSQL 16 embebido; no hace falta tener PostgreSQL instalado.

```bash
cd "Fase 2/Evidencias Proyecto/Evidencias de sistema/Aplicación/pruebas"
python -m venv .venv
. .venv/bin/activate                      # Windows: .venv\Scripts\activate
pip install -r ../backend/requirements.txt pytest-cov
pytest -q                                  # los 274 casos
pytest -q test_tenants.py                  # un solo archivo
pytest -q -k "rls"                         # por nombre
pytest -q --cov=app --cov-report=term-missing
```

`pytest.ini` ya fija `pythonpath = ../backend`. Los scripts SQL se leen de `../../Base de datos/scripts/`; se puede cambiar con la variable `ACREDITTIA_SCRIPTS_SQL`.

### Prueba de humo (contra el sistema levantado con Docker)

```bash
docker compose up --build -d              # desde Aplicación/
pip install httpx
ADMIN_EMAIL=<correo-del-administrador> ADMIN_PASSWORD=<clave> \
  python pruebas/humo/smoke_api.py http://localhost:8000
```

Los 22 pasos: API viva; esquema en la versión esperada; login del administrador; registro de empresa (queda pendiente); cuenta pendiente no inicia sesión; aprobación; login de la empresa; catálogo de 8 faenas o más; alta de contrato y su checklist; alta de trabajador conductor y su checklist de 13 documentos o más; alta de equipo; dirección firmada de subida, subida del binario y confirmación; consulta del documento con la revisión simulada; KPIs del dashboard; resumen de alertas; próximos vencimientos; exportación CSV de personal; y, al final, acceso denegado sin token.

El script lee las credenciales del administrador del entorno y crea la empresa de prueba con datos aleatorios y una clave generada que no se imprime.

## 6. Prueba fallida

`test_sujetos.py::test_el_mismo_rut_en_dos_contratos_es_una_sola_persona` falla. La prueba da de alta al mismo trabajador (mismo RUT) en dos contratos de la misma empresa y espera que la API responda 201 en ambos. La API responde 409 con `RUT_DUPLICADO` ("El RUT ya está registrado en el contrato …").

Es una discrepancia entre el diseño que documenta la prueba (una fila por contrato, una sola persona en el listado agrupado `/personas`) y la regla que hoy aplica el código (un RUT activo no se repite en la empresa). No se corrigió en esta entrega porque implica una decisión del equipo.

> [COMPLETAR] Decisión del equipo: ajustar la prueba a la regla actual o cambiar la regla para permitir el mismo RUT en contratos distintos. Dejar registrada la fecha y la persona responsable.

## 7. Lo que no existe (alcance real de las pruebas)

El plan de desarrollo (ACR-110, ACR-111, ACR-209, ACR-210, ACR-308, ACR-409, ACR-509, ACR-609) preveía más pruebas de las que hay hoy en el repositorio:

| Previsto en el plan | Estado en el repositorio |
|---|---|
| Plan maestro de pruebas y matriz de trazabilidad (ACR-110) | Este documento cubre la estrategia; **no hay matriz de trazabilidad contra la especificación** |
| Colección Postman | No existe |
| Pruebas E2E con navegador (Playwright) | No existen; la prueba de humo es por API, no por interfaz |
| Pruebas en CI en cada pull request | No hay archivos de GitHub Actions |
| Pruebas de carga (Locust, 100 usuarios, p95 < 800 ms) | No existen |
| Conjunto de oro de revisión con IA (ACR-409) | No existe; la revisión por defecto es simulada |
| Pruebas de seguridad (pen-test OWASP) | No hay evidencia |
| Pruebas de la interfaz web (unitarias de componentes) | No existen |

**Límites de la suite actual.** (1) El entorno de pruebas sustituye `citext` por un dominio de texto y omite tres índices de búsqueda por trigrama (`pg_trgm`), porque `pgserver` no trae esas extensiones; por eso el chequeo 2 de `05_verificacion.sql` se evalúa sin ellos y esos índices solo se verificaron en la base real de Docker. (2) El worker se ejercita en línea, no a través de Celery y Redis; la integración con Redis se comprobó con la prueba de humo en Docker. (3) No se probó el adaptador real de revisión con IA ni el almacenamiento Azure.

## 8. Datos de prueba

- Las pruebas crean sus propias empresas, contratos y personas con RUT válidos generados por función (`rut_valido`, `patente_valida`); no usan datos reales.
- La suite vacía (`TRUNCATE`) las tablas de negocio entre casos, con el rol de dueño.
- Las capturas de `capturas/` se tomaron sobre una empresa de demostración con **datos sintéticos** cargados solo para esa evidencia.

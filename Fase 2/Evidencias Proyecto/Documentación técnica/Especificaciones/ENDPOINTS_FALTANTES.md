# Acredittia — Endpoints faltantes en el backend

> **Nota (agosto 2026):** este análisis se hizo contra la especificación v1.0. Sus conclusiones
> ya están incorporadas en `Acredittia_Especificacion_API_Backend.docx` **v1.1**, que documenta
> los 42 endpoints nuevos de la sección 3 de este informe (§7.1, §8.1–8.4, §9.1–9.2, §12.1, §14.1),
> sustituye el almacenamiento en claro de credenciales de plataforma por un vault JWE (§8.2) y
> añade el Anexo A con el estado de implementación. **Total especificado: 154 endpoints;
> implementados: 46.** Las cifras "~103 especificados" que aparecen más abajo corresponden a v1.0.

Comparación entre el **wireframe funcional** (`ACREDITTIA OFICIAL/index.html`, 9.199 líneas) + la
**Especificación de API v1.0** y el **código implementado** (`app/backend/app/routers/`).

- Implementado: **46 endpoints** en 8 routers (auth, admin, faenas, contratos, sujetos, documentos, alertas, dashboard)
- Especificado: **~103 endpoints**
- **Faltan ~57 endpoints de la especificación** + **~14 no especificados que el wireframe sí necesita**
- Routers completos hoy: `alertas`, `dashboard`
- Routers que no existen: `company`, `ia`, `requisitos`, `calendario`, `reportes`, `integraciones`, `webhooks`, `planes/suscripcion/facturas`, `actividad`, `notificaciones`, `cargos`, `plataformas`

---

## 1. Faltantes dentro de routers existentes (quick wins)

### `/auth` — 3 faltan
| Método | Ruta | Nota |
|---|---|---|
| POST | `/auth/password/forgot` | Tabla `password_reset_tokens` ya existe en el esquema, sin modelo ni router |
| POST | `/auth/password/reset` | idem |
| PATCH | `/auth/me` | Editar datos propios / cambio de contraseña |

### `/admin` — 8 faltan
| Método | Ruta | Nota |
|---|---|---|
| GET | `/admin/companies/{id}` | Detalle con estadísticas de cumplimiento (`viewAdmin_home` → card de empresa) |
| POST | `/admin/faenas` | Catálogo de faenas está **hardcodeado** en el wireframe (`FAENAS`, 10 items) |
| PATCH | `/admin/faenas/{id}` | Activar "próximamente" (`soon`), branding (`logo`, `color`, `colorT`), lat/lng |
| POST | `/admin/faenas/{id}/plataformas` | `FAENA_PLATFORMS` hardcodeado (9 faenas) |
| GET/POST/PATCH/DELETE | `/admin/requisitos/templates` | Sin CRUD; `viewPlantillas` tiene botones "Editar"/"Nueva plantilla" como stub |
| POST/PATCH | `/admin/planes` | Módulo comercial inexistente |

### `/faenas` y `/catalogo` — 6 faltan
| Método | Ruta | Nota |
|---|---|---|
| GET | `/faenas/{id}` | Solo existe `/faenas` y `/faenas/{id}/plataformas` |
| PATCH | `/faenas/{id}/plataformas/{pid}/acceso` | **Workflow de solicitud de acceso** (`activa` / `solicitada` / `sin_acceso`). Tabla `company_faena_plataformas` existe en SQL pero no en `models.py` |
| GET | `/catalogo/ejemplos` | Solo está el detalle `/{clave}`; falta el listado (28 tipos, `viewCats`/`openExample`) |
| GET | `/catalogo/requisitos-terreno` | `REQ_TERRENO_CONDUCTOR` (7) y `REQ_TERRENO_EQUIPO` (11) hardcodeados. Tabla `requisitos_terreno` sin modelo |
| GET | `/catalogo/laboratorios` | `LAB_MEDICOS_MLP` hardcodeado. Tabla `proveedores_catalogo` sin modelo |
| GET | `/catalogo/talleres` · `/catalogo/proveedores-gps` | `TALLERES_MLP`, `PROVEEDORES_GPS_MLP` hardcodeados |

### `/contratos` — 5 faltan
| Método | Ruta | Nota |
|---|---|---|
| GET | `/contratos/{id}/personal` | Tab Personal de `viewCats` (hoy hay que filtrar `/personal?contrato_id=`, funciona pero no cumple spec) |
| GET | `/contratos/{id}/equipos` | idem |
| GET | `/contratos/{id}/alertas` | Tab "Alertas IA" del contrato |
| GET | `/contratos/{id}/historial` | Tab Historial — 10 filas fabricadas en el wireframe; tabla `actividad` existe y se escribe, **pero no se expone** |
| POST | `/contratos/analizar` | Extracción IA del contrato (`ncSimulateIA`): mandante, faena, tipo servicio, fechas, renovación + confianza y observaciones |

### `/personal`, `/equipos` — 5 faltan
| Método | Ruta | Nota |
|---|---|---|
| GET | `/personal/{id}/documentos` | El detalle ya devuelve docs embebidos; falta el endpoint aislado |
| GET | `/equipos/{id}/documentos` | idem |
| GET | `/personal/{id}/licencia-interna` | **Bloque LIM/EMSIPOR completo sin backend.** Modelo `licencias_internas` existe, no hay router |
| PATCH | `/personal/{id}/licencia-interna` | Registrar número LIM y vencimiento |
| POST | `/personal/{id}/licencia-interna/reset` | `limaReset()` en el wireframe |

### `/documentos` — 2 faltan
| Método | Ruta | Nota |
|---|---|---|
| GET | `/documentos` | **Listado transversal** con filtros `sujeto_id, contrato_id, estado_calc, obligatorio, es_emsipor, vence_antes`. Lo usan dashboard, `projTabDocumentos`, calendario y reportes. Hoy no hay forma de listar documentos sin recorrer sujetos → N+1 |
| POST | `/documentos/{id}/upload-url` | La spec exige **SAS URL de Azure** (el archivo no pasa por la API). El código actual sube el archivo por multipart a la API. Decisión de arquitectura pendiente |

> Nota: `GET /documentos/{id}/archivos/{fid}/descarga` existe pero hace *streaming*; la spec pide `download-url` con SAS de 15 min.

---

## 2. Módulos completos sin implementar

### `/ia` — 3 endpoints (crítico)
`POST /ia/revisiones`, `GET /ia/revisiones/{job_id}`, `GET /ia/revisiones` (historial).

Hoy la revisión IA corre **sincrónicamente dentro de `POST /documentos/{id}/archivos`** (`services/ia.py`). El wireframe muestra estado `analizando` con polling y 4 variantes de revisión (`showIADocModal`, `limaUpload`, `docUpload`, `quickIAUpload`). Sin estos endpoints no hay job asíncrono, ni historial, ni el modal de hallazgos. Modelos `ia_reviews` / `ia_hallazgos` ya existen.

**Además faltan 2 endpoints de extracción IA que la spec no cubre pero el wireframe sí usa:**
- `POST /ia/extraer-sujeto` — `sofiaExtract()`: cédula → `{nombre, rut, cargo}`; padrón/permiso de circulación → `{patente, marca, modelo, anio}` + confianza
- `POST /contratos/{id}/carpeta-arranque` — `arranqueUploadHandle()`: sube XLSX/CSV/PDF de carpeta de arranque y devuelve requisitos detectados por ámbito (`{empresa[], personal[], equipo[]}`)

### `/requisitos` — 2 endpoints
`GET /requisitos`, `GET /requisitos/templates`.
La pantalla `viewRequisitosTable` renderiza **8 tipos totalmente hardcodeados** (`REQ_TYPES` con `cod: REQ-00n`) y los botones "Nuevo requisito" / "Ver requisito" son toasts. Sin datos de respaldo.

### `/calendario` — 4 endpoints
`GET/POST/PATCH/DELETE /calendario/eventos`.
Tabla `eventos_calendario` existe en SQL, **sin modelo en `models.py`**. El wireframe proyecta vencimientos sobre el mes actual y tiene 3 eventos hardcodeados; los botones de mes/semana/día y "Nuevo evento" no funcionan.

### `/reportes` — 8 endpoints
`GET/POST /reportes`, `GET /reportes/{id}`, `GET /reportes/{id}/download-url`, `GET/POST/PATCH/DELETE /reportes/programados`.
Tablas `reportes` y `reportes_programados` en SQL, sin modelo. Todos los botones de `viewReportesPanel` son stubs. Requiere cola de jobs + almacenamiento del artefacto.

### `/integraciones` — 7 endpoints
`GET/POST /integraciones`, `PATCH/DELETE /integraciones/{id}`, `POST /integraciones/{id}/sync`, `GET /integraciones/{id}/logs`, `POST /webhooks/whatsapp`.
Tablas `integraciones` y `sync_logs` en SQL, sin modelo. `viewIntegraciones` muestra 6 integraciones y 4 logs hardcodeados (SIGA, Workmate, Metacontratas, Webcontrol, WhatsApp, Google Drive).

### Suscripciones y pagos — 7 endpoints
`GET /planes`, `GET/POST/DELETE /suscripcion`, `GET /facturas`, `GET /facturas/{id}/download-url`, `POST /webhooks/pagos`.
Tablas `planes`, `suscripciones`, `facturas` en SQL, sin modelo. No existe en el wireframe (módulo nuevo).

### `/actividad` y `/notificaciones` — 3 endpoints
- `GET /actividad` — audit log con filtros. **La tabla se escribe (`services/actividad.py`) pero no se puede leer** salvo el feed limitado de `/dashboard/actividad`.
- `GET/PATCH /notificaciones/preferencias` — tabla `notificacion_preferencias` en SQL, sin modelo. `viewAlertas` tiene "⚙ Configurar notificaciones" como stub.

### `/company` — 2 endpoints
`GET /company`, `PATCH /company`.
`viewConfig` es un placeholder ("Próximamente") pero `saveCompanyData()`/`loadCompanyData()` ya existen en el prototipo.

---

## 3. Funcionalidad del wireframe que **no está en la especificación** (decidir alcance)

Estas son las brechas más riesgosas: el prototipo las muestra, la spec no las define y el modelo de datos no las soporta.

| Feature | Wireframe | Endpoints propuestos |
|---|---|---|
| **Usuarios/credenciales por plataforma** | `PLATFORM_USERS` keyed `cid::platKey`, con **usuario y contraseña en texto plano** (`openPlataformaUsuarios`, `addPlatformUser`, `removePlatformUser`) | `GET/POST/DELETE /contratos/{id}/plataformas/{key}/usuarios` — requiere vault (Azure Key Vault), escritura ciega, lectura auditada. **No modelar como tabla plana** |
| **Plataformas personalizadas por contrato** | `CUSTOM_PLATFORMS[cid]` — `openAddPlataforma` / `confirmAddPlataforma`. Ojo: al crear una custom, **reemplaza toda la lista de la faena** (línea ~6826) — semántica a confirmar | `GET/POST/PATCH/DELETE /contratos/{id}/plataformas` |
| **Requisitos personalizados por contrato ("vínculos")** | `PLATFORM_REQS["cid::vinculo"][ambito]` con scope opcional por `cargo`; vínculos = plataforma \| `arranque` \| `otro`; filas "Base ACREDITTIA" no borrables (`projTabRequisitosContrato`) | `GET/POST/DELETE /contratos/{id}/requisitos` (+ `?vinculo=&ambito=`) |
| **Override de plantilla por contrato** | `CONTRATO_REQ_OVERRIDE` — reemplazo total de plantilla por contrato (`and1`, `ten1`, `eol1`) | `PUT /contratos/{id}/plantillas/{ambito}` |
| **Catálogo de cargos** | `viewCargos` infiere categoría **por regex sobre el nombre** (`/conductor/i`, `/supervisor\|prevencionista/i`) y calcula requisitos aplicables. Los requisitos custom referencian `cargo` como string libre | `GET/POST/PATCH/DELETE /cargos` con `{nombre, categoria, requiere_emsipor, requisitos_aplicables[]}` — debe ser id referenciable, no texto libre |
| **Identidad multi-registro (RUT / patente)** | Una misma persona se acredita en N contratos; `viewPersonas` agrupa por RUT y `personaRecords()` genera un *switcher* de faenas en el detalle | `GET /personas` (agrupado por RUT) y `GET /personas/{rut}/registros`. Hoy `/personal` devuelve registros sueltos, sin agrupar |
| **Vista "cuadrícula" (matriz sujeto × requisito)** | `cuadriculaView` — columnas = unión de todos los `doc.t` del roster, celdas `{estado, vence}` o `—` | `GET /contratos/{id}/matriz?tipo=personal\|equipo` — costoso si se resuelve en el cliente |
| **Rol `contract_admin` (ADC)** | `ADC_ALLOWED_SCREENS`, `ADC_HIDDEN_NAV`, `adcRedirect()` — usuario limitado a **un** `contratoId` | El enum `user_role` solo tiene `admin` y `company`. Requiere migración + `users.contrato_id` |
| **Usuarios internos de la empresa** | `viewConfig` (placeholder) | `GET/POST/PATCH/DELETE /company/usuarios` |
| **Tendencia histórica de cumplimiento** | Dashboard muestra "+6% vs semana anterior" | Requiere tabla de *snapshots* diarios + `GET /dashboard/tendencia` |
| **Exportaciones** | Botón "Exportar" en 9 pantallas (todos stubs) | Cubrible con `/reportes`, pero hay que mapear cada pantalla a un `tipo` de reporte |
| **Reset de tenant demo** | `resetDemoData()` borra 7 claves de localStorage y re-siembra | `POST /admin/companies/{id}/reset-demo` |

---

## 4. Deuda estructural detectada

1. **14 tablas del esquema SQL no están mapeadas en `models.py`**: `eventos_calendario`, `reportes`, `reportes_programados`, `integraciones`, `sync_logs`, `planes`, `suscripciones`, `facturas`, `notificacion_preferencias`, `requisitos_terreno`, `proveedores_catalogo`, `password_reset_tokens`, `company_faena_plataformas`, `bitacora_cambios`. La BD está lista; falta el mapeo ORM y los routers.
2. **Sin workers asíncronos.** La spec exige Celery/Redis para IA, reportes, sincronizaciones y notificaciones. Hoy el cron de vencimientos vive dentro de `main.py` y la IA es sincrónica. Todos los endpoints que devuelven `202 { job_id }` dependen de esto.
3. **Storage**: el código sube por multipart a la API; la spec exige SAS URLs directas a Azure Blob. Afecta a `upload-url`, `download-url` y `/contratos/analizar`.
4. **Fechas de contrato**: `duracion_meses` y `renovacion_automatica` aparecen en la spec y el wireframe los fabrica; verificar que `POST/PATCH /contratos` los persista.
5. **`HOY` congelado**: el wireframe calcula todo contra `new Date('2026-06-01')` (línea 4478). Al conectar el backend, todos los estados se recalculan con hora de servidor — esperar cambios visibles en los datos demo.
6. **El upload nunca captura `vence`**: en el wireframe un documento subido queda `ok` para siempre. El backend debe exigir/derivar la fecha de vencimiento (de la IA o del formulario).

---

## 5. Orden de implementación sugerido

**Fase 1 — desbloquear pantallas ya construidas (bajo riesgo, alto impacto)**
`GET /documentos` (transversal) · `GET /actividad` + `/contratos/{id}/historial` · `/personal/{id}/licencia-interna` (3) · `/requisitos` (2) · `/catalogo/*` faltantes (4) · `GET /faenas/{id}` · `/company` (2) · `auth/password/*` + `PATCH /auth/me` (3) · sub-recursos de contrato (3).
≈ 20 endpoints, todos con modelo de datos existente.

**Fase 2 — módulos nuevos con tabla lista**
`/calendario` (4) · `/notificaciones/preferencias` (2) · `/admin/faenas` + `/admin/requisitos/templates` (7) · `PATCH /faenas/{id}/plataformas/{pid}/acceso`.

**Fase 3 — requiere infraestructura (Celery/Redis + Azure Blob)**
`/ia/revisiones` (3) · `POST /documentos/{id}/upload-url` + `download-url` · `POST /contratos/analizar` · extracción de sujeto y carpeta de arranque · `/reportes` (8).

**Fase 4 — decisiones de producto pendientes**
Plataformas y requisitos personalizados por contrato · vault de credenciales de plataforma · catálogo de cargos · rol `contract_admin` · identidad por RUT · `/integraciones` (7) · suscripciones y pagos (7).
